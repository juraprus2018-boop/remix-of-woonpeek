import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { fetchProviderPage } from "./providerPage";
import { municipalCityNames } from "./cityQuery";
import { PROPERTY_LIST_COLUMNS, restoreListingImages } from "./propertyProjection";
import { findInternationalCity } from "./internationalContent";

export const internationalRentalsOptions = (slug: string) => queryOptions({
  queryKey: ["international-rentals", slug],
  staleTime: 60_000,
  queryFn: async () => {
    const city = findInternationalCity(slug);
    if (!city) throw new Error("Unknown city");
    const names = municipalCityNames(city.city) ?? [city.city];
    const cityFilter = names.map(name => `city.ilike.${name}`).join(",");
    const result = await fetchProviderPage(head => supabase.from("properties")
      .select(head ? "id" : PROPERTY_LIST_COLUMNS, { count: "exact", head })
      .eq("status", "actief").eq("listing_type", "huur").or(cityFilter), 0, 12);
    const prices: number[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase.from("properties").select("id,price")
        .eq("status", "actief").eq("listing_type", "huur").or(cityFilter)
        .order("id", { ascending: true }).range(from, from + 999);
      if (error) throw error;
      for (const row of data ?? []) if (Number(row.price) > 0) prices.push(Number(row.price));
      if (!data || data.length < 1000) break;
    }
    return {
      properties: result.properties.map(restoreListingImages), totalCount: result.totalCount,
      priceSample: prices.length,
      averageRent: prices.length ? Math.round(prices.reduce((sum, price) => sum + price, 0) / prices.length) : null,
    };
  },
});