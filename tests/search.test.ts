import { describe, expect, it } from "vitest";
import { BODIES } from "../src/data/bodies";
import { bodyMatches, randomBodyId } from "../src/lib/search";

describe("body search", () => {
  it("matches names, case-insensitively", () => {
    expect(bodyMatches(BODIES.andromeda, "andro")).toBe(true);
    expect(bodyMatches(BODIES.andromeda, "ANDROMEDA")).toBe(true);
  });

  it("matches catalog and common-name aliases", () => {
    expect(bodyMatches(BODIES.andromeda, "M31")).toBe(true);
    expect(bodyMatches(BODIES.andromeda, "ngc 224")).toBe(true);
    expect(bodyMatches(BODIES.pleiades, "seven sisters")).toBe(true);
    expect(bodyMatches(BODIES.lmc, "LMC")).toBe(true);
  });

  it("picks a valid registered body at any randomness", () => {
    expect(BODIES[randomBodyId(() => 0)]).toBeDefined();
    expect(BODIES[randomBodyId(() => 0.5)]).toBeDefined();
    expect(BODIES[randomBodyId(() => 0.999999)]).toBeDefined();
    expect(randomBodyId(() => 0)).not.toBe(randomBodyId(() => 0.999999));
  });

  it("returns everything for an empty query and nothing for a miss", () => {
    expect(bodyMatches(BODIES.andromeda, "  ")).toBe(true);
    expect(bodyMatches(BODIES.andromeda, "zzz-not-a-body")).toBe(false);
  });
});
