import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Float32BufferAttribute,
  LineBasicMaterial,
  LineLoop,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  RingGeometry,
  Scene,
  ShaderMaterial,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from "three";

import earthTextureUrl from "../../assets/textures/earth_day.jpg";
import moonTextureUrl from "../../assets/textures/moon.jpg";
import { BODIES, BodyId, BodyInfo } from "../../data/bodies";
import {
  EPHEMERIS_END_JD,
  EPHEMERIS_START_JD,
  bodyPositionMeters,
} from "../ephemeris/solarSystem";
import { eclipticToEquatorial, greenwichMeanSiderealTimeDeg } from "../frames/equatorial";
import { DEG2RAD, clamp } from "../math/angles";
import { Vec3d } from "../math/vec3d";
import { jdNow, jdUtcToTt } from "../time/julian";
import { createBodyGeometry } from "./bodyGeometry";
import { createStarLayer } from "./starLayer";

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
const MAX_DISTANCE_M = 1e13;
const TWEEN_MS = 1200;
const AU_M = 149_597_870_700;

export type ScaleMode = "map" | "true";

export interface TickInfo {
  /** Distance from the camera to the focused body's center, meters. */
  distanceM: number;
  /** Distance from the focused body to the Sun, meters. */
  distanceSunM: number;
  fps: number;
}

export interface NavverseCallbacks {
  onTime?: (jd: number) => void;
  onFocus?: (id: BodyId) => void;
  onTick?: (info: TickInfo) => void;
}

interface BodyView {
  id: BodyId;
  mesh: Mesh;
  label: HTMLButtonElement;
  orbitRing?: LineLoop;
  glow?: Sprite;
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

  private jd = 0;
  private playing = true;
  private daysPerSecond = 1;
  private focus: BodyId = "sun";
  private scaleMode: ScaleMode = "map";
  private yaw = 0.9;
  private pitch = 0.45;
  private distanceM = 2.5 * AU_M;
  private eye = new Vec3d();
  private focusPos = new Vec3d();
  private tween: Tween | null = null;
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

