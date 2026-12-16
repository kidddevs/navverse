import { BodyInfo } from "../data/bodies";

/** True when a body's name or any alias contains the query (case-insensitive). */
export function bodyMatches(body: BodyInfo, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [body.name, ...(body.aliases ?? [])].some((candidate) => candidate.toLowerCase().includes(needle));
}
