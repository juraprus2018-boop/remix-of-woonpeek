export const FACET_PROPERTY_TYPES = ["appartement", "huis", "studio", "kamer", "vakantiehuis"] as const;
export const FACET_LISTING_TYPES = ["huur", "koop"] as const;
export const FACET_BEDROOMS = [1, 2, 3, 4] as const;
export const FACET_SURFACES = [25, 50, 75, 100] as const;
export const FACET_PRICES = [750, 1000, 1250, 1500, 2000, 2500, 3000, 4000, 5000] as const;

export interface FacetSelection {
  city?: string;
  propertyType?: string;
  listingType?: string;
  minPrice?: number;
  maxPrice?: number;
  minBedrooms?: number;
  minSurface?: number;
  includeInactive?: boolean;
}
export type FacetGroup = "propertyTypes" | "listingTypes" | "bedroomCounts" | "surfaceRanges" | "priceOptions";
export interface FacetRequest { group: FacetGroup; key: string; filters: FacetSelection }

const without = (selection: FacetSelection, key: keyof FacetSelection): FacetSelection => {
  const { [key]: _own, ...rest } = selection;
  return rest;
};
const clean = (selection: FacetSelection): FacetSelection =>
  Object.fromEntries(Object.entries(selection).filter(([, value]) => value !== undefined && value !== "" && value !== false)) as FacetSelection;

/**
 * Every option is counted in the database with all other chosen filters applied,
 * so the number beside an option equals the result total after choosing it.
 */
export function facetCountRequests(selection: FacetSelection): FacetRequest[] {
  const base = clean(selection);
  return [
    ...FACET_PROPERTY_TYPES.map((value): FacetRequest => ({ group: "propertyTypes", key: value, filters: { ...without(base, "propertyType"), propertyType: value } })),
    ...FACET_LISTING_TYPES.map((value): FacetRequest => ({ group: "listingTypes", key: value, filters: { ...without(base, "listingType"), listingType: value } })),
    ...FACET_BEDROOMS.map((value): FacetRequest => ({ group: "bedroomCounts", key: String(value), filters: { ...without(base, "minBedrooms"), minBedrooms: value } })),
    ...FACET_SURFACES.map((value): FacetRequest => ({ group: "surfaceRanges", key: String(value), filters: { ...without(base, "minSurface"), minSurface: value } })),
    ...FACET_PRICES.map((value): FacetRequest => ({ group: "priceOptions", key: String(value), filters: { ...without(base, "maxPrice"), maxPrice: value } })),
  ];
}
