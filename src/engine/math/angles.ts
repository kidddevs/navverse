export const DEG2RAD = Math.PI / 180;
export const RAD2DEG = 180 / Math.PI;
export const ARCSEC2RAD = DEG2RAD / 3600;

/** Apparent angular diameter of a sphere: 2 * atan(radius / distance), radians. */
export function angularDiameter(radius: number, distance: number): number {
  return 2 * Math.atan(radius / Math.max(distance, 1));
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizeDegrees(degrees: number): number {
  const d = degrees % 360;
  return d < 0 ? d + 360 : d;
}

export function normalizeRadians(radians: number): number {
  const r = radians % (Math.PI * 2);
  return r < 0 ? r + Math.PI * 2 : r;
}

/** Shortest signed difference a - b between two angles in radians. */
export function angleDifference(a: number, b: number): number {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}
