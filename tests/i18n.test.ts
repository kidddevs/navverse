import { describe, expect, it } from "vitest";
import { LANGUAGES, TranslationKey, catalogs, directionFor, en } from "../src/i18n/catalog";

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

  it("is right-to-left only for Arabic", () => {
    expect(directionFor("ar")).toBe("rtl");
    for (const entry of LANGUAGES.filter((language) => language.code !== "ar")) {
      expect(directionFor(entry.code), entry.code).toBe("ltr");
    }
  });
});
