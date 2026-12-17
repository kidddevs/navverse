import { it } from "vitest";
import { writeFileSync } from "node:fs";
import { BODIES } from "../src/data/bodies";

it("dumps distinct stat values", () => {
  const counts = new Map<string, number>();
  for (const body of Object.values(BODIES)) {
    for (const item of body.stats) counts.set(item.value, (counts.get(item.value) ?? 0) + 1);
  }
  const rows = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  writeFileSync("data/i18n/stat-values.json", JSON.stringify(rows.map(([value, count]) => ({ value, count })), null, 2));
  // Values with real English words (not just numbers, units or catalog codes).
  const words = rows.filter(([value]) => /[A-Za-z]{3,}/.test(value) && !/^(\d|[A-Z]{1,3}\d|NGC|IC|M\d|HD|HIP)/.test(value));
  writeFileSync("data/i18n/stat-values-words.json", JSON.stringify(words.map(([value, count]) => ({ value, count })), null, 2));
});