import type { SearchFilterValues } from "@/components/search/SearchFilters";
import { readSearchBudget } from "./searchBudget";

const TYPES = ["appartement", "huis", "studio", "kamer", "vakantiehuis"] as const;
const positive = (value: string | null) => {
  if (!value?.trim()) return undefined;
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : undefined;
};

/** One URL parser for the server's first page and the interactive search. */
export function readSearchFilters(params: URLSearchParams): SearchFilterValues {
  const type = params.get("type");
  const budget = readSearchBudget(params);
  return {
    city: params.get("locatie")?.trim() || "",
    propertyType: TYPES.find(value => value === type) ?? "",
    listingType: params.get("aanbod") === "huur" ? "huur" : params.get("aanbod") === "koop" ? "koop" : "",
    ...(budget.minPrice !== undefined ? { minPrice: budget.minPrice } : {}),
    maxPrice: budget.maxPrice,
    minBedrooms: positive(params.get("min_kamers")),
    minSurface: undefined,
    includeInactive: false,
    grossIncome: positive(params.get("inkomen")),
  };
}

export function searchPropertyFilters(filters: SearchFilterValues, city = filters.city) {
  const incomeCap = filters.grossIncome && filters.listingType !== "koop"
    ? Math.floor(filters.grossIncome / 3) : undefined;
  const maximum = incomeCap !== undefined ? Math.min(filters.maxPrice ?? Infinity, incomeCap) : filters.maxPrice;
  return {
    ...(city ? { city } : {}),
    ...(filters.propertyType ? { propertyType: filters.propertyType } : {}),
    ...(filters.listingType ? { listingType: filters.listingType } : incomeCap !== undefined ? { listingType: "huur" as const } : {}),
    ...(maximum !== undefined ? { maxPrice: maximum } : {}),
    ...(filters.minPrice !== undefined ? { minPrice: filters.minPrice } : {}),
    ...(filters.minBedrooms !== undefined ? { minBedrooms: filters.minBedrooms } : {}),
    ...(filters.minSurface !== undefined ? { minSurface: filters.minSurface } : {}),
    includeInactive: filters.includeInactive,
    pageSize: 12,
  };
}