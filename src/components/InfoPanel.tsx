import { BODIES, BodyId, KIND_LABELS } from "../data/bodies";
import type { TickInfo } from "../engine/render/scene";
import { formatAngularDiameter, formatDistance, formatLightTime } from "../lib/format";

interface InfoPanelProps {
  bodyId: BodyId;
  tick: TickInfo | null;
  onSelect: (id: BodyId) => void;
  onClose: () => void;
}

export function InfoPanel({ bodyId, tick, onSelect, onClose }: InfoPanelProps) {
  const body = BODIES[bodyId];
  const parent = body.parent ?? body.moonOrbit?.parent;
  const moons = Object.values(BODIES).filter((candidate) => candidate.parent === bodyId || candidate.moonOrbit?.parent === bodyId);
  return (
    <section className="panel info-panel" aria-label={`About ${body.name}`}>
      <header className="info-head">
        <div>
          <h2>{body.name}</h2>
          <p className="info-kind">
            {KIND_LABELS[body.kind]}
            {parent ? ` · orbits ${BODIES[parent].name}` : ""}
          </p>
        </div>
        <div className="info-head-actions">
          {parent ? (
            <button type="button" className="link-button" onClick={() => onSelect(parent)}>
              Visit {BODIES[parent].name}
            </button>
          ) : null}
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close info panel">
            ×
          </button>
        </div>
      </header>
      <p className="info-tagline">{body.tagline}</p>
      {tick ? (
        <dl className="info-live">
          <div>
            <dt>From you</dt>
            <dd>{formatDistance(tick.distanceM)}</dd>
          </div>
          <div>
            <dt>Light time</dt>
            <dd>{formatLightTime(tick.distanceM)}</dd>
          </div>
          <div>
            <dt>From Sun</dt>
            <dd>{bodyId === "sun" ? "0" : formatDistance(tick.distanceSunM)}</dd>
          </div>
        </dl>
      ) : null}
      {tick ? (
        <p className="info-live-extra">
          Apparent diameter {formatAngularDiameter(tick.angularDiameterRad)}
          {tick.illumination !== null ? ` · ${Math.round(tick.illumination * 100)}% illuminated` : ""}
          {tick.distanceEarthM !== null ? ` · ${formatDistance(tick.distanceEarthM)} from Earth` : ""}
        </p>
      ) : null}
      <dl className="info-stats">
        {body.stats.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
      {moons.length > 0 ? (
        <div className="info-moons">
          <span className="info-moons-label">Moons</span>
          {moons.map((moon) => (
            <button key={moon.id} type="button" className="link-button" onClick={() => onSelect(moon.id)}>
              {moon.name}
            </button>
          ))}
        </div>
      ) : null}
      <h3>Worth knowing</h3>
      <ul className="info-facts">
        {body.facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
      <p className="info-source">
        {body.kind === "moon"
          ? "Orbit: JPL SSD mean elements"
          : body.kind === "comet"
            ? "Orbit: JPL SBDB elements"
            : body.kind === "galaxy" || body.kind === "blackhole" || body.kind === "nebula" || body.kind === "cluster"
              ? body.positionSource
                ? `Position: ${body.positionSource} catalog (ICRS)`
                : "Position: catalog coordinates (approx.)"
              : body.starPosition
                ? "Position: HYG catalog (ICRS)"
                : "Positions: NASA/JPL Horizons (ICRF)"}
      </p>
    </section>
  );
}
