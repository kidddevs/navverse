import { BODIES, BODY_GROUPS, BodyId, KIND_LABELS } from "../data/bodies";

interface BodyBrowserProps {
  focus: BodyId;
  onSelect: (id: BodyId) => void;
  onClose: () => void;
}

export function BodyBrowser({ focus, onSelect, onClose }: BodyBrowserProps) {
  return (
    <aside className="panel body-browser" aria-label="Browse bodies">
      <div className="browser-head">
        <h2>Browse</h2>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close browser">
          ×
        </button>
      </div>
      {BODY_GROUPS.map((group) => (
        <section key={group.label} className="browser-group">
          <h3>{group.label}</h3>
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
                  >
                    <span className="browser-swatch" style={{ background: body.color }} aria-hidden="true" />
                    <span className="browser-name">{body.name}</span>
                    <span className="browser-meta">{parent ? BODIES[parent].name : KIND_LABELS[body.kind]}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <p className="browser-credits">
        Ephemerides: NASA/JPL Horizons · Stars: d3-celestial (Hipparcos, BSD-3-Clause) · Textures: NASA/three.js
      </p>
    </aside>
  );
}
