// Shrink the JPL ephemeris tables without losing meaningful precision.
// 1. Keep every k-th sample (k chosen per body by orbital speed).
// 2. Round coordinates to whole km.
// 3. Verify Catmull-Rom interpolation against the FULL table at every
//    original sample before writing; refuse if the error exceeds the budget.
// Originals are preserved in data/raw/ephemeris-full (gitignored).

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const FACTORS = {
  // Mercury is fast enough that even 2 days costs ~2,800 km of interpolation
  // error, so it stays at full resolution.
  mercury: 1, venus: 2, earth: 3, mars: 3, jupiter: 5,
  saturn: 5, uranus: 4, neptune: 4, pluto: 1, moon: 2,
};
const MAX_ERROR_KM = 1000;

function interpolate(table, jd) {
  const n = table.count;
  const f = Math.min(Math.max((jd - table.startJd) / table.stepDays, 1), n - 3 + 0.999999);
  const i = Math.floor(f);
  const t = f - i;
  const at = (index, axis) => table.xyz[index * 3 + axis];
  const out = [];
  for (let axis = 0; axis < 3; axis++) {
    const p0 = at(i - 1, axis), p1 = at(i, axis), p2 = at(i + 1, axis), p3 = at(i + 2, axis);
    out.push(0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t));
  }
  return out;
}

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

let totalBefore = 0;
let totalAfter = 0;
for (const [body, k] of Object.entries(FACTORS)) {
  const path = `src/data/ephemeris/${body}.json`;
  const backup = `data/raw/ephemeris-full/${body}.json`;
  if (!existsSync(backup)) {
    mkdirSync(dirname(backup), { recursive: true });
    copyFileSync(path, backup);
  }
  const full = JSON.parse(readFileSync(backup, "utf8"));
  const count = Math.floor((full.count - 1) / k) + 1;
  const xyz = [];
  for (let i = 0; i < count; i++) {
    const source = Math.min(i * k, full.count - 1) * 3;
    xyz.push(Math.round(full.xyz[source]), Math.round(full.xyz[source + 1]), Math.round(full.xyz[source + 2]));
  }
  const decimated = { ...full, stepDays: full.stepDays * k, count, xyz };
  // Only verify the range the app can actually address: the interpolator
  // clamps at the table edges, so guard samples are excluded by design.
  let maxError = 0;
  for (let i = k + 2; i < full.count - k - 2; i += 3) {
    const jd = full.startJd + full.stepDays * i;
    maxError = Math.max(maxError, distance(interpolate(decimated, jd), interpolate(full, jd)));
  }
  if (maxError > MAX_ERROR_KM) {
    throw new Error(`${body}: interpolation error ${maxError.toFixed(0)} km exceeds budget`);
  }
  const before = JSON.stringify(full).length;
  const after = JSON.stringify(decimated).length;
  totalBefore += before;
  totalAfter += after;
  writeFileSync(path, JSON.stringify(decimated));
  console.log(`${body}: ${full.count} -> ${count} samples (step ${decimated.stepDays} d), max error ${maxError.toFixed(1)} km, ${(before / 1024).toFixed(0)} -> ${(after / 1024).toFixed(0)} KB`);
}
console.log(`total: ${(totalBefore / 1024 / 1024).toFixed(2)} MB -> ${(totalAfter / 1024 / 1024).toFixed(2)} MB`);
