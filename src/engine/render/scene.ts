import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BufferGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Line,
  LineBasicMaterial,
  LineLoop,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Quaternion,
  Raycaster,
  RingGeometry,
  Scene,
  ShaderMaterial,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

import earthCloudsUrl from "../../assets/textures/earth_clouds.png";
import earthTextureUrl from "../../assets/textures/earth_day.jpg";
import earthLightsUrl from "../../assets/textures/earth_lights.png";
import moonTextureUrl from "../../assets/textures/moon.jpg";
import jupiterTextureUrl from "../../assets/textures/planet_jupiter.jpg";
import marsTextureUrl from "../../assets/textures/planet_mars.jpg";
import mercuryTextureUrl from "../../assets/textures/planet_mercury.jpg";
import neptuneTextureUrl from "../../assets/textures/planet_neptune.jpg";
import saturnTextureUrl from "../../assets/textures/planet_saturn.jpg";
import uranusTextureUrl from "../../assets/textures/planet_uranus.jpg";
import venusTextureUrl from "../../assets/textures/planet_venus_surface.jpg";
import { BODIES, BodyId, BodyInfo, BodyKind } from "../../data/bodies";
import {
  EPHEMERIS_END_JD,
  EPHEMERIS_START_JD,
  bodyPositionMeters,
} from "../ephemeris/solarSystem";
import { eclipticToEquatorial, greenwichMeanSiderealTimeDeg, raDecToUnit } from "../frames/equatorial";
import { DEG2RAD, RAD2DEG, angularDiameter, clamp } from "../math/angles";
import { Vec3d } from "../math/vec3d";
import { J2000_JD, jdNow, jdUtcToTt } from "../time/julian";
import { createBodyGeometry } from "./bodyGeometry";
import { createStarLayer, StarLayer } from "./starLayer";

/**
 * One scene unit = 1,000 km. The camera always sits at the render-space
 * origin: every object is placed by subtracting the double-precision camera
 * position before converting to Float32 (the floating origin). That is what
 * keeps a 1 km crater and a 30 AU planet stable in the same depth buffer.
 */
const METERS_PER_UNIT = 1_000_000;
const KM_PER_UNIT = 1_000;

/** In "map" mode distant bodies never get smaller than this angular radius. */
const MIN_ANGULAR_RADIUS_RAD = 0.0025;

/** Equirectangular surface maps, keyed by body. Earth is special-cased. */
const BODY_TEXTURES: Partial<Record<BodyId, string>> = {
  moon: moonTextureUrl,
  mercury: mercuryTextureUrl,
  venus: venusTextureUrl,
  mars: marsTextureUrl,
  jupiter: jupiterTextureUrl,
  saturn: saturnTextureUrl,
  uranus: uranusTextureUrl,
  neptune: neptuneTextureUrl,
};
const MAX_DISTANCE_M = 1e24;
/** Map-scale pin growth is capped so a light-year-distant star stays sane. */
const MAP_FACTOR_CAP = 10_000;
/** Below this distance in free space, zoom turns into forward flight. */
const FLY_THRESHOLD_M = 1e4;
/** Forward travel per zoom tick once flying, so passing bodies still feels fast. */
const FLY_ADVANCE_GAIN = 4;
const TWEEN_MS = 1200;
const AU_M = 149_597_870_700;

export type ScaleMode = "map" | "true";

export interface TickInfo {
  /** Distance from the camera to the focused body's center, meters. */
  distanceM: number;
  /** Distance from the focused body to the Sun, meters. */
  distanceSunM: number;
  /** Distance from the focused body to Earth, meters (null for Earth itself). */
  distanceEarthM: number | null;
  /** Apparent angular diameter of the focused body from the camera, radians. */
  angularDiameterRad: number;
  /** Illuminated fraction of the focused body as seen from the camera (null for the Sun and Earth). */
  illumination: number | null;
  /** Near Sun-Moon-Earth alignment, i.e. eclipse geometry. */
  event: "solar-eclipse" | "lunar-eclipse" | null;
  fps: number;
}

export interface NavverseCallbacks {
  onTime?: (jd: number) => void;
  onFocus?: (id: BodyId) => void;
  /** Empty space was clicked: the camera is no longer following a body. */
  onClearFocus?: () => void;
  onTick?: (info: TickInfo) => void;
}

interface BodyView {
  id: BodyId;
  mesh: Mesh;
  label: HTMLButtonElement;
  orbitRing?: LineLoop;
  orbitPath?: Line;
  glow?: Sprite;
  atmosphere?: ShaderMaterial;
  surface?: ShaderMaterial;
  clouds?: Mesh;
  coma?: Sprite;
  ionTail?: Mesh;
  dustTail?: Mesh;
}

interface Tween {
  /** Unit direction from the target to the camera at tween start. */
  dir: Vec3d;
  fromDistanceM: number;
  toDistanceM: number;
  startedMs: number;
  target: BodyId;
}

export class NavverseScene {
  private readonly container: HTMLElement;
  private readonly callbacks: NavverseCallbacks;
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera: PerspectiveCamera;
  private readonly sunLight: PointLight;
  private readonly views = new Map<BodyId, BodyView>();
  private readonly labelContainer: HTMLDivElement;
  private readonly resizeObserver: ResizeObserver;
  private readonly unitGeometry: BufferGeometry;
  private readonly isCoarsePointer: boolean;
  private readonly reducedMotion: boolean;
  private readonly tweenMs: number;
  private readonly starLayer: StarLayer;

  private jd = 0;
  private playing = true;
  /** Real time by default: one simulated second per wall-clock second. */
  private daysPerSecond = 1 / 86400;
  private labelsVisible = true;
  private orbitsVisible = true;
  private dragging = false;
  private dragVelocity = { x: 0, y: 0 };
  private lastPointerMs = 0;
  private pointerStart = { x: 0, y: 0 };
  private pointerDragged = false;
  private focus: BodyId = "sun";
  private scaleMode: ScaleMode = "map";
  private yaw = 0.9;
  private pitch = 0.45;
  private distanceM = 2.5 * AU_M;
  private eye = new Vec3d();
  private focusPos = new Vec3d();
  private tween: Tween | null = null;
  /** Body the camera is following; null means free navigation in space. */
  private lock: BodyId | null = null;
  /** Fixed world point the free camera orbits around. */
  private freeTarget = new Vec3d();
  private worldPositions = new Map<BodyId, Vec3d>();

  private raf = 0;
  private lastMs = 0;
  private lastTimeEmitMs = 0;
  private lastEmittedJd = Number.NaN;
  private lastTickEmitMs = 0;
  private fps = 60;
  private disposed = false;

  private pointers = new Map<number, { x: number; y: number }>();
  private pinchDistance = 0;
  private readonly raycaster = new Raycaster();
  private flyToTemplate = "Fly to {name}";

