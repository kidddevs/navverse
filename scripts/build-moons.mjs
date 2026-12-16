// Generate the complete moon registry from JPL SSD sources:
//   data/raw/sat_elem.html  https://ssd.jpl.nasa.gov/sats/elem/ (mean orbital elements)
//   data/raw/sat_phys.html  https://ssd.jpl.nasa.gov/sats/phys_par/ (physical parameters)
// Output: src/data/moons.ts (do not edit by hand).
//
// Elements are referred to each moon's stated reference plane (Laplace,
// equatorial or ecliptic). Its pole is given in ICRF, and the node is measured
// from the node of that plane on the ICRF equator, which is exactly how
// solarSystem.ts reconstructs the orbit.

import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const PARENTS = {
  Earth: "earth", Mars: "mars", Jupiter: "jupiter", Saturn: "saturn",
  Uranus: "uranus", Neptune: "neptune", Pluto: "pluto",
};

// Reference-plane pole fallbacks when a row omits them.
const ECLIPTIC_POLE = [270, 66.5607];
const PARENT_POLES = {
  earth: [0, 90], mars: [317.68, 52.89], jupiter: [268.06, 64.5], saturn: [40.589, 83.537],
  uranus: [257.311, -15.175], neptune: [299.36, 43.46], pluto: [132.99, -6.16],
};
const numOr = (text, fallback) => {
  const value = Number.parseFloat(text);
  return Number.isFinite(value) ? value : fallback;
};

const decode = (s) =>
  s.replace(/&nbsp;/g, " ").replace(/&omega;/g, "ω").replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&#([0-9]+);/g, (_, n) => String.fromCharCode(Number(n)));
const strip = (s) => decode(s.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

function tableRows(path, tableIndex = 0) {
  const doc = readFileSync(path, "utf8");
  const tables = [...doc.matchAll(/<table[\s\S]*?<\/table>/g)].map((m) => m[0]);
  const rows = [];
  for (const row of tables[tableIndex].matchAll(/<tr[\s\S]*?<\/tr>/g)) {
    const cells = [...row[0].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((m) => strip(m[1]));
    if (cells.length) rows.push(cells);
  }
  return rows;
}

const julianFromYmd = (y, m, d) => {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
};
const epochToJd = (text) => {
  const m = /^(\d{4})-(\d{2})-(\d{2}(?:\.\d+)?)$/.exec(text.trim());
  if (!m) throw new Error(`bad epoch: ${text}`);
  return julianFromYmd(Number(m[1]), Number(m[2]), Number(m[3]));
};
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "");

// ---- physical parameters (mean radius) ----
const radii = new Map();
for (const row of tableRows("data/raw/sat_phys.html")) {
  const planet = row[0];
  const satellite = row[1];
  if (!PARENTS[planet] || !satellite) continue;
  const match = /^\d+(?:\.\d+)?/.exec(row[4] ?? "");
  if (match) radii.set(`${planet}/${satellite}`, Number(match[0]));
}

// ---- mean elements ----
const seen = new Set();
const moons = [];
for (const row of tableRows("data/raw/sat_elem.html")) {
  const [id, planet, satellite, , , frame, epoch, a, e, peri, meanAnomaly, incl, node, period, , , poleRa, poleDec, tilt] = row;
  if (!PARENTS[planet] || !satellite || id === undefined) continue;
  if (row.length < 19) continue;
  const key = `${planet}/${satellite}`;
  if (seen.has(key)) continue;
  seen.add(key);
  const parent = PARENTS[planet];
  const fallbackPole = frame === "ecliptic" ? ECLIPTIC_POLE : PARENT_POLES[parent];
  const moon = {
    id: slug(satellite),
    name: satellite,
    parent,
    frame,
    elements: {
      aKm: numOr(a, NaN),
      e: numOr(e, 0),
      iDeg: numOr(incl, 0),
      nodeDeg: numOr(node, 0),
      periDeg: numOr(peri, 0),
      meanAnomalyDeg: numOr(meanAnomaly, 0),
      periodDays: numOr(period, NaN),
      epochJd: epochToJd(epoch),
      poleRaDeg: numOr(poleRa, fallbackPole[0]),
      poleDecDeg: numOr(poleDec, fallbackPole[1]),
      tiltDeg: numOr(tilt, 0),
    },
    radiusKm: radii.get(key) ?? null,
  };
  for (const field of ["aKm", "e", "iDeg", "nodeDeg", "periDeg", "meanAnomalyDeg", "periodDays", "poleRaDeg", "poleDecDeg"]) {
    if (!Number.isFinite(moon.elements[field])) throw new Error(`${satellite}: bad ${field}`);
  }
  moons.push(moon);
}

const ids = new Set();
for (const moon of moons) {
  if (ids.has(moon.id)) throw new Error(`duplicate moon id ${moon.id}`);
  ids.add(moon.id);
}
moons.sort((a, b) => a.parent.localeCompare(b.parent) || a.elements.aKm - b.elements.aKm);

const withRadius = moons.filter((m) => m.radiusKm !== null).length;
const sourceHash = createHash("sha256")
  .update(readFileSync("data/raw/sat_elem.html"))
  .update(readFileSync("data/raw/sat_phys.html"))
  .digest("hex")
  .slice(0, 16);

const lines = moons.map((m) => {
  const el = m.elements;
  const f = (v, d) => Number(v.toFixed(d));
  return `  { id: "${m.id}", name: "${m.name.replace(/"/g, '\\"')}", parent: "${m.parent}", radiusKm: ${m.radiusKm ?? "null"}, elements: { aKm: ${f(el.aKm, 1)}, e: ${f(el.e, 4)}, iDeg: ${f(el.iDeg, 2)}, nodeDeg: ${f(el.nodeDeg, 2)}, periDeg: ${f(el.periDeg, 2)}, meanAnomalyDeg: ${f(el.meanAnomalyDeg, 2)}, periodDays: ${f(el.periodDays, 6)}, epochJd: ${el.epochJd}, poleRaDeg: ${f(el.poleRaDeg, 3)}, poleDecDeg: ${f(el.poleDecDeg, 3)} } },`;
});

const output = `// GENERATED by scripts/build-moons.mjs - do not edit by hand.
// Sources: JPL Solar System Dynamics mean satellite elements
// (https://ssd.jpl.nasa.gov/sats/elem/) and physical parameters
// (https://ssd.jpl.nasa.gov/sats/phys_par/). Source hash: ${sourceHash}.
// ${moons.length} named moons, ${withRadius} with measured mean radii.

export const MOON_IDS = [
${moons.map((m) => `  "${m.id}",`).join("\n")}
] as const;

export type MoonId = (typeof MOON_IDS)[number];

export interface MoonElements {
  aKm: number;
  e: number;
  iDeg: number;
  nodeDeg: number;
  periDeg: number;
  meanAnomalyDeg: number;
  periodDays: number;
  epochJd: number;
  poleRaDeg: number;
  poleDecDeg: number;
}

export interface MoonRecord {
  id: MoonId;
  name: string;
  parent: string;
  radiusKm: number | null;
  elements: MoonElements;
}

export const MOONS: MoonRecord[] = [
${lines.join("\n")}
];
`;
writeFileSync("src/data/moons.ts", output);
console.log(`moons: ${moons.length} (${withRadius} with radii) -> src/data/moons.ts`);
