// Copy of src/lib/roomFacts.ts (roomLabel): keep both in step.
export function roomLabel(p: { bedrooms?: number | null; rooms?: number | null; source_site?: string | null }): string | null {
  const bedrooms = Number(p.bedrooms) > 0 ? Number(p.bedrooms) : null;
  const rooms = Number(p.rooms) > 0 ? Number(p.rooms) : null;
  const confirmed = (p.rooms !== null && p.rooms !== undefined) || !p.source_site;
  const kind = bedrooms !== null && confirmed ? "slaapkamer" : "kamer";
  const count = kind === "slaapkamer" ? bedrooms : rooms ?? bedrooms;
  return count ? `${count} ${kind}${count === 1 ? "" : "s"}` : null;
}
