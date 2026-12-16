import { describe, expect, it } from "vitest";
import {
  eclipticToEquatorial,
  equatorialToEcliptic,
  greenwichMeanSiderealTimeDeg,
  precessionMatrixJ2000ToDate,
  precessToJ2000,
  raDecToUnit,
  unitToRaDec,
} from "../src/engine/frames/equatorial";
import { applyMat3, transposeMat3 } from "../src/engine/math/mat3";
import { Vec3d } from "../src/engine/math/vec3d";
import { dateToJd } from "../src/engine/time/julian";

describe("equatorial coordinates", () => {
  it("maps cardinal sky directions", () => {
    expect(raDecToUnit(0, 0).sub(new Vec3d(1, 0, 0)).length()).toBeLessThan(1e-12);
    expect(raDecToUnit(90, 0).sub(new Vec3d(0, 1, 0)).length()).toBeLessThan(1e-12);
    expect(raDecToUnit(0, 90).sub(new Vec3d(0, 0, 1)).length()).toBeLessThan(1e-12);
  });

  it("round-trips RA/Dec", () => {
    const { raDeg, decDeg } = unitToRaDec(raDecToUnit(123.456, -54.321));
    expect(raDeg).toBeCloseTo(123.456, 9);
    expect(decDeg).toBeCloseTo(-54.321, 9);
  });

  it("places the ecliptic pole at RA 18h, Dec 66.56", () => {
    const pole = equatorialToEcliptic(eclipticToEquatorial(new Vec3d(0, 0, 1)));
    expect(pole.sub(new Vec3d(0, 0, 1)).length()).toBeLessThan(1e-12);
    const eqPole = eclipticToEquatorial(new Vec3d(0, 0, 1));
    const { raDeg, decDeg } = unitToRaDec(eqPole);
    expect(raDeg).toBeCloseTo(270, 6);
    expect(decDeg).toBeCloseTo(90 - 23.4392911, 6);
  });

  it("matches Meeus example 21.b for precession", () => {
    // theta Persei: J2000 -> 2028 Nov 13.19 TD
    const jd = dateToJd(new Date("2028-11-13T04:33:36Z"));
    const date = applyMat3(precessionMatrixJ2000ToDate(jd), raDecToUnit(41.054063, 49.22775));
    const { raDeg, decDeg } = unitToRaDec(date);
    expect(raDeg).toBeCloseTo(41.547214, 3);
    expect(decDeg).toBeCloseTo(49.348483, 3);
  });

  it("round-trips precession", () => {
    const jd = dateToJd(new Date("2049-06-01T00:00:00Z"));
    const v = raDecToUnit(210.123, -33.456);
    const back = precessToJ2000(applyMat3(precessionMatrixJ2000ToDate(jd), v), jd);
    expect(back.sub(v).length()).toBeLessThan(1e-12);
  });

  it("computes GMST at J2000.0", () => {
    expect(greenwichMeanSiderealTimeDeg(2451545.0)).toBeCloseTo(280.46061837, 6);
  });

  it("keeps rotation matrices orthonormal", () => {
    const jd = dateToJd(new Date("2030-01-01T00:00:00Z"));
    const m = precessionMatrixJ2000ToDate(jd);
    const mmt = transposeMat3(m);
    const v = new Vec3d(0.3, -0.5, 0.81).normalize();
    const round = applyMat3(mmt, applyMat3(m, v));
    expect(round.sub(v).length()).toBeLessThan(1e-12);
  });
});
