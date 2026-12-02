import type { QueryClient } from "@tanstack/react-query";
import { infinitePropertiesOptions, searchCityNamesOptions } from "@/hooks/useProperties";
import { readSearchFilters, searchPropertyFilters } from "./searchFilters";
import { matchCity } from "./fuzzyCity";

export async function prefetchSearchPage(queryClient: QueryClient, search: string) {
  const filters = readSearchFilters(new URLSearchParams(search));
  const cities = await queryClient.ensureQueryData(searchCityNamesOptions());
  const city = (filters.city && matchCity(filters.city, cities)) || filters.city;
  await queryClient.ensureInfiniteQueryData(infinitePropertiesOptions(searchPropertyFilters(filters, city)));
}