  constructor(container: HTMLElement, callbacks: NavverseCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.tweenMs = this.reducedMotion ? 1 : TWEEN_MS;
    this.jd = clamp(jdNow(), EPHEMERIS_START_JD + 2, EPHEMERIS_END_JD - 2);

    this.renderer = new WebGLRenderer({
      antialias: !this.isCoarsePointer,
      logarithmicDepthBuffer: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isCoarsePointer ? 1.5 : 2));
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.setClearColor(0x02030a, 1);
    container.appendChild(this.renderer.domElement);
    this.renderer.domElement.setAttribute("role", "img");
    this.renderer.domElement.setAttribute(
      "aria-label",
      "Interactive 3D map of the solar system. Use the Browse panel or the on-screen labels to select a body.",
    );

    // Far plane reaches ~200 Mly; logarithmic depth keeps the near field precise.
    this.camera = new PerspectiveCamera(this.isCoarsePointer ? 62 : 50, 1, 1e-4, 2e18);
    this.camera.up.set(0, 0, 1);

    this.scene.add(new AmbientLight(0x8899bb, 0.35));
    this.sunLight = new PointLight(0xfff2d8, 2.4, 0, 0);
    this.scene.add(this.sunLight);

    this.starLayer = createStarLayer(this.renderer.getPixelRatio());
    const qualityStars = this.isCoarsePointer ? Math.floor(this.starLayer.maxCount * 0.6) : this.starLayer.maxCount;
    this.starLayer.points.geometry.setDrawRange(0, qualityStars);
    this.starLayer.setTwinkle(this.reducedMotion ? 0 : 1);
    this.scene.add(this.starLayer.points);
    if (!this.isCoarsePointer) {
      // Code-split quality tier: the 41k-star catalog is its own lazy chunk.
      import("../../data/stars8.json")
        .then((module) => {
          if (this.disposed) return;
          const catalog = module.default as { magLimit: number; stars: number[][] };
          this.starLayer.setCatalog(catalog.stars, catalog.magLimit);
        })
        .catch(() => {
          // Optional tier: the base catalog stays in place.
        });
    }

    this.labelContainer = document.createElement("div");
    this.labelContainer.className = "navverse-labels";
    container.appendChild(this.labelContainer);

    this.unitGeometry = createBodyGeometry(1, this.isCoarsePointer ? 48 : 96, this.isCoarsePointer ? 24 : 48);
    this.buildBodies();

    this.resizeObserver = new ResizeObserver(this.resize);
    this.resizeObserver.observe(container);
    this.resize();
    this.attachInput();

    this.eye = this.offsetDirection().scale(this.distanceM);
    this.freeTarget = this.eye.add(this.offsetDirection().scale(-this.distanceM * 0.5));
    this.lastMs = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  // ---------------------------------------------------------------- public API

  setJd(jd: number): void {
    this.jd = clamp(jd, EPHEMERIS_START_JD + 1, EPHEMERIS_END_JD - 1);
  }

  setPlaying(playing: boolean): void {
    this.playing = playing;
  }

  setDaysPerSecond(daysPerSecond: number): void {
    this.daysPerSecond = daysPerSecond;
  }

  setScaleMode(mode: ScaleMode): void {
    this.scaleMode = mode;
  }

  setLabelsVisible(visible: boolean): void {
    this.labelsVisible = visible;
  }

  setOrbitsVisible(visible: boolean): void {
    this.orbitsVisible = visible;
  }

  setTwinkle(enabled: boolean): void {
    this.starLayer.setTwinkle(enabled && !this.reducedMotion ? 1 : 0);
  }

  /** Localized strings for engine-created DOM (canvas label, body labels). */
  setStrings(strings: { flyTo?: string; canvas?: string }): void {
    if (strings.flyTo) this.flyToTemplate = strings.flyTo;
    if (strings.canvas) this.renderer.domElement.setAttribute("aria-label", strings.canvas);
    for (const view of this.views.values()) {
      view.label.setAttribute("aria-label", this.flyToTemplate.replace("{name}", BODIES[view.id].name));
    }
  }

  /**
   * Stop following a body. Zooming then works around a fixed point in space,
   * so you can fly past planets instead of being pulled into them.
   */
  clearFocus(): void {
    this.cancelTween();
    this.lock = null;
    this.freeTarget = this.focusPos.clone();
  }

  /** Zoom by a multiplicative factor (keyboard shortcuts, HUD buttons). */
  zoomBy(factor: number): void {
    this.zoomAt(factor);
  }

  /**
   * 3D zoom: in free space the orbit center slides toward the point under the
   * cursor (Google-Earth style), so you can zoom into any part of the sky, not
   * just the center axis. With a body locked, zoom stays radial toward it.
   */
  private zoomAt(factor: number, ndcX = 0, ndcY = 0): void {
    this.cancelTween();
    const current = this.distanceM;
    let next = clamp(current * factor, this.minDistanceFor(this.lock), MAX_DISTANCE_M);
    if (this.lock) {
      this.distanceM = next;
      return;
    }
    const travelled = 1 - next / current;
    if (travelled !== 0 && (ndcX !== 0 || ndcY !== 0)) {
      const forward = this.focusPos.sub(this.eye).normalize();
      const right = forward.cross(new Vec3d(0, 0, 1)).normalize();
      const up = right.cross(forward).normalize();
      const halfHeight = current * Math.tan((this.camera.fov * DEG2RAD) / 2);
      const halfWidth = halfHeight * this.camera.aspect;
      const cursorOffset = right
        .scale(ndcX * halfWidth)
        .add(up.scale(ndcY * halfHeight));
      this.freeTarget = this.freeTarget.add(cursorOffset.scale(travelled));
    }
    // Keep zooming in and you fly forward: the orbit center advances along the
    // view axis instead of the camera stalling at a point.
    if (factor < 1 && next < FLY_THRESHOLD_M) {
      const forward = this.focusPos.sub(this.eye).normalize();
      this.freeTarget = this.freeTarget.add(forward.scale((FLY_THRESHOLD_M - next) * FLY_ADVANCE_GAIN));
      next = FLY_THRESHOLD_M;
    }
    this.distanceM = next;
  }

  /** Smoothly flies to a body, keeping the current viewing direction. */
  focusBody(id: BodyId): void {
    const jdTdb = jdUtcToTt(this.jd);
    const target = bodyPositionMeters(id, jdTdb);
    const offset = this.eye.sub(target);
    const from = Math.max(offset.length(), 1);
    const dir = from > 1 ? offset.normalize() : this.offsetDirection();
    this.tween = {
      dir,
      fromDistanceM: from,
      toDistanceM: this.defaultDistanceM(id),
      startedMs: performance.now(),
      target: id,
    };
    this.callbacks.onFocus?.(id);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObserver.disconnect();
    const el = this.container;
    el.removeEventListener("pointerdown", this.onPointerDown);
    el.removeEventListener("pointermove", this.onPointerMove);
    el.removeEventListener("pointerup", this.onPointerUp);
    el.removeEventListener("pointercancel", this.onPointerUp);
    el.removeEventListener("wheel", this.onWheel);
    el.removeEventListener("dblclick", this.onDoubleClick);
    for (const view of this.views.values()) {
      const material = view.mesh.material as Material & { map?: { dispose(): void } | null };
      material.map?.dispose();
      material.dispose();
      view.orbitRing?.geometry.dispose();
      (view.orbitRing?.material as Material | undefined)?.dispose();
      view.orbitPath?.geometry.dispose();
      (view.orbitPath?.material as Material | undefined)?.dispose();
      view.glow?.material.map?.dispose();
      view.glow?.material.dispose();
      view.coma?.material.map?.dispose();
      view.coma?.material.dispose();
      const surfaceTextures = [view.surface?.uniforms.uDayMap.value, view.surface?.uniforms.uNightMap.value];
      for (const texture of surfaceTextures) {
        (texture as { dispose?: () => void } | null)?.dispose?.();
      }
      const clouds = view.mesh.userData.clouds as Mesh | undefined;
      (clouds?.material as MeshStandardMaterial | undefined)?.alphaMap?.dispose();
      view.label.remove();
    }
    this.unitGeometry.dispose();
    this.scene.traverse((object) => {
      if (object instanceof Mesh && object.geometry !== this.unitGeometry) {
        object.geometry.dispose();
        (object.material as Material).dispose();
      }
    });
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.labelContainer.remove();
  }

  // ----------------------------------------------------------------- construction

  private buildBodies(): void {
    for (const id of Object.keys(BODIES) as BodyId[]) {
      const info = BODIES[id];
      const material =
        id === "sun"
          ? new MeshBasicMaterial({ color: info.color })
          : info.kind === "blackhole"
            ? new MeshBasicMaterial({ color: 0x040405 })
            : new MeshStandardMaterial({ color: info.color, roughness: 1, metalness: 0 });
      const mesh = new Mesh(this.unitGeometry, material);
      mesh.frustumCulled = false;
      this.scene.add(mesh);

      // Rings only for the larger moons: 460 rings would be visual noise.
      const wantsRing = info.moonOrbit !== undefined || (info.moonElements !== undefined && info.radiusKm >= 50);
      const orbitRing = wantsRing ? this.createMoonOrbit(info) : undefined;
      const glow =
        id === "sun"
          ? this.createSunGlow()
          : info.kind === "galaxy" || info.kind === "blackhole" || info.kind === "nebula" || info.kind === "cluster"
            ? this.createDeepSkyGlow(info.kind, info.color)
            : undefined;

      const label = document.createElement("button");
      label.type = "button";
      label.className = "navverse-label";
      label.textContent = info.name;
      // Screen readers hear the action, not just a bare body name.
      label.setAttribute("aria-label", this.flyToTemplate.replace("{name}", info.name));
      label.dataset.body = id;
      label.addEventListener("click", () => this.focusBody(id));
      this.labelContainer.appendChild(label);

      const view: BodyView = { id, mesh, label, orbitRing, glow };
      this.views.set(id, view);

      if (id === "saturn" || id === "uranus") this.addPlanetRing(mesh, id);
      if (id === "earth") {
        this.addEarthSurface(mesh, view);
        this.addClouds(mesh);
        this.addAtmosphere(mesh, view);
      } else {
        const textureUrl = BODY_TEXTURES[id];
        if (textureUrl) this.loadTexture(mesh, textureUrl);
      }
      if (info.kind === "comet") this.addCometVisuals(view);
      if (info.kind === "blackhole") this.addBlackHoleDisk(mesh);
      view.orbitPath = this.createOrbitPath(id);
    }
  }

  private loadTexture(mesh: Mesh, url: string): void {
    const material = mesh.material as MeshStandardMaterial;
    new TextureLoader().load(url, (texture) => {
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = 4;
      material.map = texture;
      material.color.set(0xffffff);
      material.needsUpdate = true;
    });
  }

  /**
   * Earth's surface: real Blue Marble imagery by day, city lights by night,
   * blended across the terminator from the actual Sun direction.
   */
  private addEarthSurface(earthMesh: Mesh, view: BodyView): void {
    const material = new ShaderMaterial({
      uniforms: {
        uDayMap: { value: null },
        uNightMap: { value: null },
        uSunDirection: { value: new Vector3(1, 0, 0) },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        void main() {
          vUv = uv;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uDayMap;
        uniform sampler2D uNightMap;
        uniform vec3 uSunDirection;
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        void main() {
          vec3 n = normalize(vWorldNormal);
          float sun = dot(n, uSunDirection);
          float day = smoothstep(-0.12, 0.25, sun);
          vec3 dayColor = texture2D(uDayMap, vUv).rgb * (0.06 + 0.94 * max(sun, 0.0));
          vec3 nightColor = texture2D(uNightMap, vUv).rgb * (1.0 - day) * 1.15;
          gl_FragColor = vec4(dayColor + nightColor, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
    (earthMesh.material as Material).dispose();
    earthMesh.material = material;
    view.surface = material;
    const loader = new TextureLoader();
    loader.load(earthTextureUrl, (texture) => {
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = 4;
      material.uniforms.uDayMap.value = texture;
    });
    loader.load(earthLightsUrl, (texture) => {
      texture.colorSpace = SRGBColorSpace;
      material.uniforms.uNightMap.value = texture;
    });
  }

  /**
   * Heliocentric orbit path sampled from the same position source as the
   * body. Ephemeris tables only cover 2000-2050, so long-period planets get
   * the arc the data supports; comets, propagated from elements, get the full
   * ellipse.
   */
  private createOrbitPath(id: BodyId): Line | undefined {
    const info = BODIES[id];
    if (info.parent || info.moonOrbit) return undefined; // geocentric paths need their parent's frame
    const period = info.cometOrbit?.periodDays ?? info.orbitalPeriodDays;
    if (!period) return undefined;
    const windowSpan = EPHEMERIS_END_JD - EPHEMERIS_START_JD - 20;
    const span = info.cometOrbit ? period : Math.min(period, windowSpan);
    const start = clamp(this.jd - span / 2, EPHEMERIS_START_JD + 10, EPHEMERIS_END_JD - span - 10);
    const samples = 240;
    const positions: number[] = [];
    for (let i = 0; i <= samples; i++) {
      const jd = start + (i / samples) * span;
      const point = bodyPositionMeters(id, jd);
      positions.push(point.x / METERS_PER_UNIT, point.y / METERS_PER_UNIT, point.z / METERS_PER_UNIT);
    }
    if (span >= period * 0.999) positions.push(positions[0], positions[1], positions[2]);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    const material = new LineBasicMaterial({
      color: new Color(info.color),
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const line = new Line(geometry, material);
    line.frustumCulled = false;
    this.scene.add(line);
    return line;
  }

  private createMoonOrbit(info: BodyInfo): LineLoop {
    const radiusKm = info.moonElements?.aKm ?? info.moonOrbit?.semiMajorAxisKm ?? 0;
    const radiusUnits = (radiusKm * 1000) / METERS_PER_UNIT;
    // Draw the ring in the moon's real reference plane when we have elements.
    let xAxis = new Vec3d(1, 0, 0);
    let yAxis = new Vec3d(0, 1, 0);
    if (info.moonElements) {
      const pole = raDecToUnit(info.moonElements.poleRaDeg, info.moonElements.poleDecDeg);
      const ascendingNode = Math.atan2(pole.x, -pole.y);
      xAxis = new Vec3d(Math.cos(ascendingNode), Math.sin(ascendingNode), 0);
      yAxis = pole.cross(xAxis);
    } else {
      xAxis = eclipticToEquatorial(xAxis);
      yAxis = eclipticToEquatorial(yAxis);
    }
    const segments = 128;
    const points: number[] = [];
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      const point = xAxis.scale(Math.cos(angle) * radiusUnits).add(yAxis.scale(Math.sin(angle) * radiusUnits));
      points.push(point.x, point.y, point.z);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
    const material = new LineBasicMaterial({ color: 0x3d4a6a, transparent: true, opacity: 0.4 });
    const ring = new LineLoop(geometry, material);
    ring.frustumCulled = false;
    this.scene.add(ring);
    return ring;
  }

  private addPlanetRing(parent: Mesh, id: "saturn" | "uranus"): void {
    const inner = id === "saturn" ? 1.25 : 1.62;
    const outer = id === "saturn" ? 2.42 : 2.05;
    const geometry = new RingGeometry(inner, outer, 256, 1);
    const material = new ShaderMaterial({
      uniforms: {
        uPlanetRadiusKm: { value: id === "saturn" ? 58_232 : 25_362 },
        uUranus: { value: id === "uranus" ? 1 : 0 },
      },
      vertexShader: `
        varying vec3 vLocal;
        void main() {
          vLocal = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uPlanetRadiusKm;
        uniform float uUranus;
        varying vec3 vLocal;

        float band(float x, float center, float width) {
          return exp(-pow((x - center) / width, 2.0));
        }

        void main() {
          float r = length(vLocal.xy);
          float km = r * uPlanetRadiusKm;
          float alpha = 0.0;
          vec3 color = vec3(0.85, 0.80, 0.66);

          if (uUranus < 0.5) {
            // Saturn: C ring, B ring, Cassini division, A ring with the Encke gap, F ring.
            float c = smoothstep(74600.0, 76200.0, km) * (1.0 - smoothstep(91200.0, 92000.0, km));
            float b = smoothstep(92000.0, 94500.0, km) * (1.0 - smoothstep(116800.0, 117580.0, km));
            float a = smoothstep(122200.0, 123200.0, km) * (1.0 - smoothstep(135800.0, 136780.0, km));
            float cassini = 1.0 - (smoothstep(117000.0, 117580.0, km) * (1.0 - smoothstep(122100.0, 122800.0, km)));
            float encke = 1.0 - (smoothstep(133300.0, 133590.0, km) * (1.0 - smoothstep(133590.0, 133880.0, km)));
            float f = band(km, 140220.0, 300.0) * 0.12;
            alpha = (c * 0.30 + b * 0.95 + a * 0.62) * cassini * encke + f;
            float texture = 0.78 + 0.22 * sin(km * 0.015) * sin(km * 0.0045 + 1.1);
            color = mix(vec3(0.60, 0.54, 0.42), vec3(0.94, 0.89, 0.74), texture);
            alpha *= texture;
          } else {
            // Uranus: ten narrow, dark rings at their measured radii.
            alpha += band(km, 41837.0, 30.0) * 0.10;
            alpha += band(km, 42234.0, 30.0) * 0.10;
            alpha += band(km, 42571.0, 30.0) * 0.10;
            alpha += band(km, 44718.0, 40.0) * 0.18;
            alpha += band(km, 45661.0, 40.0) * 0.22;
            alpha += band(km, 47175.0, 40.0) * 0.12;
            alpha += band(km, 47627.0, 40.0) * 0.16;
            alpha += band(km, 48300.0, 45.0) * 0.22;
            alpha += band(km, 50023.0, 45.0) * 0.12;
            alpha += band(km, 51149.0, 60.0) * 0.38;
            color = vec3(0.58, 0.62, 0.68);
          }

          if (alpha < 0.008) discard;
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      side: DoubleSide,
      depthWrite: false,
    });
    const ring = new Mesh(geometry, material);
    // The planet mesh is oriented to its IAU pole, so the ring lies in its
    // local equatorial (XY) plane.
    parent.add(ring);
  }

  private createSunGlow(): Sprite {
    return this.createGlowSprite([
      [0, "rgba(255,240,200,1)"],
      [0.22, "rgba(255,220,150,0.55)"],
      [0.55, "rgba(255,180,90,0.12)"],
      [1, "rgba(255,160,60,0)"],
    ]);
  }

  private createDeepSkyGlow(kind: BodyKind, color: string): Sprite {
    if (kind === "blackhole") {
      return this.createGlowSprite([
        [0, "rgba(255,236,190,0.95)"],
        [0.18, "rgba(255,170,80,0.5)"],
        [0.45, "rgba(180,90,40,0.12)"],
        [1, "rgba(120,60,30,0)"],
      ]);
    }
    const hex = color.replace("#", "");
    const r = Number.parseInt(hex.slice(0, 2), 16);
    const g = Number.parseInt(hex.slice(2, 4), 16);
    const b = Number.parseInt(hex.slice(4, 6), 16);
    return this.createGlowSprite([
      [0, `rgba(${r},${g},${b},0.9)`],
      [0.35, `rgba(${r},${g},${b},0.35)`],
      [0.7, `rgba(${r},${g},${b},0.08)`],
      [1, `rgba(${r},${g},${b},0)`],
    ]);
  }

  private createGlowSprite(stops: [number, string][]): Sprite {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (const [offset, color] of stops) gradient.addColorStop(offset, color);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    const material = new SpriteMaterial({
      map: new CanvasTexture(canvas),
      blending: AdditiveBlending,
      depthWrite: false,
      transparent: true,
    });
    const sprite = new Sprite(material);
    this.scene.add(sprite);
    return sprite;
  }

  /** Lit cloud shell; the grayscale texture is used as alpha, so clouds are dark at night. */
  private addClouds(earthMesh: Mesh): void {
    const material = new MeshStandardMaterial({
      color: 0xffffff,
      roughness: 1,
      metalness: 0,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    new TextureLoader().load(earthCloudsUrl, (texture) => {
      material.alphaMap = texture;
      material.needsUpdate = true;
    });
    const clouds = new Mesh(createBodyGeometry(1.006, 64, 32), material);
    earthMesh.add(clouds);
    earthMesh.userData.clouds = clouds;
  }

  /** Rayleigh-ish limb glow that follows the Sun and respects day/night. */
  private addAtmosphere(earthMesh: Mesh, view: BodyView): void {
    const material = new ShaderMaterial({
      uniforms: {
        uSunDirection: { value: new Vector3(1, 0, 0) },
      },
      vertexShader: `
        varying vec3 vWorldNormal;
        varying vec3 vWorldPosition;
        void main() {
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vec4 world = modelMatrix * vec4(position, 1.0);
          vWorldPosition = world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDirection;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPosition;
        void main() {
          vec3 viewDir = normalize(-vWorldPosition);
          float rim = pow(1.0 - max(dot(vWorldNormal, viewDir), 0.0), 2.5);
          float day = smoothstep(-0.25, 0.6, dot(vWorldNormal, uSunDirection));
          float glow = rim * (0.16 + 0.84 * day);
          vec3 color = mix(vec3(0.10, 0.28, 0.90), vec3(0.45, 0.72, 1.0), rim);
          gl_FragColor = vec4(color, glow * 0.85);
        }
      `,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const atmosphere = new Mesh(createBodyGeometry(1.03, 64, 32), material);
    earthMesh.add(atmosphere);
    view.atmosphere = material;
  }

  private addCometVisuals(view: BodyView): void {
    view.coma = this.createGlowSprite([
      [0, "rgba(225,242,255,0.95)"],
      [0.3, "rgba(160,210,255,0.45)"],
      [0.65, "rgba(110,170,255,0.1)"],
      [1, "rgba(90,150,255,0)"],
    ]);
    view.ionTail = this.createTail(new Color(0x8fc4ff));
    view.dustTail = this.createTail(new Color(0xffd7a8));
  }

  /** Black hole look: a black core with a hot accretion disk and photon ring. */
  private addBlackHoleDisk(parent: Mesh): void {
    const diskMaterial = new ShaderMaterial({
      vertexShader: `
        varying vec3 vLocal;
        void main() {
          vLocal = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vLocal;
        void main() {
          float r = length(vLocal.xy);
          float t = clamp((r - 1.6) / 2.8, 0.0, 1.0);
          float heat = pow(1.0 - t, 2.2);
          float bands = 0.72 + 0.28 * sin(r * 26.0 + 1.7) * sin(r * 9.0);
          vec3 color = mix(vec3(1.0, 0.42, 0.10), vec3(1.0, 0.96, 0.82), heat);
          float alpha = heat * bands * 0.9;
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      side: DoubleSide,
    });
    const disk = new Mesh(new RingGeometry(1.6, 4.4, 128, 1), diskMaterial);
    disk.rotation.x = 1.15;
    parent.add(disk);

    const photonMaterial = new ShaderMaterial({
      vertexShader: `
        varying vec3 vLocal;
        void main() {
          vLocal = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vLocal;
        void main() {
          float r = length(vLocal.xy);
          float ring = smoothstep(1.25, 1.34, r) * (1.0 - smoothstep(1.36, 1.46, r));
          if (ring < 0.01) discard;
          gl_FragColor = vec4(1.0, 0.82, 0.55, ring * 0.9);
        }
      `,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      side: DoubleSide,
    });
    const photonRing = new Mesh(new RingGeometry(1.25, 1.46, 128, 1), photonMaterial);
    photonRing.rotation.x = 1.15;
    parent.add(photonRing);
  }

  /** Open cone with its tip at the origin, extending along -Y, fading outward. */
  private createTail(color: Color): Mesh {
    const geometry = new ConeGeometry(1, 1, 24, 1, true);
    geometry.translate(0, -0.5, 0);
    const material = new ShaderMaterial({
      uniforms: {
        uColor: { value: color },
        uOpacity: { value: 0.4 },
      },
      vertexShader: `
        varying float vAlong;
        void main() {
          vAlong = clamp(-position.y, 0.0, 1.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vAlong;
        void main() {
          float a = (1.0 - vAlong) * (1.0 - vAlong) * uOpacity;
          if (a < 0.004) discard;
          gl_FragColor = vec4(uColor, a);
        }
      `,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      side: DoubleSide,
    });
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
    return mesh;
  }

  // -------------------------------------------------------------------- camera

  private offsetDirection(): Vec3d {
    const cosPitch = Math.cos(this.pitch);
    return new Vec3d(cosPitch * Math.cos(this.yaw), cosPitch * Math.sin(this.yaw), Math.sin(this.pitch));
  }

  private minDistanceFor(id: BodyId | null): number {
    if (!id) return 1;
    return Math.max(BODIES[id].radiusKm * 1000 * 1.01, 1e3);
  }

  private defaultDistanceM(id: BodyId): number {
    const info = BODIES[id];
    const radiusM = info.radiusKm * 1000;
    if (info.kind === "comet") return 0.04 * AU_M;
    const factor = info.kind === "star" ? 22 : info.kind === "moon" ? 9 : 6;
    return Math.max(radiusM * factor, this.minDistanceFor(id));
  }

  private cancelTween(): void {
    if (!this.tween) return;
    const target = this.tween.target;
    const targetPos = bodyPositionMeters(target, jdUtcToTt(this.jd));
    const offset = this.eye.sub(targetPos);
    this.distanceM = clamp(offset.length(), this.minDistanceFor(target), MAX_DISTANCE_M);
    const dir = offset.normalize();
    this.yaw = Math.atan2(dir.y, dir.x);
    this.pitch = Math.asin(clamp(dir.z, -1, 1));
    this.focus = target;
    this.lock = target;
    this.focusPos = targetPos;
    this.tween = null;
  }

  private updateCamera(nowMs: number): void {
    const jdTdb = jdUtcToTt(this.jd);
    if (this.tween) {
      const tween = this.tween;
      const raw = clamp((nowMs - tween.startedMs) / this.tweenMs, 0, 1);
      const eased = raw < 0.5 ? 4 * raw ** 3 : 1 - (-2 * raw + 2) ** 3 / 2;
      const distance = Math.exp(
        Math.log(tween.fromDistanceM) + (Math.log(tween.toDistanceM) - Math.log(tween.fromDistanceM)) * eased,
      );
      this.focusPos = bodyPositionMeters(tween.target, jdTdb);
      this.eye = this.focusPos.add(tween.dir.scale(distance));
      this.distanceM = distance;
      if (raw >= 1) {
        this.focus = tween.target;
        this.lock = tween.target;
        this.yaw = Math.atan2(tween.dir.y, tween.dir.x);
        this.pitch = Math.asin(clamp(tween.dir.z, -1, 1));
        this.tween = null;
      }
    } else if (this.lock) {
      this.focusPos = bodyPositionMeters(this.lock, jdTdb);
      this.eye = this.focusPos.add(this.offsetDirection().scale(this.distanceM));
    } else {
      this.focusPos = this.freeTarget;
      this.eye = this.freeTarget.add(this.offsetDirection().scale(this.distanceM));
    }
    const focusRender = this.focusPos.sub(this.eye).scale(1 / METERS_PER_UNIT);
    this.camera.position.set(0, 0, 0);
    this.camera.lookAt(focusRender.x, focusRender.y, focusRender.z);
  }

  // -------------------------------------------------------------------- bodies

  private updateBodies(): void {
    const jdTdb = jdUtcToTt(this.jd);
    this.worldPositions.clear();
    for (const view of this.views.values()) {
      const world = bodyPositionMeters(view.id, jdTdb);
      this.worldPositions.set(view.id, world);
      const relative = world.sub(this.eye).scale(1 / METERS_PER_UNIT);
      view.mesh.position.set(relative.x, relative.y, relative.z);

      const distanceUnits = Math.max(relative.length(), 1e-9);
      const radiusUnits = BODIES[view.id].radiusKm / KM_PER_UNIT;
      const factor =
        this.scaleMode === "map" && BODIES[view.id].kind !== "comet"
          ? Math.min(MAP_FACTOR_CAP, Math.max(1, (distanceUnits * MIN_ANGULAR_RADIUS_RAD) / radiusUnits))
          : 1;
      view.mesh.scale.setScalar(radiusUnits * factor);

      if (view.glow) {
        view.glow.position.copy(view.mesh.position);
        const pulse = this.reducedMotion ? 0 : Math.sin(performance.now() / 2600) * 0.12;
        const glowScale = view.mesh.scale.x * (view.id === "sun" ? 7 + pulse : 2);
        view.glow.scale.set(glowScale, glowScale, 1);
      }
    }

    const earth = this.views.get("earth");
    if (earth) {
      const clouds = earth.mesh.userData.clouds as Mesh | undefined;
      // Continuous slow drift: no seam when the simulated day rolls over.
      if (clouds) clouds.rotation.z = this.reducedMotion ? 0 : Math.sin(this.jd * 0.7) * 0.03;
      const sunRender = this.views.get("sun")?.mesh.position;
      if (sunRender) {
        const sunDir = new Vector3().subVectors(sunRender, earth.mesh.position).normalize();
        earth.atmosphere?.uniforms.uSunDirection.value.copy(sunDir);
        earth.surface?.uniforms.uSunDirection.value.copy(sunDir);
      }
    }

    for (const view of this.views.values()) {
      if (BODIES[view.id].kind !== "comet" || !view.ionTail || !view.dustTail) continue;
      const world = this.worldPositions.get(view.id);
      if (!world) continue;
      const au = world.length() / AU_M;
      // Ices sublimate roughly as 1/r^2: tails bloom near perihelion, fade far out.
      const activity = clamp((2.2 / Math.max(au, 0.2)) ** 2, 0, 1);
      const antiSun = world.normalize();
      const direction = new Vector3(antiSun.x, antiSun.y, antiSun.z);
      const orientation = new Quaternion().setFromUnitVectors(new Vector3(0, -1, 0), direction);
      const tailLengthUnits = (activity * 0.15 * AU_M) / METERS_PER_UNIT;
      const placeTail = (tail: Mesh, widthRatio: number, lengthRatio: number, opacity: number) => {
        tail.visible = activity > 0.02;
        tail.position.copy(view.mesh.position);
        tail.quaternion.copy(orientation);
        tail.scale.set(tailLengthUnits * widthRatio, tailLengthUnits * lengthRatio, tailLengthUnits * widthRatio);
        (tail.material as ShaderMaterial).uniforms.uOpacity.value = opacity * activity;
      };
      placeTail(view.ionTail, 0.05, 1.0, 0.5);
      placeTail(view.dustTail, 0.16, 0.62, 0.35);
      if (view.coma) {
        const distanceUnits = view.mesh.position.length();
        const comaScale = Math.max(distanceUnits * 0.0045, view.mesh.scale.x * 3) * (0.45 + 0.55 * activity);
        view.coma.position.copy(view.mesh.position);
        view.coma.scale.set(comaScale, comaScale, 1);
        (view.coma.material as SpriteMaterial).opacity = 0.25 + 0.6 * activity;
      }
    }

    for (const view of this.views.values()) this.applyOrientation(view, jdTdb);

    for (const view of this.views.values()) {
      if (view.orbitPath) {
        const sunMesh = this.views.get("sun")?.mesh;
        if (sunMesh) view.orbitPath.position.copy(sunMesh.position);
        view.orbitPath.visible = this.orbitsVisible;
      }
      if (!view.orbitRing) continue;
      const info = BODIES[view.id];
      const parentId = info.parent ?? info.moonOrbit?.parent;
      const parentMesh = parentId ? this.views.get(parentId)?.mesh : undefined;
      if (!parentMesh) {
        view.orbitRing.visible = false;
        continue;
      }
      view.orbitRing.position.copy(parentMesh.position);
      const orbitRadiusKm = info.moonElements?.aKm ?? info.moonOrbit?.semiMajorAxisKm ?? 0;
      const orbitRadiusUnits = (orbitRadiusKm * 1000) / METERS_PER_UNIT;
      view.orbitRing.visible = this.orbitsVisible && parentMesh.position.length() < orbitRadiusUnits * 120;
    }
    if (this.sunLight) {
      const sun = this.views.get("sun");
      if (sun) this.sunLight.position.copy(sun.mesh.position);
    }
  }

  /**
   * Real rotation: IAU pole direction plus sidereal rotation period (Earth
   * uses GMST instead, which is exact for our frame). Moons without rotation
   * data are tidally locked, facing their parent. Prime-meridian epoch offsets
   * are not modeled, so texture longitude is approximate for non-Earth bodies.
   */
  private applyOrientation(view: BodyView, jdTdb: number): void {
    const info = BODIES[view.id];
    if (view.id === "earth") {
      view.mesh.rotation.z = greenwichMeanSiderealTimeDeg(this.jd) * DEG2RAD;
      return;
    }
    if (
      info.rotationPeriodDays !== undefined &&
      info.poleRaDeg !== undefined &&
      info.poleDecDeg !== undefined
    ) {
      const pole = raDecToUnit(info.poleRaDeg, info.poleDecDeg);
      const poleAxis = new Vector3(pole.x, pole.y, pole.z).normalize();
      const poleQuaternion = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), poleAxis);
      const spin = (2 * Math.PI * (jdTdb - J2000_JD)) / info.rotationPeriodDays;
      const spinQuaternion = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), spin);
      view.mesh.quaternion.copy(poleQuaternion).multiply(spinQuaternion);
      return;
    }
    if (info.kind === "moon") {
      const parentId = info.parent ?? info.moonOrbit?.parent;
      const parentWorld = parentId ? this.worldPositions.get(parentId) : undefined;
      const world = this.worldPositions.get(view.id);
      if (parentWorld && world) {
        const toParent = parentWorld.sub(world);
        view.mesh.rotation.z = Math.atan2(toParent.y, toParent.x);
      }
    }
  }

  // -------------------------------------------------------------------- labels

  private labelPriority(id: BodyId): number {
    if (id === "sun") return 100;
    switch (BODIES[id].kind) {
      case "planet": return 90;
      case "dwarf": return 80;
      case "blackhole": return 70;
      case "galaxy": return 60;
      case "nebula":
      case "cluster": return 55;
      case "comet": return 40;
      case "star": return 30;
      case "moon": return 20;
      default: return 10;
    }
  }

  /** Hiding a label must also remove it from the tab order and a11y tree. */
  private setLabelVisible(view: BodyView, visible: boolean): void {
    view.label.classList.toggle("is-hidden", !visible);
    view.label.tabIndex = visible ? 0 : -1;
    view.label.setAttribute("aria-hidden", visible ? "false" : "true");
  }

  private updateLabels(): void {
    if (!this.labelsVisible) {
      for (const view of this.views.values()) this.setLabelVisible(view, false);
      return;
    }
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    const projected = new Vector3();
    const forward = this.camera.getWorldDirection(new Vector3());
    const candidates: { id: BodyId; x: number; y: number; priority: number }[] = [];
    for (const view of this.views.values()) {
      projected.copy(view.mesh.position).project(this.camera);
      // NDC alone is not enough: points behind the camera can still land in
      // the box, so require the body to be in front of the view plane.
      const inFrustum =
        view.mesh.position.dot(forward) > 0 &&
        projected.z > -1 &&
        projected.z < 1 &&
        Math.abs(projected.x) < 1.05 &&
        Math.abs(projected.y) < 1.05;
      if (!inFrustum || !this.isLabelVisible(view.id)) {
        this.setLabelVisible(view, false);
        continue;
      }
      candidates.push({
        id: view.id,
        x: (projected.x * 0.5 + 0.5) * width,
        y: (-projected.y * 0.5 + 0.5) * height,
        priority: this.labelPriority(view.id),
      });
    }
    // Greedy declutter: a label that would overlap a more important one is hidden.
    candidates.sort((a, b) => b.priority - a.priority);
    const placed: { x: number; y: number }[] = [];
    for (const candidate of candidates) {
      const collides = placed.some((p) => Math.abs(p.x - candidate.x) < 90 && Math.abs(p.y - candidate.y) < 18);
      const label = this.views.get(candidate.id)!.label;
      this.setLabelVisible(this.views.get(candidate.id)!, !collides);
      if (!collides) {
        placed.push({ x: candidate.x, y: candidate.y });
        label.style.transform = `translate(-50%, -50%) translate(${candidate.x.toFixed(1)}px, ${candidate.y.toFixed(1)}px)`;
      }
    }
  }

  private isLabelVisible(id: BodyId): boolean {
    const info = BODIES[id];
    // Hundreds of named stars exist; only label them once the view is
    // interstellar, otherwise the solar-system view would be buried.
    if (info.kind === "star" && id !== "sun" && this.eye.length() < 0.1 * 9.4607304725808e15) return false;
    if (info.kind !== "moon") return true;
    // 460 moons exist; only label the substantial ones, and only when near
    // their parent. Everything else stays browsable in the panel.
    if (info.radiusKm < 50) return false;
    const parentId = info.parent ?? info.moonOrbit?.parent;
    if (!parentId) return true;
    const parent = this.worldPositions.get(parentId);
    if (!parent) return false;
    const orbitRadiusM = info.moonElements
      ? info.moonElements.aKm * 1000
      : info.moonOrbit
        ? info.moonOrbit.semiMajorAxisKm * 1000
        : 3.844e8;
    return this.eye.distanceTo(parent) < orbitRadiusM * 40;
  }

  // ---------------------------------------------------------------------- loop

  private tick = (nowMs: number): void => {
    if (this.disposed) return;
    const dt = Math.min((nowMs - this.lastMs) / 1000, 0.1);
    this.lastMs = nowMs;
    if (dt > 0) this.fps = this.fps * 0.9 + (1 / dt) * 0.1;

    if (this.playing) {
      this.jd = clamp(
        this.jd + this.daysPerSecond * dt,
        EPHEMERIS_START_JD + 1,
        EPHEMERIS_END_JD - 1,
      );
    }

    this.starLayer.setTime(nowMs / 1000);
    // Real sky motion: proper motion over simulated years plus annual parallax.
    this.starLayer.setYears((jdUtcToTt(this.jd) - J2000_JD) / 365.25);
    this.starLayer.setObserver(this.eye.x / AU_M, this.eye.y / AU_M, this.eye.z / AU_M);

    // Inertial orbit after a drag, like a map that keeps gliding.
    if (!this.dragging && !this.tween) {
      const elapsedMs = dt * 1000;
      const decay = Math.exp(-elapsedMs / 280);
      this.yaw += this.dragVelocity.x * elapsedMs;
      this.pitch = clamp(this.pitch + this.dragVelocity.y * elapsedMs, -1.55, 1.55);
      this.dragVelocity.x *= decay;
      this.dragVelocity.y *= decay;
      if (Math.abs(this.dragVelocity.x) < 1e-6) this.dragVelocity.x = 0;
      if (Math.abs(this.dragVelocity.y) < 1e-6) this.dragVelocity.y = 0;
    }

    this.updateCamera(nowMs);
    this.updateBodies();
    this.updateLabels();
    this.renderer.render(this.scene, this.camera);
    this.emit(nowMs);
    this.raf = requestAnimationFrame(this.tick);
  };

  private emit(nowMs: number): void {
    if (this.callbacks.onTime && this.jd !== this.lastEmittedJd && nowMs - this.lastTimeEmitMs > 120) {
      this.lastTimeEmitMs = nowMs;
      this.lastEmittedJd = this.jd;
      this.callbacks.onTime(this.jd);
    }
    if (this.callbacks.onTick && nowMs - this.lastTickEmitMs > 400) {
      this.lastTickEmitMs = nowMs;
      const target = this.tween?.target ?? this.focus;
      const targetPos = this.worldPositions.get(target) ?? this.focusPos;
      const distanceM = this.eye.distanceTo(targetPos);
      const earthPos = this.worldPositions.get("earth");
      const moonPos = this.worldPositions.get("moon");
      const radiusM = BODIES[target].radiusKm * 1000;

      let illumination: number | null = null;
      if (target !== "sun" && target !== "earth") {
        const toSun = targetPos.scale(-1).normalize();
        const toEye = this.eye.sub(targetPos).normalize();
        illumination = (1 + clamp(toSun.dot(toEye), -1, 1)) / 2;
      }

      // Eclipse geometry: the Moon close to the Sun (or opposite it) as seen from Earth.
      let event: TickInfo["event"] = null;
      if (moonPos && earthPos) {
        const moonDir = moonPos.sub(earthPos).normalize();
        const sunDir = earthPos.scale(-1).normalize();
        const separationDeg = Math.acos(clamp(moonDir.dot(sunDir), -1, 1)) * RAD2DEG;
        if (separationDeg < 0.55) event = "solar-eclipse";
        else if (separationDeg > 179.35) event = "lunar-eclipse";
      }

      this.callbacks.onTick({
        distanceM,
        distanceSunM: targetPos.length(),
        distanceEarthM: target === "earth" || !earthPos ? null : targetPos.distanceTo(earthPos),
        angularDiameterRad: angularDiameter(radiusM, distanceM),
        illumination,
        event,
        fps: this.fps,
      });
    }
  }

  // --------------------------------------------------------------------- input

  private attachInput(): void {
    // The container, not just the canvas: labels are buttons on top of the
    // canvas, and a wheel over the Sun's own label must still zoom.
    const el = this.container;
    el.style.touchAction = "none";
    el.addEventListener("pointerdown", this.onPointerDown);
    el.addEventListener("pointermove", this.onPointerMove);
    el.addEventListener("pointerup", this.onPointerUp);
    el.addEventListener("pointercancel", this.onPointerUp);
    el.addEventListener("wheel", this.onWheel, { passive: false });
    el.addEventListener("dblclick", this.onDoubleClick);
  }

  private onPointerDown = (event: PointerEvent): void => {
    // No capture yet: capturing here would retarget pointerup/click away from
    // a label button and break click-to-select. Capture starts with a drag.
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.pointers.size === 2) {
      this.pinchDistance = this.pointerSpread();
      for (const pointerId of this.pointers.keys()) this.capturePointer(pointerId);
    }
    this.dragging = this.pointers.size === 1;
    this.pointerStart = { x: event.clientX, y: event.clientY };
    this.pointerDragged = false;
    this.dragVelocity.x = 0;
    this.dragVelocity.y = 0;
    this.lastPointerMs = event.timeStamp;
  };

  private onPointerMove = (event: PointerEvent): void => {
    const previous = this.pointers.get(event.pointerId);
    if (!previous) return;
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.pointers.size === 2) {
      this.pointerDragged = true;
      const spread = this.pointerSpread();
      if (this.pinchDistance > 0 && spread > 0) {
        const [a, b] = [...this.pointers.values()];
        const rect = this.container.getBoundingClientRect();
        const ndcX = (((a.x + b.x) / 2 - rect.left) / rect.width) * 2 - 1;
        const ndcY = -(((a.y + b.y) / 2 - rect.top) / rect.height) * 2 + 1;
        this.zoomAt(this.pinchDistance / spread, ndcX, ndcY);
      }
      this.pinchDistance = spread;
      return;
    }
    const dx = event.clientX - previous.x;
    const dy = event.clientY - previous.y;
    if (Math.hypot(event.clientX - this.pointerStart.x, event.clientY - this.pointerStart.y) > 6) {
      if (!this.pointerDragged) this.capturePointer(event.pointerId);
      this.pointerDragged = true;
    }
    if (dx === 0 && dy === 0) return;
    this.cancelTween();
    this.yaw -= dx * 0.005;
    this.pitch = clamp(this.pitch + dy * 0.005, -1.55, 1.55);
    const elapsedMs = Math.max(event.timeStamp - this.lastPointerMs, 8);
    this.dragVelocity.x = (-dx * 0.005) / elapsedMs;
    this.dragVelocity.y = (dy * 0.005) / elapsedMs;
    this.lastPointerMs = event.timeStamp;
  };

  private onPointerUp = (event: PointerEvent): void => {
    const wasLastPointer = this.pointers.size === 1;
    this.pointers.delete(event.pointerId);
    if (this.pointers.size < 2) this.pinchDistance = 0;
    this.dragging = this.pointers.size > 0;
    // A click (not a drag): pick the body under the cursor, label or mesh.
    // Missing everything releases the camera lock, like clicking off a pin.
    const target = event.target as HTMLElement | null;
    if (wasLastPointer && !this.pointerDragged && !target?.closest(".navverse-label")) {
      const picked = this.pickBody(event.clientX, event.clientY);
      if (picked) {
        this.focusBody(picked);
      } else {
        this.clearFocus();
        this.callbacks.onClearFocus?.();
      }
    }
  };

  /** Body mesh under the pointer, if any. Lets label-less views stay clickable. */
  private pickBody(clientX: number, clientY: number): BodyId | null {
    const rect = this.container.getBoundingClientRect();
    const ndc = new Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -(((clientY - rect.top) / rect.height) * 2 - 1),
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const meshes = [...this.views.values()].map((view) => view.mesh);
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (hits.length === 0) return null;
    const object = hits[0].object;
    for (const view of this.views.values()) {
      if (view.mesh === object) return view.id;
    }
    return null;
  }

  private onWheel = (event: WheelEvent): void => {
    event.preventDefault();
    // Normalize line/page deltas, and treat trackpad pinch (ctrl+wheel) as a
    // stronger zoom, the way map apps do.
    const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1);
    const sensitivity = event.ctrlKey ? 0.0045 : 0.0016;
    const factor = Math.exp(clamp(pixels, -240, 240) * sensitivity);
    const rect = this.container.getBoundingClientRect();
    const ndcX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    this.zoomAt(factor, ndcX, ndcY);
  };

  private onDoubleClick = (event: MouseEvent): void => {
    const rect = this.container.getBoundingClientRect();
    const ndcX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    this.zoomAt(0.55, ndcX, ndcY);
  };

  private capturePointer(pointerId: number): void {
    try {
      this.container.setPointerCapture(pointerId);
    } catch {
      // Synthetic pointer events have no active pointer to capture.
    }
  }

  private pointerSpread(): number {
    const [a, b] = [...this.pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }

  // -------------------------------------------------------------------- resize

  private resize = (): void => {
    const width = this.container.clientWidth || 1;
    const height = this.container.clientHeight || 1;
    this.renderer.setSize(width, height, false);
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  };
}
