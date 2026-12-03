import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { citySlugToName } from "@/lib/cities";
import { fetchAllCityRentals, MIN_REPORT_SAMPLE } from "@/lib/rentalReportQueries";
import type { Database } from "@/integrations/supabase/types";

type Property = Database["public"]["Tables"]["properties"]["Row"];
export type BestOfVariant = "goedkoopste-huur" | "grootste-huur" | "beste-buurten";

/** Top-10 rentals for one exact city; source errors throw instead of rendering an empty list. */
export const bestOfPropertiesOptions = (variant: BestOfVariant, cityName: string | null) =>
  queryOptions({
    queryKey: ["best-of-properties", variant, cityName],
    queryFn: async (): Promise<Property[]> => {
      if (!cityName || variant === "beste-buurten") return [];
      const orderColumn = variant === "goedkoopste-huur" ? "price" : "surface_area";
      const { data, error } = await supabase.from("properties").select("*")
        .eq("status", "actief").eq("listing_type", "huur").ilike("city", cityName)
        .not(orderColumn, "is", null).gt(orderColumn, 0)
        .order(orderColumn, { ascending: variant === "goedkoopste-huur" }).order("id").limit(10);
      if (error) throw error;
      return (data ?? []) as Property[];
    },
    staleTime: 60_000,
  });

export type NeighborhoodRank = { name: string; total: number; huur: number; koop: number; avgPrice: number; variety: number };

export function rankNeighborhoods(rows: { neighborhood: string | null; price: number | string | null; listing_type: string | null; property_type: string | null }[]): NeighborhoodRank[] {
  const groups: Record<string, { prices: number[]; huur: number; koop: number; types: Set<string> }> = {};
  for (const row of rows) {
    const nb = (row.neighborhood ?? "").trim();
    const price = Number(row.price);
    if (nb.length < 2 || !(price > 0)) continue;
    const g = (groups[nb] ??= { prices: [], huur: 0, koop: 0, types: new Set() });
    g.prices.push(price);
    if (row.property_type) g.types.add(row.property_type);
    if (row.listing_type === "huur") g.huur++; else g.koop++;
  }
  return Object.entries(groups)
    .filter(([, g]) => g.prices.length >= 2)
    .map(([name, g]) => ({ name, total: g.prices.length, huur: g.huur, koop: g.koop,
      avgPrice: Math.round(g.prices.reduce((s, v) => s + v, 0) / g.prices.length), variety: g.types.size }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name))
    .slice(0, 10);
}

/** Ranks neighbourhoods over every active listing in the exact city (paginated, no 5000-row cap). */
export const bestOfNeighborhoodsOptions = (cityName: string | null) =>
  queryOptions({
    queryKey: ["best-of-neighborhoods", cityName],
    queryFn: async () => cityName
      ? rankNeighborhoods(await fetchAllCityRentals(cityName, "neighborhood, price, listing_type, property_type", false, null, true))
      : [],
    staleTime: 60_000,
  });

export type MarketRow = { price: number; property_type: string | null; surface_area: number | null; bedrooms: number | null };

/** Rental market monitor: all exact-city active rentals plus a separate sale count, so rent statistics never mix sales. */
export const marketMonitorOptions = (citySlug: string) =>
  queryOptions({
    queryKey: ["huurprijs-monitor", citySlug],
    queryFn: async () => {
      const cityName = citySlugToName(citySlug);
      const [rentals, koop] = await Promise.all([
        fetchAllCityRentals<MarketRow>(cityName, "price, property_type, surface_area, bedrooms"),
        supabase.from("properties").select("id", { count: "exact", head: true })
          .eq("status", "actief").eq("listing_type", "koop").ilike("city", cityName),
      ]);
      if (koop.error) throw koop.error;
      return { rentals: rentals.filter((p) => Number(p.price) > 0), koopCount: koop.count ?? 0 };
    },
  });

export type CbsData = {
  period?: string; city_name?: string; inhabitants?: number; men?: number; women?: number;
  age_0_15?: number; age_15_25?: number; age_25_45?: number; age_45_65?: number; age_65_plus?: number;
  avg_household_size?: number; households?: number; single_households?: number; population_density?: number;
  area_km2?: number; avg_income?: number; avg_house_value?: number; housing_stock?: number;
};

/** CBS city figures plus the exact-city active listing count; failures throw so they are never shown as zero. */
export const cityStatsOptions = (citySlug: string) =>
  queryOptions({
    queryKey: ["city-stats", citySlug],
    queryFn: async () => {
      const cityName = citySlugToName(citySlug);
      const [cbs, count] = await Promise.all([
        supabase.functions.invoke("fetch-cbs-stats", { body: { city: cityName } }),
        supabase.from("properties").select("id", { count: "exact", head: true }).ilike("city", cityName).eq("status", "actief"),
      ]);
      if (cbs.error) throw cbs.error;
      const body = cbs.data as (CbsData & { error?: string }) | null;
      if (!body || body.error) throw new Error(body?.error ?? "Geen CBS-gegevens");
      if (count.error) throw count.error;
      return { cbs: body as CbsData, propertyCount: count.count ?? 0 };
    },
    retry: 1,
    staleTime: 6 * 60 * 60_000,
  });

/** Indexing: top lists and the market monitor need a real sample; CBS pages need real CBS figures. */
export const isBestOfIndexable = (variant: BestOfVariant, itemCount: number) =>
  variant === "beste-buurten" ? itemCount >= 3 : itemCount >= MIN_REPORT_SAMPLE;
export const isMarketIndexable = (rentalCount: number) => rentalCount >= MIN_REPORT_SAMPLE;
