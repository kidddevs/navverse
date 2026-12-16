// Convert the d3-celestial GeoJSON star catalogs into compact arrays.
// Input:  data/raw/stars.<mag>.json  (d3-celestial / Hipparcos-derived)
// Output: src/data/stars<mag>.json   { magLimit, stars: [[ra, dec, mag, bv], ...] }
// Stars are sorted brightest-first so a quality tier can render the first N entries.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const jobs = [
  ["data/raw/stars.6.json", "src/data/stars6.json", 6.5],
  ["data/raw/stars.8.json", "src/data/stars8.json", 8.5],
];

const round = (value, digits) => {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
};

for (const [input, output, magLimit] of jobs) {
  const raw = JSON.parse(readFileSync(input, "utf8"));
  const stars = raw.features
    .map((feature) => {
      const [ra, dec] = feature.geometry.coordinates;
      const mag = Number(feature.properties.mag);
      const bv = Number(feature.properties.bv);
      return [round(ra, 4), round(dec, 4), round(mag, 2), Number.isFinite(bv) ? round(bv, 2) : 0];
    })
    .filter(([, , mag]) => Number.isFinite(mag))
    .sort((a, b) => a[2] - b[2]);
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, JSON.stringify({ magLimit, stars }));
  console.log(`${output}: ${stars.length} stars`);
}
