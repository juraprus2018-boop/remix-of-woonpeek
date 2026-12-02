import type { QueryClient } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";
import { infinitePropertiesOptions, propertiesOptions } from "@/hooks/useProperties";
import { getValidCityName } from "./dutchCities";
import { citySlugToName } from "./cities";
import { parseLandingFilter } from "./landingFilters";
import type { Database } from "@/integrations/supabase/types";

type ListingType = "huur" | "koop";
type PropertyType = Database["public"]["Enums"]["property_type"];

export async function prefetchListingPage(queryClient: QueryClient, listingType: ListingType, citySlug?: string) {
  const city = citySlug ? getValidCityName(citySlug) : undefined;
  if (citySlug && !city) throw notFound();
  await queryClient.ensureInfiniteQueryData(infinitePropertiesOptions({ listingType, ...(city ? { city } : {}), pageSize: 50 }));
}

export async function prefetchTypePage(queryClient: QueryClient, propertyType: PropertyType) {
  await queryClient.ensureInfiniteQueryData(infinitePropertiesOptions({ propertyType, pageSize: 50 }));
}

export async function prefetchFilteredPage(queryClient: QueryClient, listingType: ListingType, citySlug: string, filter: string) {
  if (!getValidCityName(citySlug)) throw notFound();
  const parsed = parseLandingFilter(filter);
  if (!parsed.valid) throw notFound();
  await queryClient.ensureQueryData(propertiesOptions({
    city: citySlugToName(citySlug), listingType, disablePagination: true,
    ...(parsed.maxPrice !== undefined ? { maxPrice: parsed.maxPrice } : {}),
    ...(parsed.minBedrooms !== undefined ? { minBedrooms: parsed.minBedrooms } : {}),
    ...(parsed.textMatch ? { textMatch: parsed.textMatch } : {}),
    ...(parsed.typeFromFilter ? { propertyType: parsed.typeFromFilter } : {}),
  }));
}