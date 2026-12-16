import { describe, expect, it } from "vitest";
import { dateToJd, jdToDate, jdUtcToTt, J2000_JD, TT_MINUS_UTC_SECONDS } from "../src/engine/time/julian";

describe("julian time", () => {
  it("maps the J2000 epoch correctly", () => {
    expect(dateToJd(new Date("2000-01-01T12:00:00Z"))).toBeCloseTo(J2000_JD, 9);
  });

  it("round-trips dates through Julian days", () => {
    const date = new Date("2026-12-16T08:30:15Z");
    const back = jdToDate(dateToJd(date));
    expect(Math.abs(back.getTime() - date.getTime())).toBeLessThan(1000);
  });

  it("bridges UTC to TT by 69.184 s", () => {
    const seconds = (jdUtcToTt(J2000_JD) - J2000_JD) * 86400;
    expect(seconds).toBeCloseTo(TT_MINUS_UTC_SECONDS, 3);
  });
});
