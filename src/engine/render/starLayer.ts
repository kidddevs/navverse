import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  Points,
  ShaderMaterial,
} from "three";
import starsRaw from "../../data/stars6.json";
import { raDecToUnit } from "../frames/equatorial";

/**
 * The naked-eye sky as direction-only points, drawn first with depth testing
 * off: a true skybox that never parallaxes, because the camera stays at the
 * floating origin.
 *
 * Stars scintillate (twinkle) with a per-star phase and frequency. The
 * amplitude is a uniform so it can be disabled for reduced-motion users.
 */

/** Scene units are arbitrary at this radius: only the direction matters. */
const SKY_RADIUS_UNITS = 10_000;

type StarRecord = [ra: number, dec: number, mag: number, bv: number];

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
  maxCount: number;
  /** Advance the scintillation clock, in seconds. */
  setTime(seconds: number): void;
  /** 0 disables twinkle entirely (reduced motion), 1 is the designed amplitude. */
  setTwinkle(amount: number): void;
}

export function createStarLayer(pixelRatio: number): StarLayer {
  const stars = starsRaw.stars as StarRecord[];
  const positions = new Float32Array(stars.length * 3);
  const sizes = new Float32Array(stars.length);
  const colors = new Float32Array(stars.length * 3);
  const twinkle = new Float32Array(stars.length);
  const magLimit = starsRaw.magLimit;

  stars.forEach(([ra, dec, mag, bv], index) => {
    const unit = raDecToUnit(ra, dec).scale(SKY_RADIUS_UNITS);
    positions[index * 3] = unit.x;
    positions[index * 3 + 1] = unit.y;
    positions[index * 3 + 2] = unit.z;
    // Brighter stars draw larger; catalog sorted brightest-first lets a quality
    // tier simply lower the draw range.
    sizes[index] = Math.max(0.7, Math.min(4.6, 0.7 + (magLimit - mag) * 0.55));
    const [r, g, b] = bvToRgb(bv);
    colors[index * 3] = r;
    colors[index * 3 + 1] = g;
    colors[index * 3 + 2] = b;
    // Deterministic pseudo-random phase per star index.
    twinkle[index] = (Math.sin(index * 12.9898) * 43758.5453) % 1;
    twinkle[index] = Math.abs(twinkle[index]);
  });

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("aSize", new Float32BufferAttribute(sizes, 1));
  geometry.setAttribute("aColor", new Float32BufferAttribute(colors, 3));
  geometry.setAttribute("aTwinkle", new Float32BufferAttribute(twinkle, 1));

  const material = new ShaderMaterial({
    uniforms: {
      uPixelRatio: { value: pixelRatio },
      uTime: { value: 0 },
      uTwinkle: { value: 1 },
    },
    vertexShader: `
      uniform float uPixelRatio;
      uniform float uTime;
      uniform float uTwinkle;
      attribute float aSize;
      attribute vec3 aColor;
      attribute float aTwinkle;
      varying vec3 vColor;
      varying float vBrightness;
      void main() {
        vColor = aColor;
        float phase = aTwinkle * 6.28318;
        float speed = 1.7 + aTwinkle * 2.6;
        vBrightness = 1.0 - uTwinkle * 0.38 * (0.5 + 0.5 * sin(uTime * speed + phase));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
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
    depthTest: false,
    depthWrite: false,
  });

  const points = new Points(geometry, material);
  points.renderOrder = -10;
  points.frustumCulled = false;
  return {
    points,
    maxCount: stars.length,
    setTime(seconds: number) {
      material.uniforms.uTime.value = seconds;
    },
    setTwinkle(amount: number) {
      material.uniforms.uTwinkle.value = amount;
    },
  };
}
