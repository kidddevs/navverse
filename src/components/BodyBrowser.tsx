import { useEffect, useRef, useState } from "react";
import { BODIES, BODY_GROUPS, BodyId, KIND_LABELS } from "../data/bodies";
import { bodyMatches, randomBodyId } from "../lib/search";

interface BodyBrowserProps {
  focus: BodyId;
  onSelect: (id: BodyId) => void;
  onClose: () => void;
}

export function BodyBrowser({ focus, onSelect, onClose }: BodyBrowserProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const needle = query.trim().toLowerCase();
  const groups = BODY_GROUPS.map((group) => ({
    label: group.label,
    ids: group.ids.filter((id) => bodyMatches(BODIES[id], needle)),
  })).filter((group) => group.ids.length > 0);

  return (
    <aside id="body-browser" className="panel body-browser" aria-label="Browse bodies">
      <div className="browser-head">
        <h2>Browse</h2>
        <div className="browser-head-actions">
          <button type="button" className="link-button" onClick={() => onSelect(randomBodyId())}>
            Surprise me
          </button>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close browser">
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
          placeholder="Search bodies"
          aria-label="Search bodies"
        />
      </div>
      {groups.map((group) => (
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
                    aria-current={focus === id ? "true" : undefined}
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
      {groups.length === 0 ? <p className="browser-empty">No bodies match “{query}”.</p> : null}
      <p className="browser-credits">
        Ephemerides: NASA/JPL Horizons · Stars: HYG (CC BY-SA 4.0) · Textures: NASA, Solar System Scope/three.js
      </p>
    </aside>
  );
}
