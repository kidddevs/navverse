import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { LANGUAGES, Language, TranslationKey, catalogs, directionFor, en } from "./catalog";

interface I18nValue {
  language: Language;
  locale: string;
  dir: "ltr" | "rtl";
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nValue | null>(null);
const STORAGE_KEY = "navverse.language";

function detectLanguage(): Language {
  if (typeof window === "undefined") return "en";
  const stored = window.localStorage.getItem(STORAGE_KEY) as Language | null;
  if (stored && catalogs[stored]) return stored;
  const candidate = (navigator.language ?? "en").slice(0, 2) as Language;
  return catalogs[candidate] ? candidate : "en";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(detectLanguage);
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, language);
    document.documentElement.lang = language;
    document.documentElement.dir = directionFor(language);
    document.title = catalogs[language]["app.title"] ?? document.title;
  }, [language]);
  const value = useMemo<I18nValue>(() => {
    const locale = LANGUAGES.find((entry) => entry.code === language)?.locale ?? "en-GB";
    return {
      language,
      locale,
      dir: directionFor(language),
      setLanguage,
      t: (key, vars) => {
        let text: string = catalogs[language][key] ?? en[key] ?? key;
        if (vars) {
          for (const [name, replacement] of Object.entries(vars)) {
            text = text.replaceAll(`{${name}}`, String(replacement));
          }
        }
        return text;
      },
    };
  }, [language]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside I18nProvider");
  return value;
}
