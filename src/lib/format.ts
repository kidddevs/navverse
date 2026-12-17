import { jdToDate } from "../engine/time/julian";

export const AU_M = 149_597_870_700;
export const LY_M = 9.4607304725808e15;
export const LIGHT_SPEED_M_S = 299_792_458;

export function formatDistance(meters: number): string {
  const km = meters / 1000;
  if (meters >= 0.1 * LY_M) return `${(meters / LY_M).toFixed(2)} ly`;
  if (meters >= 0.1 * AU_M) return `${(meters / AU_M).toFixed(2)} AU`;
  if (km >= 1e6) return `${(km / 1e6).toFixed(2)} million km`;
  if (km >= 1e4) return `${Math.round(km).toLocaleString("en-US")} km`;
  if (km >= 1) return `${km.toFixed(1)} km`;
  return `${Math.round(meters)} m`;
}

export function formatLightTime(meters: number): string {
  const seconds = meters / LIGHT_SPEED_M_S;
  if (seconds < 60) return `${seconds.toFixed(1)} s`;
  const minutes = seconds / 60;
  if (minutes < 60) return `${minutes.toFixed(1)} min`;
  const hours = minutes / 60;
  if (hours < 48) return `${hours.toFixed(1)} h`;
  const days = hours / 24;
  if (days < 730) return `${days.toFixed(1)} days`;
  return `${(days / 365.25).toLocaleString("en-US", { maximumFractionDigits: 0 })} years`;
}

export function formatAngularDiameter(radians: number): string {
  const arcsec = radians * (180 / Math.PI) * 3600;
  if (arcsec < 60) return `${arcsec.toFixed(1)}″`;
  const arcmin = arcsec / 60;
  if (arcmin < 60) return `${arcmin.toFixed(1)}′`;
  return `${(arcmin / 60).toFixed(2)}°`;
}

const utcFormats = new Map<string, Intl.DateTimeFormat>();

function utcFormatFor(locale: string): Intl.DateTimeFormat {
  let format = utcFormats.get(locale);
  if (!format) {
    format = new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "medium",
      timeZone: "UTC",
    });
    utcFormats.set(locale, format);
  }
  return format;
}

export function formatJdUtc(jd: number, locale = "en-GB"): string {
  return `${utcFormatFor(locale).format(jdToDate(jd))} UTC`;
}
