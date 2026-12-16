// Fetch high-precision state vectors from JPL Horizons and store them as
// compact position tables for runtime interpolation.
//
// Data source: NASA/JPL Horizons (https://ssd.jpl.nasa.gov/horizons/)
//           ICRF frame, geometric vectors, km, no aberrations.
//
// Usage: node scripts/fetch-ephemeris.mjs [outDir]

import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const START = process.env.EPH_START ?? "2000-01-01";
const STOP = process.env.EPH_STOP ?? "2050-01-01";
const OUT = process.argv[2] ?? "src/data/ephemeris";

// Planets are heliocentric (Sun body center); the Moon is geocentric.
// Step sizes are chosen so cubic interpolation stays well below our error budget.
const BODIES = [
  { id: "mercury", command: "199", center: "500@10", step: "1 d", label: "Mercury (199) relative to Sun (10)" },
  { id: "venus", command: "299", center: "500@10", step: "1 d", label: "Venus (299) relative to Sun (10)" },
  { id: "earth", command: "399", center: "500@10", step: "1 d", label: "Earth (399) relative to Sun (10)" },
  { id: "mars", command: "499", center: "500@10", step: "1 d", label: "Mars (499) relative to Sun (10)" },
  { id: "jupiter", command: "599", center: "500@10", step: "2 d", label: "Jupiter (599) relative to Sun (10)" },
  { id: "saturn", command: "699", center: "500@10", step: "2 d", label: "Saturn (699) relative to Sun (10)" },
  { id: "uranus", command: "799", center: "500@10", step: "5 d", label: "Uranus (799) relative to Sun (10)" },
  { id: "neptune", command: "899", center: "500@10", step: "5 d", label: "Neptune (899) relative to Sun (10)" },
  { id: "pluto", command: "999", center: "500@10", step: "5 d", label: "Pluto (999) relative to Sun (10)" },
  { id: "moon", command: "301", center: "500@399", step: "12 h", label: "Moon (301) relative to Earth (399)" },
];

function horizonsUrl({ command, center, step }) {
  const params = new URLSearchParams({
    format: "text",
    COMMAND: `'${command}'`,
    OBJ_DATA: "'NO'",
    MAKE_EPHEM: "'YES'",
    EPHEM_TYPE: "'VECTORS'",
    CENTER: `'${center}'`,
    START_TIME: `'${START}'`,
    STOP_TIME: `'${STOP}'`,
    STEP_SIZE: `'${step}'`,
    VEC_TABLE: "'2'",
    VEC_CORR: "'NONE'",
    OUT_UNITS: "'KM-S'",
    REF_PLANE: "'FRAME'",
    REF_SYSTEM: "'ICRF'",
    CSV_FORMAT: "'YES'",
    TIME_DIGITS: "'SECONDS'",
  });
  return `https://ssd.jpl.nasa.gov/api/horizons.api?${params}`;
}

async function fetchWithRetry(url, attempts = 4) {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(120_000) });
      if (res.ok) return res;
      lastError = new Error(`HTTP ${res.status}`);
    } catch (error) {
      lastError = error;
    }
    if (attempt < attempts - 1) {
      console.warn(`  retry ${attempt + 1} after: ${lastError.message ?? lastError}`);
      await new Promise((resolve) => setTimeout(resolve, 2000 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function fetchBody(body) {
  const res = await fetchWithRetry(horizonsUrl(body));
  const text = await res.text();
  const start = text.indexOf("$$SOE");
  const end = text.indexOf("$$EOE");
  if (start < 0 || end < 0) throw new Error(`Horizons ${body.id}: no data block\n${text.slice(0, 500)}`);

  const rows = text
    .slice(start + 5, end)
    .trim()
    .split("\n")
    .map((line) => line.split(",").map((cell) => cell.trim()))
    .filter((cells) => cells.length >= 5 && cells[0] !== "");

  const jds = [];
  const xyz = [];
  for (const cells of rows) {
    const jd = Number(cells[0]);
    const x = Number(cells[2]);
    const y = Number(cells[3]);
    const z = Number(cells[4]);
    if (![jd, x, y, z].every(Number.isFinite)) continue;
    jds.push(jd);
    xyz.push(Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000, Math.round(z * 1000) / 1000);
  }
  if (jds.length < 3) throw new Error(`Horizons ${body.id}: too few rows`);
  const stepDays = (jds[jds.length - 1] - jds[0]) / (jds.length - 1);
  for (let i = 1; i < jds.length; i++) {
    if (Math.abs(jds[i] - jds[i - 1] - stepDays) > 1e-3) {
      throw new Error(`Horizons ${body.id}: uneven time step at row ${i}`);
    }
  }
  return {
    body: body.id,
    center: body.label,
    frame: "ICRF",
    units: "km",
    source: "NASA/JPL Horizons",
    startJd: jds[0],
    stepDays,
    count: jds.length,
    xyz,
  };
}

await mkdir(OUT, { recursive: true });
for (const body of BODIES) {
  const path = join(OUT, `${body.id}.json`);
  if (existsSync(path) && process.env.EPH_FORCE !== "1") {
    console.log(`${body.id}: already on disk, skipping`);
    continue;
  }
  const data = await fetchBody(body);
  await writeFile(path, JSON.stringify(data));
  console.log(`${body.id}: ${data.count} samples, step ${data.stepDays} d, JD ${data.startJd} -> ${path}`);
}
