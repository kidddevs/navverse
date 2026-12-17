import { EPHEMERIS_END_JD, EPHEMERIS_START_JD } from "../engine/ephemeris/solarSystem";
import { jdToDate } from "../engine/time/julian";
import { formatJdUtc } from "../lib/format";

const SPEEDS: { label: string; daysPerSecond: number }[] = [
  { label: "1 s/s", daysPerSecond: 1 / 86400 },
  { label: "1 h/s", daysPerSecond: 1 / 24 },
  { label: "1 d/s", daysPerSecond: 1 },
  { label: "1 w/s", daysPerSecond: 7 },
  { label: "1 mo/s", daysPerSecond: 30 },
  { label: "1 yr/s", daysPerSecond: 365.25 },
];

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
  return (
    <div className="panel time-bar">
      <div className="time-head">
        <time dateTime={jdToDate(jd).toISOString()} aria-label="Simulated time">
          {formatJdUtc(jd)}
        </time>
        <div className="time-head-actions">
          <button type="button" className="pill" onClick={onNow} title="Jump to the current time">
            Now
          </button>
          <button type="button" className="pill" onClick={onLive} title="Follow real time">
            Live
          </button>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close time controls">
            ×
          </button>
        </div>
      </div>
      <input
        className="time-slider"
        type="range"
        min={EPHEMERIS_START_JD}
        max={EPHEMERIS_END_JD}
        step={0.01}
        value={jd}
        onChange={(event) => onSeek(Number(event.target.value))}
        aria-label="Simulated date"
        aria-valuetext={formatJdUtc(jd)}
      />
      <div className="time-controls">
        <button
          type="button"
          className="play-button"
          onClick={onTogglePlay}
          aria-label={playing ? "Pause time" : "Play time"}
          aria-pressed={playing}
          aria-keyshortcuts="Space"
        >
          {playing ? "❚❚" : "▶"}
        </button>
        <div className="speed-chips" role="group" aria-label="Time speed">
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
