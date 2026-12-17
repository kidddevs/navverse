import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  Points,
  ShaderMaterial,
} from "three";
import starsRaw from "../../data/stars6.json";
import { raDecToUnit } from "../frames/equatorial";
import { starMotionVector } from "../frames/properMotion";

/**
 * The naked-eye sky as direction-only points, drawn first with depth testing
 * off: a true skybox that never parallaxes at the origin, because the camera
 * always sits at the floating origin.
 *
 * Stars move for real: HYG proper motions are applied in the vertex shader as
 * a tangent velocity over time, and annual parallax shifts them against the
 * observer's position in AU. Twinkle (scintillation) is a separate, toggleable
 * visual layer with per-star phase and frequency.
 */

/** Scene units are arbitrary at this radius: only the direction matters. */
const SKY_RADIUS_UNITS = 10_000;

/** [ra, dec, mag, bv, pmRaMasYr, pmDecMasYr, distPc] */
type StarRecord = readonly number[];

/** Approximate blackbody tint from the B-V color index. */
const COLOR_RAMP: { bv: number; rgb: [number, number, number] }[] = [
  { bv: -0.4, rgb: [0.6, 0.71, 1.0] },
  { bv: 0.0, rgb: [0.78, 0.84, 1.0] },
  { bv: 0.4, rgb: [0.96, 0.96, 1.0] },
  { bv: 0.8, rgb: [1.0, 0.94, 0.85] },
  { bv: 1.2, rgb: [1.0, 0.82, 0.63] },
  { bv: 1.6, rgb: [1.0, 0.68, 0.45] },
  { bv: 2.0, rgb: [1.0, 0.55, 0.33] },
];

function bvToRgb(bv: number): [number, number, number] {
  const first = COLOR_RAMP[0];
  const last = COLOR_RAMP[COLOR_RAMP.length - 1];
  if (bv <= first.bv) return first.rgb;
  if (bv >= last.bv) return last.rgb;
  for (let i = 1; i < COLOR_RAMP.length; i++) {
    const b = COLOR_RAMP[i];
    if (bv > b.bv) continue;
    const a = COLOR_RAMP[i - 1];
    const t = (bv - a.bv) / (b.bv - a.bv);
    return [
      a.rgb[0] + (b.rgb[0] - a.rgb[0]) * t,
      a.rgb[1] + (b.rgb[1] - a.rgb[1]) * t,
      a.rgb[2] + (b.rgb[2] - a.rgb[2]) * t,
    ];
  }
  return last.rgb;
}

export interface StarLayer {
  points: Points;
  readonly maxCount: number;
  /** Advance the scintillation clock, in seconds. */
  setTime(seconds: number): void;
  /** 0 disables twinkle entirely (reduced motion), 1 is the designed amplitude. */
  setTwinkle(amount: number): void;
  /** Years since the J2000 catalog epoch, for proper motion. */
  setYears(years: number): void;
  /** Observer position in AU (equatorial frame), for annual parallax. */
  setObserver(x: number, y: number, z: number): void;
  /** Swap in a denser catalog (the desktop quality tier) without a reload. */
  setCatalog(stars: ReadonlyArray<StarRecord>, magLimit: number): void;
}

