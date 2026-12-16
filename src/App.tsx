import { useCallback, useEffect, useRef, useState } from "react";
import { BodyBrowser } from "./components/BodyBrowser";
import { InfoPanel } from "./components/InfoPanel";
import { ShortcutsPanel } from "./components/ShortcutsPanel";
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
  const [helpOpen, setHelpOpen] = useState(false);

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
    setTick(null);
    setBrowserOpen(false);
    sceneRef.current?.focusBody(id);
  }, []);

  const goNow = useCallback(() => {
    seek(jdNow());
  }, [seek]);

  // Keyboard navigation. jd lives in a ref so the listener isn't re-bound every tick.
  const jdRef = useRef(jd);
  jdRef.current = jd;
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        !!target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
      if (event.key === "Escape") {
        setBrowserOpen(false);
        setHelpOpen(false);
        return;
      }
      if (typing) return;
      switch (event.key) {
        case " ":
          event.preventDefault();
          setPlaying((value) => !value);
          break;
        case "ArrowLeft":
          event.preventDefault();
          seek(jdRef.current - (event.shiftKey ? 30 : 1));
          break;
        case "ArrowRight":
          event.preventDefault();
          seek(jdRef.current + (event.shiftKey ? 30 : 1));
          break;
        case "+":
        case "=":
          sceneRef.current?.zoomBy(0.72);
          break;
        case "-":
        case "_":
          sceneRef.current?.zoomBy(1.38);
          break;
        case "f":
        case "F":
          setBrowserOpen(true);
          break;
        case "?":
          setHelpOpen((value) => !value);
          break;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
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
                aria-pressed={scaleMode === "map"}
              >
                Map
              </button>
              <button
                type="button"
                className={scaleMode === "true" ? "is-active" : ""}
                onClick={() => setScaleMode("true")}
                title="Physically exact sizes"
                aria-pressed={scaleMode === "true"}
              >
                True
              </button>
            </div>
            <button
              type="button"
              className="pill"
              onClick={() => setBrowserOpen((open) => !open)}
              aria-expanded={browserOpen}
              aria-controls="body-browser"
            >
              Browse
            </button>
            <button
              type="button"
              className="pill pill-icon"
              onClick={() => setHelpOpen((open) => !open)}
              aria-label="Keyboard shortcuts"
              aria-expanded={helpOpen}
            >
              ?
            </button>
          </div>
        </header>

        <div className="hud-middle">
          <InfoPanel bodyId={focus} tick={tick} onSelect={focusOn} />
          {browserOpen ? (
            <BodyBrowser focus={focus} onSelect={focusOn} onClose={() => setBrowserOpen(false)} />
          ) : null}
          {helpOpen ? <ShortcutsPanel onClose={() => setHelpOpen(false)} /> : null}
        </div>

        <footer className="hud-bottom">
          <p className="hint">Drag to orbit · scroll or pinch to zoom · tap a name to fly there · press ? for keys</p>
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