  constructor(container: HTMLElement, callbacks: NavverseCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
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

    this.camera = new PerspectiveCamera(this.isCoarsePointer ? 62 : 50, 1, 1e-4, 2e7);
    this.camera.up.set(0, 0, 1);

    this.scene.add(new AmbientLight(0x8899bb, 0.35));
    this.sunLight = new PointLight(0xfff2d8, 2.4, 0, 0);
    this.scene.add(this.sunLight);

    const starLayer = createStarLayer(this.renderer.getPixelRatio());
    const qualityStars = this.isCoarsePointer ? Math.floor(starLayer.maxCount * 0.6) : starLayer.maxCount;
    starLayer.points.geometry.setDrawRange(0, qualityStars);
    this.scene.add(starLayer.points);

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
    const el = this.renderer.domElement;
    el.removeEventListener("pointerdown", this.onPointerDown);
    el.removeEventListener("pointermove", this.onPointerMove);
    el.removeEventListener("pointerup", this.onPointerUp);
    el.removeEventListener("pointercancel", this.onPointerUp);
    el.removeEventListener("wheel", this.onWheel);
    for (const view of this.views.values()) {
      const material = view.mesh.material as Material & { map?: { dispose(): void } | null };
      material.map?.dispose();
      material.dispose();
      view.orbitRing?.geometry.dispose();
      (view.orbitRing?.material as Material | undefined)?.dispose();
      view.glow?.material.map?.dispose();
      view.glow?.material.dispose();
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
    el.remove();
    this.labelContainer.remove();
  }

  // ----------------------------------------------------------------- construction

  private buildBodies(): void {
    for (const id of Object.keys(BODIES) as BodyId[]) {
      const info = BODIES[id];
      const material =
        id === "sun"
          ? new MeshBasicMaterial({ color: info.color })
          : new MeshStandardMaterial({ color: info.color, roughness: 1, metalness: 0 });
      const mesh = new Mesh(this.unitGeometry, material);
      mesh.frustumCulled = false;
      this.scene.add(mesh);

      const orbitRing = info.moonOrbit ? this.createMoonOrbit(info) : undefined;
      const glow = id === "sun" ? this.createSunGlow() : undefined;

      const label = document.createElement("button");
      label.type = "button";
      label.className = "navverse-label";
      label.textContent = info.name;
      label.dataset.body = id;
      label.addEventListener("click", () => this.focusBody(id));
      this.labelContainer.appendChild(label);

      this.views.set(id, { id, mesh, label, orbitRing, glow });

      if (id === "saturn" || id === "uranus") this.addPlanetRing(mesh, id);
      if (info.texture) this.loadTexture(mesh, info);
    }
  }

  private loadTexture(mesh: Mesh, info: BodyInfo): void {
    const url = info.texture === "earth" ? earthTextureUrl : moonTextureUrl;
    const material = mesh.material as MeshStandardMaterial;
    new TextureLoader().load(url, (texture) => {
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = 4;
      material.map = texture;
      material.color.set(0xffffff);
      material.needsUpdate = true;
    });
  }

  private createMoonOrbit(info: BodyInfo): LineLoop {
    const radiusUnits = (info.moonOrbit!.semiMajorAxisKm * 1000) / METERS_PER_UNIT;
    const segments = 128;
    const points: number[] = [];
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      const equatorial = eclipticToEquatorial(new Vec3d(Math.cos(angle) * radiusUnits, Math.sin(angle) * radiusUnits, 0));
      points.push(equatorial.x, equatorial.y, equatorial.z);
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
    const outer = id === "saturn" ? 2.35 : 2.02;
    const geometry = new RingGeometry(inner, outer, 160, 1);
    const material = new ShaderMaterial({
      uniforms: { uInner: { value: inner }, uOuter: { value: outer } },
      vertexShader: `
        varying vec3 vLocal;
        void main() {
          vLocal = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uInner;
        uniform float uOuter;
        varying vec3 vLocal;
        void main() {
          float r = length(vLocal.xy);
          float span = smoothstep(uInner, uInner + 0.08, r) * (1.0 - smoothstep(uOuter - 0.12, uOuter, r));
          float bands = 0.55 + 0.45 * sin(r * 42.0) * sin(r * 11.0 + 1.3);
          vec3 color = mix(vec3(0.58, 0.52, 0.40), vec3(0.90, 0.84, 0.68), bands);
          float alpha = span * (0.22 + 0.5 * bands);
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      side: DoubleSide,
      depthWrite: false,
    });
    const ring = new Mesh(geometry, material);
    // Visual approximation: rings lie near the planet's equatorial plane.
    ring.rotation.x = (id === "saturn" ? 26.7 : 97.8) * DEG2RAD;
    parent.add(ring);
  }

  private createSunGlow(): Sprite {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, "rgba(255,240,200,1)");
    gradient.addColorStop(0.22, "rgba(255,220,150,0.55)");
    gradient.addColorStop(0.55, "rgba(255,180,90,0.12)");
    gradient.addColorStop(1, "rgba(255,160,60,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
    const texture = new CanvasTexture(canvas);
    const material = new SpriteMaterial({
      map: texture,
      blending: AdditiveBlending,
      depthWrite: false,
      transparent: true,
    });
    const sprite = new Sprite(material);
    this.scene.add(sprite);
    return sprite;
  }

  // -------------------------------------------------------------------- camera

  private offsetDirection(): Vec3d {
    const cosPitch = Math.cos(this.pitch);
    return new Vec3d(cosPitch * Math.cos(this.yaw), cosPitch * Math.sin(this.yaw), Math.sin(this.pitch));
  }

  private minDistanceM(id: BodyId): number {
    return Math.max(BODIES[id].radiusKm * 1000 * 1.05, 5e4);
  }

  private defaultDistanceM(id: BodyId): number {
    const info = BODIES[id];
    const radiusM = info.radiusKm * 1000;
    const factor = info.kind === "star" ? 22 : info.kind === "moon" ? 9 : 6;
    return Math.max(radiusM * factor, this.minDistanceM(id));
  }

  private setDistance(distanceM: number): void {
    this.cancelTween();
    this.distanceM = clamp(distanceM, this.minDistanceM(this.focus), MAX_DISTANCE_M);
  }

  private cancelTween(): void {
    if (!this.tween) return;
    const target = this.tween.target;
    const targetPos = bodyPositionMeters(target, jdUtcToTt(this.jd));
    const offset = this.eye.sub(targetPos);
    this.distanceM = clamp(offset.length(), this.minDistanceM(target), MAX_DISTANCE_M);
    const dir = offset.normalize();
    this.yaw = Math.atan2(dir.y, dir.x);
    this.pitch = Math.asin(clamp(dir.z, -1, 1));
    this.focus = target;
    this.tween = null;
  }

  private updateCamera(nowMs: number): void {
    const jdTdb = jdUtcToTt(this.jd);
    if (this.tween) {
      const tween = this.tween;
      const raw = clamp((nowMs - tween.startedMs) / TWEEN_MS, 0, 1);
      const eased = raw < 0.5 ? 4 * raw ** 3 : 1 - (-2 * raw + 2) ** 3 / 2;
      const distance = Math.exp(
        Math.log(tween.fromDistanceM) + (Math.log(tween.toDistanceM) - Math.log(tween.fromDistanceM)) * eased,
      );
      this.focusPos = bodyPositionMeters(tween.target, jdTdb);
      this.eye = this.focusPos.add(tween.dir.scale(distance));
      this.distanceM = distance;
      if (raw >= 1) {
        this.focus = tween.target;
        this.yaw = Math.atan2(tween.dir.y, tween.dir.x);
        this.pitch = Math.asin(clamp(tween.dir.z, -1, 1));
        this.tween = null;
      }
    } else {
      this.focusPos = bodyPositionMeters(this.focus, jdTdb);
      this.eye = this.focusPos.add(this.offsetDirection().scale(this.distanceM));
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
        this.scaleMode === "map"
          ? Math.max(1, (distanceUnits * MIN_ANGULAR_RADIUS_RAD) / radiusUnits)
          : 1;
      view.mesh.scale.setScalar(radiusUnits * factor);

      if (view.glow) {
        view.glow.position.copy(view.mesh.position);
        const glowScale = view.mesh.scale.x * 7;
        view.glow.scale.set(glowScale, glowScale, 1);
      }
    }

    const earth = this.views.get("earth");
    if (earth) earth.mesh.rotation.z = greenwichMeanSiderealTimeDeg(this.jd) * DEG2RAD;
    const moon = this.views.get("moon");
    const moonWorld = this.worldPositions.get("moon");
    const earthWorld = this.worldPositions.get("earth");
    if (moon && moonWorld && earthWorld) {
      const toEarth = earthWorld.sub(moonWorld);
      moon.mesh.rotation.z = Math.atan2(toEarth.y, toEarth.x);
    }

    for (const view of this.views.values()) {
      if (!view.orbitRing) continue;
      const parentId = BODIES[view.id].moonOrbit!.parent;
      const parentMesh = this.views.get(parentId)?.mesh;
      if (!parentMesh) continue;
      view.orbitRing.position.copy(parentMesh.position);
      const orbitRadiusUnits = (BODIES[view.id].moonOrbit!.semiMajorAxisKm * 1000) / METERS_PER_UNIT;
      view.orbitRing.visible = parentMesh.position.length() < orbitRadiusUnits * 120;
    }
    if (this.sunLight) {
      const sun = this.views.get("sun");
      if (sun) this.sunLight.position.copy(sun.mesh.position);
    }
  }

  // -------------------------------------------------------------------- labels

  private updateLabels(): void {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    const projected = new Vector3();
    for (const view of this.views.values()) {
      projected.copy(view.mesh.position).project(this.camera);
      const inFrustum =
        projected.z > -1 &&
        projected.z < 1 &&
        Math.abs(projected.x) < 1.05 &&
        Math.abs(projected.y) < 1.05;
      const visible = inFrustum && this.isLabelVisible(view.id);
      view.label.classList.toggle("is-hidden", !visible);
      if (visible) {
        const x = (projected.x * 0.5 + 0.5) * width;
        const y = (-projected.y * 0.5 + 0.5) * height;
        view.label.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      }
    }
  }

  private isLabelVisible(id: BodyId): boolean {
    const info = BODIES[id];
    if (info.kind !== "moon") return true;
    const parentId = info.parent ?? info.moonOrbit?.parent;
    if (!parentId) return true;
    const parent = this.worldPositions.get(parentId);
    if (!parent) return false;
    const orbitRadiusM = info.moonOrbit ? info.moonOrbit.semiMajorAxisKm * 1000 : 3.844e8;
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
      this.callbacks.onTick({
        distanceM: this.eye.distanceTo(targetPos),
        distanceSunM: targetPos.length(),
        fps: this.fps,
      });
    }
  }

  // --------------------------------------------------------------------- input

  private attachInput(): void {
    const el = this.renderer.domElement;
    el.style.touchAction = "none";
    el.addEventListener("pointerdown", this.onPointerDown);
    el.addEventListener("pointermove", this.onPointerMove);
    el.addEventListener("pointerup", this.onPointerUp);
    el.addEventListener("pointercancel", this.onPointerUp);
    el.addEventListener("wheel", this.onWheel, { passive: false });
  }

  private onPointerDown = (event: PointerEvent): void => {
    this.renderer.domElement.setPointerCapture(event.pointerId);
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.pointers.size === 2) this.pinchDistance = this.pointerSpread();
  };

  private onPointerMove = (event: PointerEvent): void => {
    const previous = this.pointers.get(event.pointerId);
    if (!previous) return;
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.pointers.size === 2) {
      const spread = this.pointerSpread();
      if (this.pinchDistance > 0 && spread > 0) {
        this.cancelTween();
        this.distanceM = clamp(
          this.distanceM * (this.pinchDistance / spread),
          this.minDistanceM(this.focus),
          MAX_DISTANCE_M,
        );
      }
      this.pinchDistance = spread;
      return;
    }
    const dx = event.clientX - previous.x;
    const dy = event.clientY - previous.y;
    if (dx === 0 && dy === 0) return;
    this.cancelTween();
    this.yaw -= dx * 0.005;
    this.pitch = clamp(this.pitch + dy * 0.005, -1.55, 1.55);
  };

  private onPointerUp = (event: PointerEvent): void => {
    this.pointers.delete(event.pointerId);
    if (this.pointers.size < 2) this.pinchDistance = 0;
  };

  private onWheel = (event: WheelEvent): void => {
    event.preventDefault();
    this.setDistance(this.distanceM * Math.exp(event.deltaY * 0.0012));
  };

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