export function createStarLayer(pixelRatio: number): StarLayer {
  const geometry = new BufferGeometry();
  let count = 0;

  const applyCatalog = (stars: ReadonlyArray<StarRecord>, magLimit: number): void => {
    const positions = new Float32Array(stars.length * 3);
    const sizes = new Float32Array(stars.length);
    const colors = new Float32Array(stars.length * 3);
    const twinkle = new Float32Array(stars.length);
    const motion = new Float32Array(stars.length * 3);
    const parallax = new Float32Array(stars.length);
    stars.forEach((star, index) => {
      const [ra, dec, mag, bv, pmRa, pmDec, distPc] = star;
      const unit = raDecToUnit(ra, dec).scale(SKY_RADIUS_UNITS);
      positions[index * 3] = unit.x;
      positions[index * 3 + 1] = unit.y;
      positions[index * 3 + 2] = unit.z;
      // Brighter stars draw larger; catalogs are sorted brightest-first so a
      // quality tier can also lower the draw range.
      sizes[index] = Math.max(0.7, Math.min(4.6, 0.7 + (magLimit - mag) * 0.55));
      const [r, g, b] = bvToRgb(bv);
      colors[index * 3] = r;
      colors[index * 3 + 1] = g;
      colors[index * 3 + 2] = b;
      // Deterministic pseudo-random phase per star index.
      twinkle[index] = Math.abs((Math.sin(index * 12.9898) * 43758.5453) % 1);
      const velocity = starMotionVector(ra, dec, pmRa ?? 0, pmDec ?? 0);
      motion[index * 3] = velocity.x;
      motion[index * 3 + 1] = velocity.y;
      motion[index * 3 + 2] = velocity.z;
      parallax[index] = distPc && distPc > 0 ? 1 / distPc : 0;
    });
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setAttribute("aSize", new Float32BufferAttribute(sizes, 1));
    geometry.setAttribute("aColor", new Float32BufferAttribute(colors, 3));
    geometry.setAttribute("aTwinkle", new Float32BufferAttribute(twinkle, 1));
    geometry.setAttribute("aMotion", new Float32BufferAttribute(motion, 3));
    geometry.setAttribute("aParallax", new Float32BufferAttribute(parallax, 1));
    geometry.setDrawRange(0, stars.length);
    count = stars.length;
  };

  applyCatalog(starsRaw.stars, starsRaw.magLimit);

  const material = new ShaderMaterial({
    uniforms: {
      uPixelRatio: { value: pixelRatio },
      uTime: { value: 0 },
      uTwinkle: { value: 1 },
      uYears: { value: 0 },
      uObserverAu: { value: { x: 0, y: 0, z: 0 } },
    },
    vertexShader: `
      uniform float uPixelRatio;
      uniform float uTime;
      uniform float uTwinkle;
      uniform float uYears;
      uniform vec3 uObserverAu;
      attribute float aSize;
      attribute vec3 aColor;
      attribute float aTwinkle;
      attribute vec3 aMotion;
      attribute float aParallax;
      varying vec3 vColor;
      varying float vBrightness;
      void main() {
        vColor = aColor;
        float phase = aTwinkle * 6.28318;
        float speed = 1.7 + aTwinkle * 2.6;
        vBrightness = 1.0 - uTwinkle * 0.38 * (0.5 + 0.5 * sin(uTime * speed + phase));

        vec3 dir = normalize(position);
        // Proper motion: tangent velocity in radians/year.
        vec3 moved = dir + aMotion * uYears;
        // Annual parallax: the observer's displacement perpendicular to the
        // line of sight, scaled by 1/distance (arcsec) and AU-to-radians.
        vec3 observerTangent = uObserverAu - dot(uObserverAu, dir) * dir;
        moved += observerTangent * aParallax * 4.8481368e-6;

        vec3 finalDir = normalize(moved);
        gl_Position = projectionMatrix * viewMatrix * vec4(finalDir * 10000.0, 1.0);
        // Push the skybox to the far plane: opaque bodies (drawn first) keep
        // their depth, so stars are hidden behind them instead of painting over.
        gl_Position.z = gl_Position.w;
        gl_PointSize = aSize * uPixelRatio;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vBrightness;
      void main() {
        vec2 offset = gl_PointCoord - 0.5;
        float d = dot(offset, offset);
        float alpha = smoothstep(0.25, 0.0, d) * vBrightness;
        if (alpha <= 0.001) discard;
        gl_FragColor = vec4(vColor, alpha);
      }
    `,
    transparent: true,
    blending: AdditiveBlending,
    depthTest: true,
    depthWrite: false,
  });

  const points = new Points(geometry, material);
  points.renderOrder = -10;
  points.frustumCulled = false;
  return {
    points,
    get maxCount() {
      return count;
    },
    setTime(seconds: number) {
      material.uniforms.uTime.value = seconds;
    },
    setTwinkle(amount: number) {
      material.uniforms.uTwinkle.value = amount;
    },
    setYears(years: number) {
      material.uniforms.uYears.value = years;
    },
    setObserver(x: number, y: number, z: number) {
      material.uniforms.uObserverAu.value = { x, y, z };
    },
    setCatalog(stars: ReadonlyArray<StarRecord>, magLimit: number) {
      applyCatalog(stars, magLimit);
    },
  };
}
