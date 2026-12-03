import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { citySlugToName } from "@/lib/cities";

const PAGE = 1000;

/** Reads every active rental row for one exact city in pages, so reports never silently stop at 1000 rows. */
export async function fetchAllCityRentals<T>(cityName: string, columns: string, onlyWithLocation = false, listingType: "huur" | null = "huur", onlyWithNeighborhood = false): Promise<T[]> {
  const page = async (offset: number) => {
    let q = supabase.from("properties").select(columns, { count: "exact" })
      .eq("status", "actief").ilike("city", cityName);
    if (listingType) q = q.eq("listing_type", listingType);
    if (onlyWithNeighborhood) q = q.not("neighborhood", "is", null);
    if (onlyWithLocation) q = q.not("postal_code", "is", null).not("latitude", "is", null).not("longitude", "is", null);
    const { data, error, count } = await q.order("id", { ascending: true }).range(offset, offset + PAGE - 1);
    if (error) throw error;
    return { rows: (data ?? []) as unknown as T[], count: count ?? 0 };
  };
  const first = await page(0);
  const rows = [...first.rows];
  for (let offset = PAGE; offset < first.count; offset += PAGE) rows.push(...(await page(offset)).rows);
  return rows;
}

export const rentIndexSnapshotsOptions = (citySlug: string) =>
  queryOptions({
    queryKey: ["rent-index", citySlug],
    queryFn: async () => {
      const { data, error } = await supabase.from("rent_index_snapshots").select("*")
        .eq("city_slug", citySlug).order("snapshot_month", { ascending: true }).limit(36);
      if (error) throw error;
      return data ?? [];
    },
  });

export type LiveRentStats = { avg: number; median: number; min: number; max: number; sample: number; ppm2: number | null };

export function calculateLiveRentStats(rows: { price: number | string | null; surface_area: number | null }[]): LiveRentStats | null {
  const prices = rows.map((p) => Number(p.price)).filter((n) => n > 0).sort((a, b) => a - b);
  if (!prices.length) return null;
  const m2 = rows.filter((p) => p.surface_area && Number(p.price) > 0).map((p) => Number(p.price) / (p.surface_area as number));
  return {
    avg: Math.round(prices.reduce((s, n) => s + n, 0) / prices.length),
    median: prices[Math.floor(prices.length / 2)] ?? 0,
    min: prices[0] ?? 0,
    max: prices[prices.length - 1] ?? 0,
    sample: prices.length,
    ppm2: m2.length ? Math.round(m2.reduce((s, n) => s + n, 0) / m2.length) : null,
  };
}

export const rentIndexLiveOptions = (citySlug: string) =>
  queryOptions({
    queryKey: ["rent-index-live", citySlug],
    queryFn: async () => calculateLiveRentStats(
      await fetchAllCityRentals<{ price: number; surface_area: number | null }>(citySlugToName(citySlug), "price, surface_area"),
    ),
  });

export type HeatmapRow = { price: number; postal_code: string | null; latitude: number | null; longitude: number | null; surface_area: number | null; listing_type: string };

export const heatmapPropertiesOptions = (citySlug: string) =>
  queryOptions({
    queryKey: ["heatmap-properties", citySlug],
    queryFn: () => fetchAllCityRentals<HeatmapRow>(citySlugToName(citySlug),
      "price, postal_code, latitude, longitude, surface_area, listing_type", true),
  });

/** Indexing rules: a report needs at least 6 rentals; a heatmap also needs one postcode with at least 3 prices. */
export const MIN_REPORT_SAMPLE = 6;
export const isRentIndexIndexable = (sample: number) => sample >= MIN_REPORT_SAMPLE;
export const isHeatmapIndexable = (postcodeCounts: number[]) =>
  postcodeCounts.reduce((s, n) => s + n, 0) >= MIN_REPORT_SAMPLE && postcodeCounts.some((n) => n >= 3);
