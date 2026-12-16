import { DEG2RAD } from "../math/angles";
import { Vec3d } from "../math/vec3d";

/** Milliarcseconds to radians. */
export const MAS_TO_RAD = 4.84813681109536e-9;
/** Arcseconds to radians. */
export const ARCSEC_TO_RAD = 4.84813681109536e-6;

/** Tangential velocity of a star on the unit sphere, radians per year. */
export function starMotionVector(
  raDeg: number,
  decDeg: number,
  pmRaMasYr: number,
  pmDecMasYr: number,
): Vec3d {
  const ra = raDeg * DEG2RAD;
  const dec = decDeg * DEG2RAD;
  const east = new Vec3d(-Math.sin(ra), Math.cos(ra), 0);
  const north = new Vec3d(
    -Math.sin(dec) * Math.cos(ra),
    -Math.sin(dec) * Math.sin(ra),
    Math.cos(dec),
  );
  return east
    .scale(pmRaMasYr * MAS_TO_RAD)
    .add(north.scale(pmDecMasYr * MAS_TO_RAD));
}

/** Direction after proper motion, given years since the catalog epoch. */
export function applyProperMotion(unit: Vec3d, motion: Vec3d, years: number): Vec3d {
  return unit.add(motion.scale(years)).normalize();
}

/**
 * Direction after annual parallax. observerAu is the observer's position in
 * AU (equatorial frame); parallaxArcsec is 1/distance in parsecs.
 */
export function applyParallax(unit: Vec3d, observerAu: Vec3d, parallaxArcsec: number): Vec3d {
  const radial = unit.scale(observerAu.dot(unit));
  const tangential = observerAu.sub(radial);
  return unit.add(tangential.scale(parallaxArcsec * ARCSEC_TO_RAD)).normalize();
}
