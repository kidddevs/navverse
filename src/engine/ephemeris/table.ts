/**
 * Runtime ephemeris tables.
 *
 * Each table is a series of positions (km, ICRF/equatorial) sampled by
 * NASA/JPL Horizons at a fixed step. We interpolate with Catmull-Rom, which is
 * fourth-order accurate: at our step sizes the interpolation error is well
 * below the sampling error of the source data.
 *
 * The first and last samples are guard points for the interpolator, so the
 * usable range is one step inside the table.
 */
import { Vec3d } from "../math/vec3d";
import { clamp } from "../math/angles";

export interface RawEphemerisTable {
  body: string;
  center: string;
  frame: string;
  units: string;
  source: string;
  startJd: number;
  stepDays: number;
  count: number;
  /** Flat [x, y, z, ...] positions in km. */
  xyz: number[];
}

export class EphemerisTable {
  readonly body: string;
  readonly center: string;
  readonly frame: string;
  readonly source: string;
  readonly startJd: number;
  readonly stepDays: number;
  readonly count: number;
  readonly endJd: number;
  private readonly xyz: Float64Array;

  constructor(raw: RawEphemerisTable) {
    this.body = raw.body;
    this.center = raw.center;
    this.frame = raw.frame;
    this.source = raw.source;
    this.startJd = raw.startJd;
    this.stepDays = raw.stepDays;
    this.count = raw.count;
    this.endJd = raw.startJd + raw.stepDays * (raw.count - 1);
    this.xyz = Float64Array.from(raw.xyz);
    if (this.xyz.length !== raw.count * 3) {
      throw new Error(`Ephemeris ${raw.body}: expected ${raw.count * 3} components, got ${this.xyz.length}`);
    }
  }

  /** Interpolated position in km for a TDB Julian day. */
  positionKm(jdTdb: number): Vec3d {
    const n = this.count;
    // Guard samples: stay within [1, n - 3] so p0..p3 always exist.
    const f = clamp((jdTdb - this.startJd) / this.stepDays, 1, n - 3 + 0.999999);
    const i = Math.floor(f);
    const t = f - i;
    const i0 = (i - 1) * 3;
    const i1 = i * 3;
    const i2 = (i + 1) * 3;
    const i3 = (i + 2) * 3;
    const p0x = this.xyz[i0], p0y = this.xyz[i0 + 1], p0z = this.xyz[i0 + 2];
    const p1x = this.xyz[i1], p1y = this.xyz[i1 + 1], p1z = this.xyz[i1 + 2];
    const p2x = this.xyz[i2], p2y = this.xyz[i2 + 1], p2z = this.xyz[i2 + 2];
    const p3x = this.xyz[i3], p3y = this.xyz[i3 + 1], p3z = this.xyz[i3 + 2];
    const t2 = t * t;
    const t3 = t2 * t;
    return new Vec3d(
      0.5 * (2 * p1x + (-p0x + p2x) * t + (2 * p0x - 5 * p1x + 4 * p2x - p3x) * t2 + (-p0x + 3 * p1x - 3 * p2x + p3x) * t3),
      0.5 * (2 * p1y + (-p0y + p2y) * t + (2 * p0y - 5 * p1y + 4 * p2y - p3y) * t2 + (-p0y + 3 * p1y - 3 * p2y + p3y) * t3),
      0.5 * (2 * p1z + (-p0z + p2z) * t + (2 * p0z - 5 * p1z + 4 * p2z - p3z) * t2 + (-p0z + 3 * p1z - 3 * p2z + p3z) * t3),
    );
  }

  /** Interpolated position in meters. */
  positionMeters(jdTdb: number): Vec3d {
    return this.positionKm(jdTdb).scale(1000);
  }
}
