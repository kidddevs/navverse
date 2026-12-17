import { describe, expect, it } from "vitest";
import stars6 from "../src/data/stars6.json";
import { NAMED_STARS } from "../src/data/namedStars";
import { raDecToUnit } from "../src/engine/frames/equatorial";

/**
 * Regression guard: HYG's RA column is in hours. Treating it as degrees
 * collapses the entire sky into a narrow wedge.
 */
describe("sky coverage", () => {
  it("spreads the bright star catalog around the full sky", () => {
    const ra = stars6.stars.map((star) => star[0]);
    expect(Math.min(...ra)).toBeLessThan(1);
    expect(Math.max(...ra)).toBeGreaterThan(359);
    const meanY = stars6.stars.reduce((sum, star) => sum + raDecToUnit(star[0], star[1]).y, 0) / stars6.stars.length;
    expect(Math.abs(meanY)).toBeLessThan(0.05);
  });

  it("places Vega where it belongs", () => {
    const vega = NAMED_STARS.find((star) => star.name === "Vega");
    expect(vega).toBeDefined();
    expect(vega!.raDeg).toBeCloseTo(279.23, 1);
    expect(vega!.decDeg).toBeCloseTo(38.78, 1);
  });
});
