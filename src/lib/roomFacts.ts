export interface RoomSource { bedrooms?: number | null; rooms?: number | null; source_site?: string | null }
export type RoomFact = { count: number; kind: "bedrooms" | "rooms" };

/**
 * State only what the advertiser stated. A feed listing counts as bedrooms once the importer
 * stored its room total beside it; older feed rows hold a room total in the bedrooms field.
 */
export function roomFact(p: RoomSource): RoomFact | null {
  const bedrooms = Number(p.bedrooms) > 0 ? Number(p.bedrooms) : null;
  const rooms = Number(p.rooms) > 0 ? Number(p.rooms) : null;
  const confirmed = (p.rooms !== null && p.rooms !== undefined) || !p.source_site;
  if (bedrooms !== null && confirmed) return { count: bedrooms, kind: "bedrooms" };
  const total = rooms ?? bedrooms;
  return total === null ? null : { count: total, kind: "rooms" };
}

export function roomLabel(p: RoomSource): string | null {
  const fact = roomFact(p);
  if (!fact) return null;
  const word = fact.kind === "bedrooms" ? "slaapkamer" : "kamer";
  return `${fact.count} ${word}${fact.count === 1 ? "" : "s"}`;
}
