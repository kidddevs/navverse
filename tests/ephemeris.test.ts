import { describe, expect, it } from "vitest";
import { BODIES, BODY_GROUPS, BodyId } from "../src/data/bodies";
import {
  EPHEMERIS_END_JD,
  EPHEMERIS_START_JD,
  bodyPositionMeters,
  distanceToSunMeters,
  isWithinEphemerisRange,
} from "../src/engine/ephemeris/solarSystem";
import { EphemerisTable } from "../src/engine/ephemeris/table";
import { Vec3d } from "../src/engine/math/vec3d";
import { J2000_JD, jdUtcToTt } from "../src/engine/time/julian";
import earthRaw from "../src/data/ephemeris/earth.json";
import { NAMED_STARS } from "../src/data/namedStars";

const AU_M = 149_597_870_700;
const SAMPLE_JD = jdUtcToTt(J2000_JD + 9500); // ~2026

describe("ephemeris tables", () => {
  const earth = new EphemerisTable(earthRaw);
  it("passes exactly through its stored samples", () => {
    for (const k of [1, 100, Math.floor(earth.count / 2), earth.count - 3]) {
      const jd = earth.startJd + earth.stepDays * k;
      const stored = new Vec3d(earthRaw.xyz[k * 3], earthRaw.xyz[k * 3 + 1], earthRaw.xyz[k * 3 + 2]);
      expect(earth.positionKm(jd).sub(stored).length()).toBeLessThan(1e-6);
    }
  });

  it("clamps outside its range instead of extrapolating wildly", () => {
    const first = earth.positionKm(earth.startJd);
    const below = earth.positionKm(earth.startJd - 500);
    expect(below.sub(first).length()).toBeLessThan(1e-6);
    const last = earth.positionKm(earth.endJd);
    const above = earth.positionKm(earth.endJd + 500);
    expect(above.sub(last).length()).toBeLessThan(1e-6);
  });

  it("implies Earth's real orbital speed between samples", () => {
    const jd = earth.startJd + 2000;
    const kmPerSecond = earth.positionKm(jd).distanceTo(earth.positionKm(jd + 0.01)) / (0.01 * 86400);
    expect(kmPerSecond).toBeGreaterThan(27);
    expect(kmPerSecond).toBeLessThan(33);
  });
});

