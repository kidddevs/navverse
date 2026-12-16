/**
 * Reference frames.
 *
 * World frame: ICRS-aligned equatorial J2000 (X to the vernal equinox,
 * Z to the celestial north pole). For Phase 0 we treat J2000 mean equator
 * as ICRS; the difference is ~25 mas, far below our current error budget.
 *
 * Angles are radians in math APIs; RA/Dec/GMST helpers are documented in
 * degrees because that is how astronomers quote them.
 */
import { ARCSEC2RAD, DEG2RAD, RAD2DEG, normalizeDegrees } from "../math/angles";
import { Mat3, applyMat3, multiplyMat3, rotationX, rotationY, rotationZ, transposeMat3 } from "../math/mat3";
import { Vec3d } from "../math/vec3d";
import { centuriesSinceJ2000 } from "../time/julian";

/** Mean obliquity of the ecliptic at J2000.0 (IAU 2006), degrees. */
export const OBLIQUITY_J2000_DEG = 23.4392911;
const OBLIQUITY_J2000_RAD = OBLIQUITY_J2000_DEG * DEG2RAD;

export function raDecToUnit(raDeg: number, decDeg: number): Vec3d {
  const ra = raDeg * DEG2RAD;
  const dec = decDeg * DEG2RAD;
  const cosDec = Math.cos(dec);
  return new Vec3d(cosDec * Math.cos(ra), cosDec * Math.sin(ra), Math.sin(dec));
}

export function unitToRaDec(v: Vec3d): { raDeg: number; decDeg: number } {
  const n = v.normalize();
  return {
    raDeg: normalizeDegrees(Math.atan2(n.y, n.x) * RAD2DEG),
    decDeg: Math.asin(Math.max(-1, Math.min(1, n.z))) * RAD2DEG,
  };
}

/** Rotate an ecliptic J2000 vector into the equatorial J2000 world frame. */
export function eclipticToEquatorial(v: Vec3d): Vec3d {
  return applyMat3(rotationX(OBLIQUITY_J2000_RAD), v);
}

export function equatorialToEcliptic(v: Vec3d): Vec3d {
  return applyMat3(rotationX(-OBLIQUITY_J2000_RAD), v);
}

/**
 * Precession matrix from J2000 to the mean equator/equinox of date
 * (IAU 1976/1980 formulation, Meeus ch. 21). Accurate to ~0.01" over a
 * century, plenty for the lunar ephemeris bridge.
 */
export function precessionMatrixJ2000ToDate(jdTt: number): Mat3 {
  const T = centuriesSinceJ2000(jdTt);
  const zeta = (2306.2181 * T + 0.30188 * T * T + 0.017998 * T ** 3) * ARCSEC2RAD;
  const z = (2306.2181 * T + 1.09468 * T * T + 0.018203 * T ** 3) * ARCSEC2RAD;
  const theta = (2004.3109 * T - 0.42665 * T * T - 0.041833 * T ** 3) * ARCSEC2RAD;
  return multiplyMat3(rotationZ(z), multiplyMat3(rotationY(-theta), rotationZ(zeta)));
}

/** Rotate equatorial coordinates of date back to J2000. */
export function precessToJ2000(v: Vec3d, jdTt: number): Vec3d {
  return applyMat3(transposeMat3(precessionMatrixJ2000ToDate(jdTt)), v);
}

/**
 * Greenwich Mean Sidereal Time in degrees (Meeus 12.4) for a UT Julian day.
 * At J2000.0 (2000-01-01 12:00 UT) this is 280.46061837 degrees.
 */
export function greenwichMeanSiderealTimeDeg(jdUt: number): number {
  const T = centuriesSinceJ2000(jdUt);
  const deg =
    280.46061837 +
    360.98564736629 * (jdUt - 2451545.0) +
    0.000387933 * T * T -
    (T * T * T) / 38710000;
  return normalizeDegrees(deg);
}
