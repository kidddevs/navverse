import { BODIES, BodyId, BodyInfo } from "../data/bodies";

/** True when a body's name or any alias contains the query (case-insensitive). */
export function bodyMatches(body: BodyInfo, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [body.name, ...(body.aliases ?? [])].some((candidate) => candidate.toLowerCase().includes(needle));
}

/** Pick a random registered body (injectable randomness for tests). */
export function randomBodyId(random: () => number = Math.random): BodyId {
  const ids = Object.keys(BODIES) as BodyId[];
  return ids[Math.min(ids.length - 1, Math.floor(random() * ids.length))];
}
