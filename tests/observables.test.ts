import { describe, expect, it } from "vitest";
import { angularDiameter } from "../src/engine/math/angles";
import { formatAngularDiameter, formatDistance, formatLightTime } from "../src/lib/format";

const AU_M = 149_597_870_700;
const SUN_RADIUS_M = 695_700_000;

describe("observables", () => {
  it("gives the Sun's real ~0.53 degree apparent diameter from Earth", () => {
    const degrees = (angularDiameter(SUN_RADIUS_M, AU_M) * 180) / Math.PI;
    expect(degrees).toBeGreaterThan(0.52);
    expect(degrees).toBeLessThan(0.55);
  });

  it("formats angular sizes in arcseconds, arcminutes and degrees", () => {
    expect(formatAngularDiameter((0.5 / 3600) * (Math.PI / 180))).toMatch(/″$/);
    expect(formatAngularDiameter((30 / 60) * (Math.PI / 180))).toMatch(/′$/);
    expect(formatAngularDiameter((5 * Math.PI) / 180)).toMatch(/°$/);
  });

  it("formats distances and light time sensibly", () => {
    expect(formatDistance(384_400_000)).toBe("384,400 km");
    expect(formatDistance(AU_M)).toBe("1.00 AU");
    expect(formatLightTime(AU_M)).toBe("8.3 min");
    expect(formatLightTime(100 * 9.4607304725808e15)).toMatch(/years$/);
  });
});
