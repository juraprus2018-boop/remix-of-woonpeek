import type { PropertyListRow } from "./propertyProjection";
import { providerPageSlots, preferredProviders, type ProviderGroup, type ListingSort } from "./providerOrder";

// The factory always creates a fresh filtered query; counts and pages share identical filters and RLS.
export async function fetchProviderPage(
  createQuery: (head: boolean) => any,
  offset: number,
  limit: number,
  sort: ListingSort = "newest",
) {
  const scopedQuery = (group: ProviderGroup, head: boolean) => {
    const query = createQuery(head);
    if (group === 0 || group === 1) return query.ilike("source_site", preferredProviders[group]);
    return query.or("source_site.is.null,and(source_site.not.ilike.huurzone.nl,source_site.not.ilike.huurwoningen.nl)");
  };
  const groups = [0, 1, 2] as const;
  const counts = await Promise.all(groups.map(async group => {
    const { count, error } = await scopedQuery(group, true);
    if (error) throw error;
    return count ?? 0;
  }));
  const slots = providerPageSlots(counts, offset, limit);
  const rows = await Promise.all(groups.map(async group => {
    const indices = slots.filter(slot => slot.group === group).map(slot => slot.index);
    const from = indices[0];
    const to = indices[indices.length - 1];
    if (from === undefined || to === undefined) return { from: 0, data: [] as PropertyListRow[] };
    let query = scopedQuery(group, false);
    if (group === 2) query = query.order("provider_priority", { ascending: true });
    query = query.order(sort === "newest" ? "created_at" : "price", { ascending: sort === "price_asc" })
      .order("id", { ascending: true }).range(from, to);
    const { data, error } = await query;
    if (error) throw error;
    return { from, data: (data ?? []) as PropertyListRow[] };
  }));
  return {
    properties: slots.flatMap(slot => {
      const result = rows[slot.group];
      const row = result?.data[slot.index - result.from];
      return row ? [row] : [];
    }),
    totalCount: counts.reduce((sum, count) => sum + count, 0),
  };
}