/**
 * Solar-system positions built on the JPL Horizons tables.
 *
 * Planets and Pluto are heliocentric; the Moon is geocentric. Major moons of
 * other planets are placed on circular Keplerian orbits around their parent in
 * the ecliptic plane - a documented approximation, not a measured ephemeris.
 */
import mercuryRaw from "../../data/ephemeris/mercury.json";
import venusRaw from "../../data/ephemeris/venus.json";
import earthRaw from "../../data/ephemeris/earth.json";
import marsRaw from "../../data/ephemeris/mars.json";
import jupiterRaw from "../../data/ephemeris/jupiter.json";
import saturnRaw from "../../data/ephemeris/saturn.json";
import uranusRaw from "../../data/ephemeris/uranus.json";
import neptuneRaw from "../../data/ephemeris/neptune.json";
import plutoRaw from "../../data/ephemeris/pluto.json";
import moonRaw from "../../data/ephemeris/moon.json";
import { BODIES, BodyId } from "../../data/bodies";
import { DEG2RAD } from "../math/angles";
import { Vec3d } from "../math/vec3d";
import { J2000_JD } from "../time/julian";
import { eclipticToEquatorial } from "../frames/equatorial";
import { EphemerisTable } from "./table";

const HELIOCENTRIC: Partial<Record<BodyId, EphemerisTable>> = {
  mercury: new EphemerisTable(mercuryRaw),
  venus: new EphemerisTable(venusRaw),
  earth: new EphemerisTable(earthRaw),
  mars: new EphemerisTable(marsRaw),
  jupiter: new EphemerisTable(jupiterRaw),
  saturn: new EphemerisTable(saturnRaw),
  uranus: new EphemerisTable(uranusRaw),
  neptune: new EphemerisTable(neptuneRaw),
  pluto: new EphemerisTable(plutoRaw),
};

const MOON_GEOCENTRIC = new EphemerisTable(moonRaw);

const EARTH_TABLE = HELIOCENTRIC.earth as EphemerisTable;

/** Usable time window covered by the fetched JPL tables (TDB Julian days). */
export const EPHEMERIS_START_JD = EARTH_TABLE.startJd + 1;
export const EPHEMERIS_END_JD = EARTH_TABLE.endJd - 1;

export function isWithinEphemerisRange(jdTdb: number): boolean {
  return jdTdb >= EPHEMERIS_START_JD && jdTdb <= EPHEMERIS_END_JD;
}

/** Point on a moon's approximate circular orbit, in meters. */
function keplerianMoonOffset(id: BodyId, jdTdb: number): Vec3d {
  const orbit = BODIES[id].moonOrbit;
  if (!orbit) return Vec3d.zero();
  const angle = (2 * Math.PI * (jdTdb - J2000_JD)) / orbit.periodDays + orbit.phaseDeg * DEG2RAD;
  const radiusM = orbit.semiMajorAxisKm * 1000;
  // Keplerian circles are defined in the ecliptic plane, then mapped into the
  // equatorial world frame used by the renderer.
  return eclipticToEquatorial(new Vec3d(Math.cos(angle) * radiusM, Math.sin(angle) * radiusM, 0));
}

/** Position of a body in the ICRS-aligned equatorial frame, in meters. */
export function bodyPositionMeters(id: BodyId, jdTdb: number): Vec3d {
  if (id === "sun") return Vec3d.zero();
  if (id === "moon") {
    return bodyPositionMeters("earth", jdTdb).add(MOON_GEOCENTRIC.positionMeters(jdTdb));
  }
  const heliocentric = HELIOCENTRIC[id];
  if (heliocentric) return heliocentric.positionMeters(jdTdb);
  const info = BODIES[id];
  if (info.moonOrbit) {
    const parent = bodyPositionMeters(info.moonOrbit.parent, jdTdb);
    return parent.add(keplerianMoonOffset(id, jdTdb));
  }
  throw new Error(`No position source for body: ${id}`);
}

/** Distance from a body to the Sun, in meters. */
export function distanceToSunMeters(id: BodyId, jdTdb: number): number {
  return bodyPositionMeters(id, jdTdb).length();
}
