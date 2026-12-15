export type ProviderGroup = 0 | 1 | 2;
export type ListingSort = "newest" | "price_asc" | "price_desc";
export interface OrderedListing {
  id: string;
  source_site?: string | null;
  provider_priority?: number | null;
  price?: number | null;
  created_at?: string | null;
}

export const preferredProviders = ["huurzone.nl", "huurwoningen.nl"] as const;

export function providerGroup(source: string | null | undefined): ProviderGroup {
  const normalized = source?.trim().toLowerCase();
  return normalized === preferredProviders[0] ? 0 : normalized === preferredProviders[1] ? 1 : 2;
}

/** Locate only the requested global page, without loading preceding listings. */
export function providerPageSlots(counts: readonly number[], offset: number, limit: number) {
  const first = counts[0] ?? 0;
  const second = counts[1] ?? 0;
  const total = first + second + (counts[2] ?? 0);
  const paired = Math.min(first, second) * 2;
  const slots: { group: ProviderGroup; index: number }[] = [];
  for (let position = offset; position < Math.min(total, offset + limit); position++) {
    if (position < paired) {
      slots.push({ group: position % 2 === 0 ? 0 : 1, index: Math.floor(position / 2) });
    } else if (position < first + second) {
      slots.push({ group: first > second ? 0 : 1, index: Math.min(first, second) + position - paired });
    } else {
      slots.push({ group: 2, index: position - first - second });
    }
  }
  return slots;
}

export function orderProviderListings<T extends OrderedListing>(rows: T[], sort: ListingSort = "newest"): T[] {
  const groups: [T[], T[], T[]] = [[], [], []];
  for (const row of rows) groups[providerGroup(row.source_site)].push(row);
  for (const group of groups) group.sort((a, b) => {
    const priority = providerGroup(a.source_site) === 2 ? (a.provider_priority ?? 999) - (b.provider_priority ?? 999) : 0;
    if (priority) return priority;
    const difference = sort === "newest"
      ? (Date.parse(b.created_at ?? "") || 0) - (Date.parse(a.created_at ?? "") || 0)
      : (a.price ?? 0) - (b.price ?? 0);
    return (sort === "price_desc" ? -difference : difference) || a.id.localeCompare(b.id);
  });
  return providerPageSlots(groups.map(group => group.length), 0, rows.length).flatMap(slot => {
    const row = groups[slot.group][slot.index];
    return row ? [row] : [];
  });
}