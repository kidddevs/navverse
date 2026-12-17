import type React from "react";
import { EPHEMERIS_END_JD, EPHEMERIS_START_JD } from "../engine/ephemeris/solarSystem";
import { dateToJd, jdToDate } from "../engine/time/julian";
import { useI18n } from "../i18n";
import { formatJdUtc } from "../lib/format";

const SPEEDS: { label: string; daysPerSecond: number }[] = [
  { label: "1 s/s", daysPerSecond: 1 / 86400 },
  { label: "1 h/s", daysPerSecond: 1 / 24 },
  { label: "1 d/s", daysPerSecond: 1 },
  { label: "1 w/s", daysPerSecond: 7 },
  { label: "1 mo/s", daysPerSecond: 30 },
  { label: "1 yr/s", daysPerSecond: 365.25 },
];
const RANGE = EPHEMERIS_END_JD - EPHEMERIS_START_JD;
const DECADES = [2000, 2010, 2020, 2030, 2040, 2050];

interface TimeControlsProps {
  jd: number;
  playing: boolean;
  daysPerSecond: number;
  onTogglePlay: () => void;
  onSpeed: (daysPerSecond: number) => void;
  onSeek: (jd: number) => void;
  onNow: () => void;
  onLive: () => void;
  onClose: () => void;
}

export function TimeControls({
  jd,
  playing,
  daysPerSecond,
  onTogglePlay,
  onSpeed,
  onSeek,
  onNow,
  onLive,
  onClose,
}: TimeControlsProps) {
  const { t, locale } = useI18n();
  const date = formatJdUtc(jd, locale);
  return (
    <div className="panel time-bar">
      <div className="time-head">
        <time dateTime={jdToDate(jd).toISOString()} aria-label={t("time.slider")}>
          {date}
        </time>
        <div className="time-head-actions">
          <button type="button" className="pill" onClick={onNow}>
            {t("time.now")}
          </button>
          <button type="button" className="pill" onClick={onLive}>
            {t("time.live")}
          </button>
          <button type="button" className="icon-button" onClick={onClose} aria-label={t("time.close")}>
            ×
          </button>
        </div>
      </div>
      <div className="time-track" style={{ "--progress": `${(((jd - EPHEMERIS_START_JD) / RANGE) * 100).toFixed(3)}%` } as React.CSSProperties}>
        <input
          className="time-slider"
          type="range"
          min={EPHEMERIS_START_JD}
          max={EPHEMERIS_END_JD}
          step={0.01}
          value={jd}
          onChange={(event) => onSeek(Number(event.target.value))}
          aria-label={t("time.slider")}
          aria-valuetext={date}
        />
        <div className="time-ticks" aria-hidden="true">
          {DECADES.map((year) => (
            <span
              key={year}
              style={{ left: `${(((dateToJd(new Date(Date.UTC(year, 0, 1))) - EPHEMERIS_START_JD) / RANGE) * 100).toFixed(3)}%` }}
            >
              {year}
            </span>
          ))}
        </div>
      </div>
      <div className="time-controls">
        <button
          type="button"
          className="play-button"
          onClick={onTogglePlay}
          aria-label={t(playing ? "time.pause" : "time.play")}
          aria-pressed={playing}
          aria-keyshortcuts="Space"
        >
          {playing ? "❚❚" : "▶"}
        </button>
        <div className="speed-chips" role="group" aria-label={t("time.speed")}>
          {SPEEDS.map((speed) => (
            <button
              key={speed.label}
              type="button"
              className={`chip${daysPerSecond === speed.daysPerSecond ? " is-active" : ""}`}
              onClick={() => onSpeed(speed.daysPerSecond)}
              aria-pressed={daysPerSecond === speed.daysPerSecond}
            >
              {speed.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
