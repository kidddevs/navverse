import { describe, expect, it } from "vitest";
import {
  MAS_TO_RAD,
  applyParallax,
  applyProperMotion,
  starMotionVector,
} from "../src/engine/frames/properMotion";
import { raDecToUnit } from "../src/engine/frames/equatorial";
import { Vec3d } from "../src/engine/math/vec3d";

const separation = (a: Vec3d, b: Vec3d) => Math.acos(Math.min(1, Math.max(-1, a.dot(b))));

describe("proper motion and parallax", () => {
  it("moves a star by pm * years", () => {
    const dir = raDecToUnit(45, 30);
    const motion = starMotionVector(45, 30, 1000, 0);
    const moved = applyProperMotion(dir, motion, 10);
    expect(separation(dir, moved)).toBeCloseTo(10_000 * MAS_TO_RAD, 7);
  });

  it("reproduces Barnard's Star motion over 50 years", () => {
    // pmRA = -798.71 mas/yr, pmDec = +10337.77 mas/yr.
    const dir = raDecToUnit(269.454, 4.693);
    const motion = starMotionVector(269.454, 4.693, -798.71, 10337.77);
    const moved = applyProperMotion(dir, motion, 50);
    const arcsec = separation(dir, moved) / 4.84813681109536e-6;
    expect(arcsec).toBeGreaterThan(490);
    expect(arcsec).toBeLessThan(540);
  });

  it("gives no parallax along the line of sight", () => {
    const dir = raDecToUnit(0, 0);
    const shifted = applyParallax(dir, new Vec3d(1, 0, 0), 1);
    expect(separation(dir, shifted)).toBeLessThan(1e-12);
  });

  it("shifts by one arcsecond for a 1 pc star seen 1 AU off-axis", () => {
    const dir = raDecToUnit(0, 0);
    const shifted = applyParallax(dir, new Vec3d(0, 1, 0), 1);
    expect(separation(dir, shifted)).toBeCloseTo(4.84813681109536e-6, 10);
  });

  it("scales parallax with distance", () => {
    const dir = raDecToUnit(120, -20);
    const near = applyParallax(dir, new Vec3d(0, 1, 0), 1);
    const far = applyParallax(dir, new Vec3d(0, 1, 0), 0.1);
    expect(separation(dir, near)).toBeCloseTo(10 * separation(dir, far), 8);
  });
});
