/**
 * Time utilities. Julian days are the currency of the engine:
 * - the app clock is UTC,
 * - ephemerides are Tabular Barycentric Dynamical Time (TDB ~ TT),
 * - we bridge them here, explicitly, instead of hiding the difference.
 */

export const J2000_JD = 2451545.0;
export const UNIX_EPOCH_JD = 2440587.5;

/** TT - UTC in seconds (TT - TAI = 32.184 s, TAI - UTC = 37 s since 2017). */
export const TT_MINUS_UTC_SECONDS = 69.184;

export function dateToJd(date: Date): number {
  return date.getTime() / 86_400_000 + UNIX_EPOCH_JD;
}

export function jdToDate(jd: number): Date {
  return new Date((jd - UNIX_EPOCH_JD) * 86_400_000);
}

export function jdNow(): number {
  return dateToJd(new Date());
}

/** Julian centuries of 36525 days since J2000.0. */
export function centuriesSinceJ2000(jd: number): number {
  return (jd - J2000_JD) / 36525;
}

/** Convert a UTC Julian day to the TT/TDB timescale used by ephemerides. */
export function jdUtcToTt(jdUtc: number): number {
  return jdUtc + TT_MINUS_UTC_SECONDS / 86_400;
}
