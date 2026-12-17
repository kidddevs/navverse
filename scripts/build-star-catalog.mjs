// Convert the HYG star database into compact Navverse catalogs.
// Input:  data/raw/hygdata.csv (HYG v4.1, https://github.com/astronexus/HYG-Database, CC BY-SA 4.0)
// Output: src/data/stars<mag>.json
//   { magLimit, stars: [[ra, dec, mag, bv, pmRaMasYr, pmDecMasYr, distPc], ...] }
// Stars are sorted brightest-first so a quality tier can render the first N.

import { readFileSync, writeFileSync } from "node:fs";

function parseCsvLine(line) {
  const out = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"') {
        if (line[i + 1] === '"') { current += '"'; i++; } else quoted = false;
      } else current += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { out.push(current); current = ""; }
    else current += ch;
  }
  out.push(current);
  return out;
}

const lines = readFileSync("data/raw/hygdata.csv", "utf8").split(/\r?\n/);
const header = parseCsvLine(lines[0]);
const column = Object.fromEntries(header.map((name, index) => [name, index]));
const cell = (cells, name) => cells[column[name]] ?? "";
const numeric = (cells, name) => {
  const value = Number(cell(cells, name));
  return Number.isFinite(value) ? value : 0;
};
const round = (value, digits) => Math.round(value * 10 ** digits) / 10 ** digits;

const stars = [];
for (const line of lines.slice(1)) {
  if (!line) continue;
  const cells = parseCsvLine(line);
  if (cell(cells, "proper") === "Sol") continue; // the Sun is rendered separately
  const mag = numeric(cells, "mag");
  if (!(mag <= 8.5)) continue;
  const ra = numeric(cells, "ra");
  const dec = numeric(cells, "dec");
  const dist = Math.max(numeric(cells, "dist"), 0);
  stars.push([
    round(ra * 15, 4), // HYG stores RA in hours; the engine uses degrees
    round(dec, 4),
    round(mag, 2),
    round(numeric(cells, "ci"), 2),
    round(numeric(cells, "pmra"), 2),
    round(numeric(cells, "pmdec"), 2),
    round(dist, 3),
  ]);
}
stars.sort((a, b) => a[2] - b[2]);

for (const [limit, file] of [[6.5, "src/data/stars6.json"], [8.5, "src/data/stars8.json"]]) {
  const subset = stars.filter((star) => star[2] <= limit);
  writeFileSync(file, JSON.stringify({ magLimit: limit, stars: subset }));
  console.log(`${file}: ${subset.length} stars`);
}
