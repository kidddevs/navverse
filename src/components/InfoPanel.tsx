import { BODIES, BodyId } from "../data/bodies";
import type { TickInfo } from "../engine/render/scene";
import { useI18n } from "../i18n";
import { kindKey } from "../i18n/catalog";
import { translateTerm } from "../i18n/content";
import { formatAngularDiameter, formatDistance, formatLightTime } from "../lib/format";

interface InfoPanelProps {
  bodyId: BodyId;
  tick: TickInfo | null;
  onSelect: (id: BodyId) => void;
  onClose: () => void;
}

export function InfoPanel({ bodyId, tick, onSelect, onClose }: InfoPanelProps) {
  const { t, language, locale } = useI18n();
  const body = BODIES[bodyId];
  const parent = body.parent ?? body.moonOrbit?.parent;
  const moons = Object.values(BODIES).filter(
    (candidate) => candidate.parent === bodyId || candidate.moonOrbit?.parent === bodyId,
  );
  const source =
    body.kind === "moon"
      ? t("source.moon")
      : body.kind === "comet"
        ? t("source.comet")
        : body.kind === "galaxy" || body.kind === "blackhole" || body.kind === "nebula" || body.kind === "cluster"
          ? body.positionSource
            ? t("source.catalogNamed", { source: body.positionSource })
            : t("source.catalog")
          : body.starPosition
            ? t("source.hyg")
            : t("source.horizons");

  return (
    <section className="panel info-panel" aria-label={body.name}>
      <header className="info-head">
        <div>
          <h2>{body.name}</h2>
          <p className="info-kind">
            {t(kindKey(body.kind))}
            {parent ? ` · ${t("info.orbits", { name: BODIES[parent].name })}` : ""}
          </p>
        </div>
        <div className="info-head-actions">
          {parent ? (
            <button type="button" className="link-button" onClick={() => onSelect(parent)}>
              {t("info.visit", { name: BODIES[parent].name })}
            </button>
          ) : null}
          <button type="button" className="icon-button" onClick={onClose} aria-label={t("info.close")}>
            ×
          </button>
        </div>
      </header>
      <p className="info-tagline">
        {body.taglineKey ? t(body.taglineKey, body.taglineVars) : translateTerm(language, body.tagline)}
      </p>
      {tick ? (
        <dl className="info-live">
          <div>
            <dt>{t("info.fromYou")}</dt>
            <dd>{formatDistance(tick.distanceM, locale)}</dd>
          </div>
          <div>
            <dt>{t("info.lightTime")}</dt>
            <dd>{formatLightTime(tick.distanceM)}</dd>
          </div>
          <div>
            <dt>{t("info.fromSun")}</dt>
            <dd>{bodyId === "sun" ? "0" : formatDistance(tick.distanceSunM, locale)}</dd>
          </div>
        </dl>
      ) : null}
      {tick ? (
        <p className="info-live-extra">
          {t("info.apparent", { size: formatAngularDiameter(tick.angularDiameterRad) })}
          {tick.illumination !== null ? ` · ${t("info.illuminated", { percent: Math.round(tick.illumination * 100) })}` : ""}
          {tick.distanceEarthM !== null ? ` · ${t("info.fromEarth", { distance: formatDistance(tick.distanceEarthM, locale) })}` : ""}
        </p>
      ) : null}
      <dl className="info-stats">
        {body.stats.map((item) => (
          <div key={item.label}>
            <dt>{translateTerm(language, item.label)}</dt>
            <dd>{translateTerm(language, item.value)}</dd>
          </div>
        ))}
      </dl>
      {moons.length > 0 ? (
        <div className="info-moons">
          <span className="info-moons-label">{t("info.moons")}</span>
          {moons.map((moon) => (
            <button key={moon.id} type="button" className="link-button" onClick={() => onSelect(moon.id)}>
              {moon.name}
            </button>
          ))}
        </div>
      ) : null}
      <h3>{t("info.worth")}</h3>
      <ul className="info-facts">
        {(body.factKeys ?? []).map((entry) => (
          <li key={entry.key}>{t(entry.key, entry.vars)}</li>
        ))}
        {(body.factKeys ? [] : body.facts).map((fact) => (
          <li key={fact}>{translateTerm(language, fact)}</li>
        ))}
      </ul>
      <p className="info-source">{source}</p>
    </section>
  );
}
