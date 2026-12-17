import { useEffect, useRef, useState } from "react";
import { BODIES, BODY_GROUPS, BodyId } from "../data/bodies";
import { useI18n } from "../i18n";
import { TranslationKey, kindKey } from "../i18n/catalog";
import { bodyMatches, randomBodyId } from "../lib/search";

const GROUP_KEYS: Record<string, TranslationKey> = {
  Star: "group.star",
  Planets: "group.planets",
  "Dwarf planet": "group.dwarf",
  Comets: "group.comets",
  "Nearest stars": "group.nearest",
  "Named stars": "group.named",
  "Deep sky": "group.deepSky",
};

interface BodyBrowserProps {
  focus: BodyId;
  onSelect: (id: BodyId) => void;
  onClose: () => void;
}

export function BodyBrowser({ focus, onSelect, onClose }: BodyBrowserProps) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const needle = query.trim();
  const groups = BODY_GROUPS.map((group) => ({
    label: group.label,
    ids: group.ids.filter((id) => bodyMatches(BODIES[id], needle)),
  })).filter((group) => group.ids.length > 0);

  const groupLabel = (label: string): string => {
    if (label.startsWith("Moons of ")) return t("group.moonsOf", { body: label.slice("Moons of ".length) });
    const key = GROUP_KEYS[label];
    return key ? t(key) : label;
  };

  return (
    <aside id="body-browser" className="panel body-browser" aria-label={t("browse.title")}>
      <div className="browser-head">
        <h2>{t("browse.title")}</h2>
        <div className="browser-head-actions">
          <button type="button" className="link-button" onClick={() => onSelect(randomBodyId())}>
            {t("browse.surprise")}
          </button>
          <button type="button" className="icon-button" onClick={onClose} aria-label={t("browse.close")}>
            ×
          </button>
        </div>
      </div>
      <div className="browser-search">
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("browse.search")}
          aria-label={t("browse.search")}
        />
      </div>
      {groups.map((group) => (
        <section key={group.label} className="browser-group">
          <h3>{groupLabel(group.label)}</h3>
          <ul>
            {group.ids.map((id) => {
              const body = BODIES[id];
              const parent = body.parent ?? body.moonOrbit?.parent;
              return (
                <li key={id}>
                  <button
                    type="button"
                    className={`browser-item${focus === id ? " is-active" : ""}`}
                    onClick={() => onSelect(id)}
                    aria-current={focus === id ? "true" : undefined}
                  >
                    <span className="browser-swatch" style={{ background: body.color }} aria-hidden="true" />
                    <span className="browser-name">{body.name}</span>
                    <span className="browser-meta">{parent ? BODIES[parent].name : t(kindKey(body.kind))}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {groups.length === 0 ? <p className="browser-empty">{t("browse.empty", { query })}</p> : null}
      <p className="browser-credits">{t("browse.credits")}</p>
    </aside>
  );
}
