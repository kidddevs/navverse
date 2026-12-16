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
import { MoonElements } from "../../data/moons";
import { DEG2RAD, normalizeRadians } from "../math/angles";
import { Vec3d } from "../math/vec3d";
import { J2000_JD } from "../time/julian";
import { eclipticToEquatorial, raDecToUnit } from "../frames/equatorial";
import { applyProperMotion, starMotionVector } from "../frames/properMotion";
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

const AU_M = 149_597_870_700;
export const PARSEC_M = 3.0856775814913673e16;

/**
 * Heliocentric position of a comet from JPL SBDB osculating elements.
 *
 * Kepler's equation is solved by Newton iteration, then the orbital-plane
 * position is rotated by argument of perihelion, inclination and node. Comets
 * are perturbed and outgas non-gravitationally, so this is a visualization-
 * grade approximation, not a precision ephemeris.
 */
function cometPositionMeters(id: BodyId, jdTdb: number): Vec3d {
  const orbit = BODIES[id].cometOrbit;
  if (!orbit) return Vec3d.zero();
  const meanMotion = (2 * Math.PI) / orbit.periodDays;
  const meanAnomaly = normalizeRadians(meanMotion * (jdTdb - orbit.perihelionJd));
  const e = orbit.e;
  let eccentricAnomaly = meanAnomaly;
  for (let iteration = 0; iteration < 10; iteration++) {
    const delta =
      (eccentricAnomaly - e * Math.sin(eccentricAnomaly) - meanAnomaly) /
      (1 - e * Math.cos(eccentricAnomaly));
    eccentricAnomaly -= delta;
    if (Math.abs(delta) < 1e-12) break;
  }
  const xOrbital = orbit.aAu * (Math.cos(eccentricAnomaly) - e);
  const yOrbital = orbit.aAu * Math.sqrt(1 - e * e) * Math.sin(eccentricAnomaly);

  const w = orbit.periDeg * DEG2RAD;
  const i = orbit.iDeg * DEG2RAD;
  const node = orbit.nodeDeg * DEG2RAD;
  const cosW = Math.cos(w), sinW = Math.sin(w);
  const cosI = Math.cos(i), sinI = Math.sin(i);
  const cosN = Math.cos(node), sinN = Math.sin(node);
  const x =
    (cosW * cosN - sinW * sinN * cosI) * xOrbital +
    (-sinW * cosN - cosW * sinN * cosI) * yOrbital;
  const y =
    (cosW * sinN + sinW * cosN * cosI) * xOrbital +
    (-sinW * sinN + cosW * cosN * cosI) * yOrbital;
  const z = sinW * sinI * xOrbital + cosW * sinI * yOrbital;

  return eclipticToEquatorial(new Vec3d(x * AU_M, y * AU_M, z * AU_M));
}

/**
 * Position of a moon relative to its parent, from JPL mean elements.
 *
 * Elements are referred to the moon's reference plane (Laplace, equatorial or
 * ecliptic). That plane's pole is given in ICRF and the node is measured from
 * the node of the reference plane on the ICRF equator, so the frame is
 * reconstructed as X = ascending node, Z = pole, Y = Z x X.
 */
function moonElementsOffset(el: MoonElements, jdTdb: number): Vec3d {
  const meanMotion = (2 * Math.PI) / el.periodDays;
  const meanAnomaly = normalizeRadians(el.meanAnomalyDeg * DEG2RAD + meanMotion * (jdTdb - el.epochJd));
  const e = el.e;
  let eccentricAnomaly = meanAnomaly;
  for (let iteration = 0; iteration < 10; iteration++) {
    const delta =
      (eccentricAnomaly - e * Math.sin(eccentricAnomaly) - meanAnomaly) /
      (1 - e * Math.cos(eccentricAnomaly));
    eccentricAnomaly -= delta;
    if (Math.abs(delta) < 1e-12) break;
  }
  const xOrbital = el.aKm * (Math.cos(eccentricAnomaly) - e);
  const yOrbital = el.aKm * Math.sqrt(1 - e * e) * Math.sin(eccentricAnomaly);

  const w = el.periDeg * DEG2RAD;
  const i = el.iDeg * DEG2RAD;
  const node = el.nodeDeg * DEG2RAD;
  const cosW = Math.cos(w), sinW = Math.sin(w);
  const cosI = Math.cos(i), sinI = Math.sin(i);
  const cosN = Math.cos(node), sinN = Math.sin(node);
  const xInclined = xOrbital * cosW - yOrbital * sinW;
  const yRotated = xOrbital * sinW + yOrbital * cosW;
  const yInclined = yRotated * cosI;
  const zPlane = yRotated * sinI;
  const x = xInclined * cosN - yInclined * sinN;
  const y = xInclined * sinN + yInclined * cosN;

  const pole = raDecToUnit(el.poleRaDeg, el.poleDecDeg);
  const ascendingNode = Math.atan2(pole.x, -pole.y);
  const xAxis = new Vec3d(Math.cos(ascendingNode), Math.sin(ascendingNode), 0);
  const yAxis = pole.cross(xAxis);
  return xAxis.scale(x).add(yAxis.scale(y)).add(pole.scale(zPlane)).scale(1000);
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
  if (info.starPosition) {
    const { raDeg, decDeg, distancePc, pmRaMasYr, pmDecMasYr } = info.starPosition;
    let direction = raDecToUnit(raDeg, decDeg);
    if (pmRaMasYr || pmDecMasYr) {
      const years = (jdTdb - J2000_JD) / 365.25;
      direction = applyProperMotion(
        direction,
        starMotionVector(raDeg, decDeg, pmRaMasYr ?? 0, pmDecMasYr ?? 0),
        years,
      );
    }
    return direction.scale(distancePc * PARSEC_M);
  }
  if (info.cometOrbit) return cometPositionMeters(id, jdTdb);
  if (info.moonElements && info.parent) {
    return bodyPositionMeters(info.parent, jdTdb).add(moonElementsOffset(info.moonElements, jdTdb));
  }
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
