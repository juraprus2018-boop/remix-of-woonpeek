import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { fetchProviderPage } from "@/lib/providerPage";
import { PROPERTY_LIST_COLUMNS, restoreListingImages } from "@/lib/propertyProjection";
import { citySlugToName } from "@/lib/cities";

export const slugToName = (slug: string) =>
  slug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());

export const neighborhoodPropertiesOptions = (citySlug: string, neighborhoodSlug: string) =>
  queryOptions({
    queryKey: ["neighborhood-properties", citySlug, neighborhoodSlug],
    queryFn: async () => {
      const cityName = citySlugToName(citySlug);
      const neighborhoodName = slugToName(neighborhoodSlug);
      const result = await fetchProviderPage((head) => supabase.from("properties")
        .select(head ? "id" : PROPERTY_LIST_COLUMNS, { count: "exact", head })
        .eq("status", "actief").ilike("city", `%${cityName}%`).ilike("neighborhood", `%${neighborhoodName}%`), 0, 100);
      return { properties: result.properties.map(restoreListingImages), totalCount: result.totalCount };
    },
  });

export const cityNeighborhoodsOptions = (citySlug: string, neighborhoodSlug: string) =>
  queryOptions({
    queryKey: ["city-neighborhoods", citySlug, neighborhoodSlug],
    queryFn: async () => {
      const cityName = citySlugToName(citySlug);
      const neighborhoodName = slugToName(neighborhoodSlug);
      const { data, error } = await supabase
        .from("properties")
        .select("neighborhood")
        .eq("status", "actief")
        .ilike("city", `%${cityName}%`)
        .not("neighborhood", "is", null)
        .limit(5000);
      if (error) throw error;
      const counts: Record<string, number> = {};
      for (const row of data || []) {
        if (row.neighborhood) counts[row.neighborhood] = (counts[row.neighborhood] || 0) + 1;
      }
      return Object.entries(counts)
        .filter(([name]) => name.toLowerCase() !== neighborhoodName.toLowerCase())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 12)
        .map(([name, count]) => ({ name, count, slug: name.trim().toLowerCase().replace(/\s+/g, "-") }));
    },
  });

/** Indexing rule: a local page is indexable only with at least 6 active rentals. */
export const MIN_INDEXABLE_RENTALS = 6;
export const countRentals = (rows: { listing_type?: string | null }[]) =>
  rows.filter((r) => r.listing_type === "huur").length;
