import { describe, expect, it } from "vitest";
import { BODIES } from "../src/data/bodies";
import { LANGUAGES, TranslationKey, catalogs, directionFor, en } from "../src/i18n/catalog";
import { TERMS, translateTerm } from "../src/i18n/content";
import { PROSE } from "../src/i18n/prose";

describe("i18n catalogs", () => {
  it("ships eight languages", () => {
    expect(Object.keys(catalogs).length).toBe(8);
    expect(LANGUAGES.length).toBe(8);
  });

  it("has every English key in every catalog, with no empty strings", () => {
    const keys = Object.keys(en) as TranslationKey[];
    for (const [code, catalog] of Object.entries(catalogs)) {
      expect(Object.keys(catalog).sort(), code).toEqual([...keys].sort());
      for (const key of keys) {
        expect(catalog[key], `${code}:${key}`).toBeTruthy();
      }
    }
  });

  it("translates every stat label used by the registry", () => {
    const labels = new Set<string>();
    for (const body of Object.values(BODIES)) for (const item of body.stats) labels.add(item.label);
    for (const label of labels) {
      for (const entry of LANGUAGES.filter((language) => language.code !== "en")) {
        expect(TERMS[label]?.[entry.code], `${entry.code}:${label}`).toBeTruthy();
      }
    }
  });

  it("fully translates the Sun's card", () => {
    expect(translateTerm("fr", BODIES.sun.tagline)).not.toBe(BODIES.sun.tagline);
    for (const fact of BODIES.sun.facts) {
      expect(translateTerm("fr", fact), fact).not.toBe(fact);
    }
    for (const item of BODIES.sun.stats) {
      // Some terms (Surface, B-V) are identical across languages by design.
      expect(TERMS[item.label]?.fr, item.label).toBeTruthy();
    }
  });

  it("translates all hand-written prose into every language", () => {
    const languages = LANGUAGES.filter((entry) => entry.code !== "en").map((entry) => entry.code);
    for (const body of Object.values(BODIES)) {
      if (body.generated) continue;
      for (const text of [body.tagline, ...body.facts]) {
        for (const language of languages) {
          expect(PROSE[text]?.[language], `${language}:${text.slice(0, 40)}`).toBeTruthy();
        }
      }
    }
  });

  it("localizes common values, composites and units", () => {
    for (const entry of LANGUAGES.filter((language) => language.code !== "en")) {
      const language = entry.code;
      expect(translateTerm(language, "Not measured"), language).not.toBe("Not measured");
      expect(translateTerm(language, "Globular cluster"), language).not.toBe("Globular cluster");
      expect(translateTerm(language, "Giant elliptical (NGC 4649)"), language).not.toBe("Giant elliptical (NGC 4649)");
      expect(translateTerm(language, "Giant elliptical (NGC 4649)"), language).toContain("(NGC 4649)");
      expect(translateTerm(language, "1022.287 days"), language).not.toBe("1022.287 days");
      expect(translateTerm(language, "11.86 years"), language).not.toBe("11.86 years");
    }
  });

  it("is right-to-left only for Arabic", () => {
    expect(directionFor("ar")).toBe("rtl");
    for (const entry of LANGUAGES.filter((language) => language.code !== "ar")) {
      expect(directionFor(entry.code), entry.code).toBe("ltr");
    }
  });
});
