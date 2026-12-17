import { it } from "vitest";
import { writeFileSync, mkdirSync } from "node:fs";
import { BODIES } from "../src/data/bodies";

it("dumps hand-written prose", () => {
  const taglines = new Set<string>();
  const facts = new Set<string>();
  for (const body of Object.values(BODIES)) {
    if (body.generated) continue;
    taglines.add(body.tagline);
    for (const fact of body.facts) facts.add(fact);
  }
  mkdirSync("data/i18n", { recursive: true });
  writeFileSync("data/i18n/content-en.json", JSON.stringify({ taglines: [...taglines].sort(), facts: [...facts].sort() }, null, 2));
  writeFileSync("data/i18n/counts.json", JSON.stringify({ taglines: taglines.size, facts: facts.size }));
});