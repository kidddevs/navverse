import { useCallback, useEffect, useRef, useState } from "react";
import { BodyBrowser } from "./components/BodyBrowser";
import { Switch } from "./components/Switch";
import { InfoPanel } from "./components/InfoPanel";
import { ShortcutsPanel } from "./components/ShortcutsPanel";
import { TimeControls } from "./components/TimeControls";
import { BODIES, BodyId } from "./data/bodies";
import { useI18n } from "./i18n";
import { Language, LANGUAGES } from "./i18n/catalog";
import { NavverseScene, ScaleMode, TickInfo } from "./engine/render/scene";
import { EPHEMERIS_END_JD, EPHEMERIS_START_JD } from "./engine/ephemeris/solarSystem";
import { clamp } from "./engine/math/angles";
import { jdNow } from "./engine/time/julian";
import { formatJdUtc } from "./lib/format";

const ONE_HOUR_PER_SECOND = 1 / 24;
const REAL_TIME = 1 / 86400;

export default function App() {
  const { t, locale, language, setLanguage } = useI18n();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<NavverseScene | null>(null);
  const [jd, setJd] = useState(() => clamp(jdNow(), EPHEMERIS_START_JD + 2, EPHEMERIS_END_JD - 2));
  const [playing, setPlaying] = useState(true);
  const [daysPerSecond, setDaysPerSecond] = useState(ONE_HOUR_PER_SECOND);
  const [focus, setFocus] = useState<BodyId>("sun");
  const [scaleMode, setScaleMode] = useState<ScaleMode>("map");
  const [labelsVisible, setLabelsVisible] = useState(true);
  const [orbitsVisible, setOrbitsVisible] = useState(true);
  const [twinkle, setTwinkle] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [infoOpen, setInfoOpen] = useState(true);
  const [timeOpen, setTimeOpen] = useState(true);
  const [tick, setTick] = useState<TickInfo | null>(null);
  const [browserOpen, setBrowserOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const browseRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const scene = new NavverseScene(container, {
      onTime: setJd,
      onFocus: (id) => {
        setFocus(id);
        setInfoOpen(true);
      },
      onTick: setTick,
      onClearFocus: () => {
        setInfoOpen(false);
        setAnnouncement("Free navigation. Zooming no longer follows a body.");
      },
    });
    sceneRef.current = scene;
    if (import.meta.env.DEV) {
      // Test hook: lets browser verification read shader/engine state in dev.
      (window as unknown as { __navverse?: NavverseScene }).__navverse = scene;
    }
    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setStrings({ flyTo: t("controls.flyTo"), canvas: t("canvas.label") });
  }, [t]);

  useEffect(() => {
    sceneRef.current?.setPlaying(playing);
  }, [playing]);

  useEffect(() => {
    sceneRef.current?.setDaysPerSecond(daysPerSecond);
  }, [daysPerSecond]);

  useEffect(() => {
    sceneRef.current?.setScaleMode(scaleMode);
  }, [scaleMode]);

  useEffect(() => {
    sceneRef.current?.setLabelsVisible(labelsVisible);
  }, [labelsVisible]);

  useEffect(() => {
    sceneRef.current?.setOrbitsVisible(orbitsVisible);
  }, [orbitsVisible]);

  useEffect(() => {
    sceneRef.current?.setTwinkle(twinkle);
  }, [twinkle]);

  // Debounced so dragging the slider speaks once, when the user stops.
  const timeAnnounceTimer = useRef<number | undefined>(undefined);
  const announceTime = useCallback((nextJd: number) => {
    window.clearTimeout(timeAnnounceTimer.current);
    timeAnnounceTimer.current = window.setTimeout(() => {
      setAnnouncement(t("announce.time", { date: formatJdUtc(nextJd, locale) }));
    }, 600);
  }, [t, locale]);
  useEffect(() => () => window.clearTimeout(timeAnnounceTimer.current), []);

  const seek = useCallback(
    (nextJd: number) => {
      const clamped = clamp(nextJd, EPHEMERIS_START_JD + 1, EPHEMERIS_END_JD - 1);
      setJd(clamped);
      sceneRef.current?.setJd(clamped);
      announceTime(clamped);
    },
    [announceTime],
  );

  const focusOn = useCallback((id: BodyId) => {
    setFocus(id);
    setTick(null);
    setInfoOpen(true);
    setBrowserOpen(false);
    sceneRef.current?.focusBody(id);
    setAnnouncement(t("announce.focused", { name: BODIES[id].name }));
  }, [t]);

  /** Closing the info panel releases the camera lock: zoom returns to free space. */
  const closeInfo = useCallback(() => {
    setInfoOpen(false);
    sceneRef.current?.clearFocus();
    setAnnouncement(t("announce.free"));
  }, [t]);

  const closeBrowser = useCallback(() => {
    setBrowserOpen(false);
    browseRef.current?.focus();
  }, []);

  const goNow = useCallback(() => {
    seek(jdNow());
  }, [seek]);

  /** Follow real time: now, realtime rate, running. */
  const goLive = useCallback(() => {
    seek(jdNow());
    setDaysPerSecond(REAL_TIME);
    setPlaying(true);
  }, [seek]);

  const zoomIn = useCallback(() => sceneRef.current?.zoomBy(0.6), []);
  const zoomOut = useCallback(() => sceneRef.current?.zoomBy(1 / 0.6), []);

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
        setBrowserOpen((open) => {
          if (open) browseRef.current?.focus();
          return false;
        });
        setHelpOpen(false);
        closeInfo();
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
          zoomIn();
          break;
        case "-":
        case "_":
          zoomOut();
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
  }, [seek, zoomIn, zoomOut, closeInfo]);

  const eventLabel =
    tick?.event === "solar-eclipse"
      ? t("event.solar")
      : tick?.event === "lunar-eclipse"
        ? t("event.lunar")
        : null;

  return (
    <main className="app">
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <div className="hud">
        <header className="hud-top">
          <div className="brand">
            <h1 className="brand-mark">NAVVERSE</h1>
            <span className="brand-sub">{t("brand.sub")}</span>
          </div>
          <div className="hud-actions">
            <div className="hud-cluster">
              <div className="segmented" role="group" aria-label="Scale mode">
              <button
                type="button"
                className={scaleMode === "map" ? "is-active" : ""}
                onClick={() => {
                  setScaleMode("map");
                  setAnnouncement(t("scale.map"));
                }}
                title={t("scale.map")}
                aria-pressed={scaleMode === "map"}
              >
                {t("controls.map")}
              </button>
                <button
                  type="button"
                  className={scaleMode === "true" ? "is-active" : ""}
                  onClick={() => {
                    setScaleMode("true");
                    setAnnouncement(t("scale.true"));
                  }}
                  title={t("scale.true")}
                  aria-pressed={scaleMode === "true"}
                >
                  {t("controls.true")}
                </button>
              </div>
              <button
                type="button"
                className="pill pill-icon"
                onClick={() => setHelpOpen((open) => !open)}
                aria-label={t("controls.help")}
                aria-expanded={helpOpen}
              >
                ?
              </button>
            </div>

            <div className="hud-cluster switch-cluster">
              <Switch label={t("controls.labels")} checked={labelsVisible} onChange={setLabelsVisible} />
              <Switch label={t("controls.orbits")} checked={orbitsVisible} onChange={setOrbitsVisible} />
              <Switch label={t("controls.twinkle")} checked={twinkle} onChange={setTwinkle} />
            </div>

            <div className="hud-cluster">
            <select
              className="language-select"
              value={language}
              onChange={(event) => setLanguage(event.target.value as Language)}
              aria-label={t("controls.language")}
            >
              {LANGUAGES.map((entry) => (
                <option key={entry.code} value={entry.code}>
                  {entry.code.toUpperCase()}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="pill"
              onClick={() => setInfoOpen(true)}
              aria-pressed={infoOpen}
              title="Show the info panel"
            >
              {t("controls.info")}
            </button>
            <button
              type="button"
              className="pill"
              onClick={() => setTimeOpen((open) => !open)}
              aria-pressed={timeOpen}
              title="Show or hide the time controls"
            >
              {t("controls.time")}
            </button>
            <button
              ref={browseRef}
              type="button"
              className="pill"
              onClick={() => setBrowserOpen((open) => !open)}
              aria-expanded={browserOpen}
              aria-controls="body-browser"
              aria-keyshortcuts="F"
            >
              {t("controls.browse")}
            </button>
            </div>
          </div>
        </header>

        <div className="hud-middle">
          {infoOpen ? (
            <InfoPanel bodyId={focus} tick={tick} onSelect={focusOn} onClose={closeInfo} />
          ) : null}
          {browserOpen ? (
            <BodyBrowser focus={focus} onSelect={focusOn} onClose={closeBrowser} />
          ) : null}
          {helpOpen ? <ShortcutsPanel onClose={() => setHelpOpen(false)} /> : null}
        </div>

        <footer className="hud-bottom">
          {eventLabel ? <p className="event-badge" role="status">{eventLabel}</p> : null}
          <p className="hint">{t("hint")}</p>
          {timeOpen ? (
            <TimeControls
              jd={jd}
              playing={playing}
              daysPerSecond={daysPerSecond}
              onTogglePlay={() => setPlaying((value) => !value)}
              onSpeed={setDaysPerSecond}
              onSeek={seek}
              onNow={goNow}
              onLive={goLive}
              onClose={() => setTimeOpen(false)}
            />
          ) : null}
        </footer>
      </div>

      <div ref={containerRef} className="scene" />

      <div className="zoom-controls" role="group" aria-label="Zoom">
        <button type="button" className="zoom-button" onClick={zoomIn} aria-label={t("controls.zoomIn")}>
          +
        </button>
        <button type="button" className="zoom-button" onClick={zoomOut} aria-label={t("controls.zoomOut")}>
          −
        </button>
      </div>
    </main>
  );
}