describe("solar system positions", () => {
  it("covers the present day", () => {
    expect(isWithinEphemerisRange(SAMPLE_JD)).toBe(true);
    expect(EPHEMERIS_END_JD - EPHEMERIS_START_JD).toBeGreaterThan(18_000);
  });

  it("resolves every registered body to a finite position", () => {
    for (const id of Object.keys(BODIES) as BodyId[]) {
      const p = bodyPositionMeters(id, SAMPLE_JD);
      expect(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z), id).toBe(true);
    }
  });

  it("keeps Earth between 0.98 and 1.02 AU from the Sun across 50 years", () => {
    for (let jd = EPHEMERIS_START_JD + 2; jd < EPHEMERIS_END_JD - 2; jd += 365) {
      const au = distanceToSunMeters("earth", jd) / AU_M;
      expect(au).toBeGreaterThan(0.98);
      expect(au).toBeLessThan(1.02);
    }
  });

  it("keeps the Moon within 350,000-410,000 km of Earth", () => {
    for (let jd = EPHEMERIS_START_JD + 2; jd < EPHEMERIS_END_JD - 2; jd += 45) {
      const d = bodyPositionMeters("moon", jd).sub(bodyPositionMeters("earth", jd)).length();
      expect(d).toBeGreaterThan(3.5e8);
      expect(d).toBeLessThan(4.1e8);
    }
  });

  it("returns the Moon near its starting point after one sidereal month", () => {
    const start = bodyPositionMeters("moon", SAMPLE_JD).sub(bodyPositionMeters("earth", SAMPLE_JD)).normalize();
    const later = bodyPositionMeters("moon", SAMPLE_JD + 27.3216).sub(bodyPositionMeters("earth", SAMPLE_JD + 27.3216)).normalize();
    expect(start.dot(later)).toBeGreaterThan(0.98);
  });

  it("orders the planets outwards from the Sun", () => {
    const mean = (id: BodyId) => {
      let sum = 0;
      let n = 0;
      for (let jd = EPHEMERIS_START_JD + 10; jd < EPHEMERIS_END_JD - 10; jd += 365) {
        sum += distanceToSunMeters(id, jd);
        n++;
      }
      return sum / n;
    };
    const order: BodyId[] = ["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune"];
    const distances = order.map(mean);
    for (let i = 1; i < distances.length; i++) {
      expect(distances[i]).toBeGreaterThan(distances[i - 1]);
    }
    expect(mean("pluto")).toBeGreaterThan(mean("neptune"));
  });

  it("keeps comets on physically plausible heliocentric orbits", () => {
    const range = (id: BodyId) => {
      let min = Infinity;
      let max = 0;
      for (let jd = EPHEMERIS_START_JD + 40; jd < EPHEMERIS_END_JD - 40; jd += 7) {
        const au = distanceToSunMeters(id, jd) / AU_M;
        min = Math.min(min, au);
        max = Math.max(max, au);
      }
      return { min, max };
    };
    const encke = range("encke");
    expect(encke.min).toBeGreaterThan(0.2);
    expect(encke.min).toBeLessThan(0.6);
    expect(encke.max).toBeGreaterThan(3.5);
    expect(encke.max).toBeLessThan(4.6);
    const halley = range("halley");
    expect(halley.min).toBeGreaterThan(1);
    expect(halley.max).toBeLessThan(40);
  });

  it("propagates comet orbits within their osculating element bounds", () => {
    for (const id of ["encke", "halley"] as BodyId[]) {
      const orbit = BODIES[id].cometOrbit!;
      const perihelion = orbit.aAu * (1 - orbit.e);
      const aphelion = orbit.aAu * (1 + orbit.e);
      for (let jd = EPHEMERIS_START_JD + 30; jd < EPHEMERIS_END_JD - 30; jd += 137) {
        const au = distanceToSunMeters(id, jd) / AU_M;
        expect(au, id).toBeGreaterThan(perihelion - 1e-6);
        expect(au, id).toBeLessThan(aphelion + 1e-6);
      }
      // At the tabulated perihelion time the solver must land on q exactly.
      const atPerihelion = distanceToSunMeters(id, orbit.perihelionJd) / AU_M;
      expect(Math.abs(atPerihelion - perihelion)).toBeLessThan(1e-6);
    }
  });

  it("places the nearest stars at their catalog distances", () => {
    const LY_M = 9.4607304725808e15;
    const distanceLy = (id: BodyId) => bodyPositionMeters(id, SAMPLE_JD).length() / LY_M;
    expect(distanceLy("proxima")).toBeGreaterThan(4.1);
    expect(distanceLy("proxima")).toBeLessThan(4.35);
    const nearest: BodyId[] = [
      "proxima", "alphaCentauriA", "barnardsStar", "wolf359", "lalande21185",
      "sirius", "epsilonEridani", "cygni61A", "procyon",
    ];
    const distances = nearest.map(distanceLy);
    for (let i = 1; i < distances.length; i++) {
      expect(distances[i], nearest[i]).toBeGreaterThan(distances[i - 1]);
    }
    for (const [id, minKly, maxKly] of [
      ["ngc104", 12, 17],
      ["rosetteNebula", 4, 6],
      ["omegaCentauri", 15, 19],
      ["m13", 20, 24],
      ["veilNebula", 2, 3],
      ["northAmericaNebula", 2, 3],
    ] as [BodyId, number, number][]) {
      expect(distanceLy(id) / 1000, id).toBeGreaterThan(minKly);
      expect(distanceLy(id) / 1000, id).toBeLessThan(maxKly);
    }
    // Fixed interstellar positions do not depend on the clock.
    const drift = bodyPositionMeters("proxima", SAMPLE_JD).sub(bodyPositionMeters("proxima", SAMPLE_JD + 500)).length();
    expect(drift).toBeLessThan(1e-6);
  });

  it("resolves batch catalog objects at their published distances", () => {
    const LY_M = 9.4607304725808e15;
    const lightYears = (id: BodyId) => bodyPositionMeters(id, SAMPLE_JD).length() / LY_M;
    expect(lightYears("beehiveCluster")).toBeGreaterThan(540);
    expect(lightYears("beehiveCluster")).toBeLessThan(620);
    expect(lightYears("cetusA") / 1e6).toBeGreaterThan(42);
    expect(lightYears("cetusA") / 1e6).toBeLessThan(52);
    expect(lightYears("eagleNebula")).toBeGreaterThan(5000);
    expect(lightYears("eagleNebula")).toBeLessThan(6300);
    expect(lightYears("m83") / 1e6).toBeGreaterThan(13);
    expect(lightYears("m83") / 1e6).toBeLessThan(17);
    for (const [id, kly] of [["m5", 24.5], ["m22", 10.4], ["m3", 33.9], ["m15", 35], ["m35", 2.8]] as [BodyId, number][]) {
      expect(lightYears(id) / 1000, id).toBeCloseTo(kly, 0);
    }
    for (const [id, kly] of [["m4", 7.2], ["m6", 1.6], ["m7", 1], ["m92", 26.7], ["m10", 14.3], ["m12", 15.7], ["m37", 4.5], ["m56", 32.9], ["m80", 32.6], ["m30", 27.1], ["m53", 58], ["m68", 33.6], ["m46", 4.9], ["m47", 1.6], ["m9", 25.8], ["m14", 30.3], ["m19", 28.7], ["m21", 4.25], ["m23", 2.15], ["m28", 17.8], ["m69", 29.7], ["m70", 29.4], ["m26", 5], ["m54", 87.4], ["m34", 1.5], ["m36", 4.1], ["m38", 4.2], ["m41", 2.3], ["m39", 0.825], ["m48", 1.5], ["m50", 3.2], ["m52", 5], ["m75", 67.5], ["m79", 42], ["m2", 55], ["m55", 17.6], ["m67", 2.7], ["m71", 13], ["m107", 20.9], ["ic443", 5], ["ic1396", 2.4], ["ic1805", 7.5], ["ic1848", 7.5], ["ic2602", 0.48]] as [BodyId, number][]) {
      expect(lightYears(id) / 1000, id).toBeCloseTo(kly, 0);
    }
    for (const galaxy of ["m66", "m74", "m65", "m95", "m96", "m105"] as BodyId[]) {
      expect(lightYears(galaxy) / 1e6, galaxy).toBeGreaterThan(28);
      expect(lightYears(galaxy) / 1e6, galaxy).toBeLessThan(38);
    }
    expect(lightYears("m94") / 1e6).toBeGreaterThan(13);
    expect(lightYears("m94") / 1e6).toBeLessThan(20);
    expect(lightYears("m108") / 1e6).toBeGreaterThan(42);
    expect(lightYears("m108") / 1e6).toBeLessThan(50);
    for (const [id, min, max] of [["ngc891", 25, 35], ["ngc4565", 35, 45], ["ngc1300", 55, 67]] as [BodyId, number, number][]) {
      expect(lightYears(id) / 1e6, id).toBeGreaterThan(min);
      expect(lightYears(id) / 1e6, id).toBeLessThan(max);
    }
    expect(lightYears("ngc6543") / 1000).toBeCloseTo(3.3, 0);
    expect(lightYears("ngc7635") / 1000).toBeCloseTo(7.1, 0);
    expect(lightYears("m109") / 1e6).toBeGreaterThan(78);
    expect(lightYears("m109") / 1e6).toBeLessThan(88);
    expect(lightYears("ngc3077") / 1e6).toBeGreaterThan(10);
    expect(lightYears("ngc3077") / 1e6).toBeLessThan(14);
  });

  it("anchors the Milky Way at the IAU galactic center", () => {
    const position = BODIES.milkyWay.starPosition!;
    expect(position.raDeg).toBeCloseTo(266.405, 2);
    expect(position.decDeg).toBeCloseTo(-28.936, 2);
    expect(BODIES.milkyWay.positionSource).toBe("IAU galactic frame");
    // Sgr A* is a distinct object and remains explicitly approximate.
    expect(BODIES.sagittariusA.positionSource).toBeUndefined();
  });

  it("merges JPL elements into curated moon entries without losing content", () => {
    const io = BODIES.io;
    expect(io.moonElements).toBeDefined();
    expect(io.moonElements!.aKm).toBeGreaterThan(420_000);
    expect(io.moonElements!.aKm).toBeLessThan(423_000);
    expect(io.tagline.toLowerCase()).toContain("volcanic");
    expect(io.facts.length).toBeGreaterThan(2);
    expect(BODIES.moon.moonElements).toBeDefined();
  });

  it("registers named HYG stars with real proper motion", () => {
    expect(NAMED_STARS.length).toBeGreaterThan(400);
    expect(Object.values(BODIES).filter((body) => body.name === "Sirius").length).toBe(1);
    const fast = NAMED_STARS.filter((star) => Math.hypot(star.pmRaMasYr, star.pmDecMasYr) > 1000);
    expect(fast.length).toBeGreaterThan(5);
    const star = fast[0];
    const before = bodyPositionMeters(star.id, SAMPLE_JD).normalize();
    const after = bodyPositionMeters(star.id, SAMPLE_JD + 50 * 365.25).normalize();
    const angle = Math.acos(Math.min(1, before.dot(after)));
    const expected = Math.hypot(star.pmRaMasYr, star.pmDecMasYr) * 50 * 4.84813681109536e-9;
    expect(angle).toBeGreaterThan(expected * 0.9);
    expect(angle).toBeLessThan(expected * 1.1);
  });

  it("places deep-sky targets at catalog distances", () => {
    const LY_M = 9.4607304725808e15;
    const lightYears = (id: BodyId) => bodyPositionMeters(id, SAMPLE_JD).length() / LY_M;
    expect(lightYears("pleiades")).toBeGreaterThan(430);
    expect(lightYears("pleiades")).toBeLessThan(460);
    expect(lightYears("sagittariusA") / 1000).toBeGreaterThan(25);
    expect(lightYears("sagittariusA") / 1000).toBeLessThan(27);
    expect(lightYears("andromeda") / 1e6).toBeGreaterThan(2.4);
    expect(lightYears("andromeda") / 1e6).toBeLessThan(2.7);
    for (const m81Group of ["m81", "m82"] as BodyId[]) {
      expect(lightYears(m81Group) / 1e6, m81Group).toBeGreaterThan(10);
      expect(lightYears(m81Group) / 1e6, m81Group).toBeLessThan(14);
    }
    expect(lightYears("m51") / 1e6).toBeGreaterThan(20);
    expect(lightYears("m51") / 1e6).toBeLessThan(26);
    for (const nearby of ["ic342", "ngc253", "m101"] as BodyId[]) {
      expect(lightYears(nearby) / 1e6, nearby).toBeGreaterThan(8);
      expect(lightYears(nearby) / 1e6, nearby).toBeLessThan(24);
    }
    expect(lightYears("m104") / 1e6).toBeGreaterThan(28);
    expect(lightYears("m104") / 1e6).toBeLessThan(34);
    expect(lightYears("m106") / 1e6).toBeGreaterThan(21);
    expect(lightYears("m106") / 1e6).toBeLessThan(27);
    for (const virgo of ["m49", "m60", "m84", "m86", "m87", "m98", "m99", "m100", "m58", "m85", "m88", "m61", "m59", "m89", "m90", "m91"] as BodyId[]) {
      expect(lightYears(virgo) / 1e6, virgo).toBeGreaterThan(50);
      expect(lightYears(virgo) / 1e6, virgo).toBeLessThan(57);
    }
    expect(lightYears("milkyWay") / 1000).toBeGreaterThan(25);
    expect(lightYears("milkyWay") / 1000).toBeLessThan(27);
    for (const galaxy of ["triangulum", "m32", "m110", "ngc6822", "ngc147", "ngc185", "ic10", "ic1613"] as BodyId[]) {
      expect(lightYears(galaxy) / 1e6, galaxy).toBeGreaterThan(1);
      expect(lightYears(galaxy) / 1e6, galaxy).toBeLessThan(3);
    }
    // Ordering: solar neighborhood -> galactic center -> Local Group -> Virgo.
    const order: BodyId[] = ["proxima", "sagittariusA", "lmc", "andromeda", "m87"];
    const values = order.map(lightYears);
    for (let i = 1; i < values.length; i++) expect(values[i], order[i]).toBeGreaterThan(values[i - 1]);
  });

  it("keeps moons bound to their parents", () => {
    for (const group of BODY_GROUPS) {
      for (const id of group.ids) {
        const info = BODIES[id];
        if (info.moonElements && info.parent) {
          // Real JPL elements: the moon must sit between periapsis and apoapsis.
          const parentPos = bodyPositionMeters(info.parent, SAMPLE_JD);
          const moonPos = bodyPositionMeters(id, SAMPLE_JD);
          const a = info.moonElements.aKm * 1000;
          const e = info.moonElements.e;
          const d = moonPos.distanceTo(parentPos);
          expect(d, id).toBeGreaterThan(a * (1 - e) - 2000e3);
          expect(d, id).toBeLessThan(a * (1 + e) + 2000e3);
          continue;
        }
        if (!info.moonOrbit) continue;
        const parent = bodyPositionMeters(info.moonOrbit.parent, SAMPLE_JD);
        const moon = bodyPositionMeters(id, SAMPLE_JD);
        const a = info.moonOrbit.semiMajorAxisKm * 1000;
        expect(moon.distanceTo(parent)).toBeCloseTo(a, 0);
      }
    }
  });

  it("lists every body exactly once in the browser groups", () => {
    const seen = new Set<string>();
    for (const group of BODY_GROUPS) {
      for (const id of group.ids) {
        expect(seen.has(id), id).toBe(false);
        expect(BODIES[id].id).toBe(id);
        seen.add(id);
      }
    }
    expect(seen.size).toBe(Object.keys(BODIES).length);
  });
});
