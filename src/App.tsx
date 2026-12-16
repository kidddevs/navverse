import { useCallback, useEffect, useRef, useState } from "react";
import { BodyBrowser } from "./components/BodyBrowser";
import { InfoPanel } from "./components/InfoPanel";
import { TimeControls } from "./components/TimeControls";
import { BodyId } from "./data/bodies";
import { NavverseScene, ScaleMode, TickInfo } from "./engine/render/scene";
import { EPHEMERIS_END_JD, EPHEMERIS_START_JD } from "./engine/ephemeris/solarSystem";
import { clamp } from "./engine/math/angles";
import { jdNow } from "./engine/time/julian";

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<NavverseScene | null>(null);
  const [jd, setJd] = useState(() => clamp(jdNow(), EPHEMERIS_START_JD + 2, EPHEMERIS_END_JD - 2));
  const [playing, setPlaying] = useState(true);
  const [daysPerSecond, setDaysPerSecond] = useState(1);
  const [focus, setFocus] = useState<BodyId>("sun");
  const [scaleMode, setScaleMode] = useState<ScaleMode>("map");
  const [tick, setTick] = useState<TickInfo | null>(null);
  const [browserOpen, setBrowserOpen] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const scene = new NavverseScene(container, {
      onTime: setJd,
      onFocus: setFocus,
      onTick: setTick,
    });
    sceneRef.current = scene;
    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setPlaying(playing);
  }, [playing]);

  useEffect(() => {
    sceneRef.current?.setDaysPerSecond(daysPerSecond);
  }, [daysPerSecond]);

  useEffect(() => {
    sceneRef.current?.setScaleMode(scaleMode);
  }, [scaleMode]);

  const seek = useCallback((nextJd: number) => {
    const clamped = clamp(nextJd, EPHEMERIS_START_JD + 1, EPHEMERIS_END_JD - 1);
    setJd(clamped);
    sceneRef.current?.setJd(clamped);
  }, []);

  const focusOn = useCallback((id: BodyId) => {
    setFocus(id);
    setBrowserOpen(false);
    sceneRef.current?.focusBody(id);
  }, []);

  const goNow = useCallback(() => {
    seek(jdNow());
  }, [seek]);

  return (
    <main className="app">
      <div ref={containerRef} className="scene" />
      <div className="hud">
        <header className="hud-top">
          <div className="brand">
            <span className="brand-mark">NAVVERSE</span>
            <span className="brand-sub">Solar System · Phase 0</span>
          </div>
          <div className="hud-actions">
            <div className="segmented" role="group" aria-label="Scale mode">
              <button
                type="button"
                className={scaleMode === "map" ? "is-active" : ""}
                onClick={() => setScaleMode("map")}
                title="Distant bodies stay visible"
              >
                Map
              </button>
              <button
                type="button"
                className={scaleMode === "true" ? "is-active" : ""}
                onClick={() => setScaleMode("true")}
                title="Physically exact sizes"
              >
                True
              </button>
            </div>
            <button type="button" className="pill" onClick={() => setBrowserOpen((open) => !open)}>
              Browse
            </button>
          </div>
        </header>

        <div className="hud-middle">
          <InfoPanel bodyId={focus} tick={tick} onSelect={focusOn} />
          {browserOpen ? (
            <BodyBrowser focus={focus} onSelect={focusOn} onClose={() => setBrowserOpen(false)} />
          ) : null}
        </div>

        <footer className="hud-bottom">
          <p className="hint">Drag to orbit · scroll or pinch to zoom · tap a name to fly there</p>
          <TimeControls
            jd={jd}
            playing={playing}
            daysPerSecond={daysPerSecond}
            onTogglePlay={() => setPlaying((value) => !value)}
            onSpeed={setDaysPerSecond}
            onSeek={seek}
            onNow={goNow}
          />
        </footer>
      </div>
    </main>
  );
}
