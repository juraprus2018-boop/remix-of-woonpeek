import { describe, expect, it } from "vitest";
import { readSearchFilters, searchPropertyFilters } from "./searchFilters";

describe("shared server and browser search rules", () => {
  it("preserves the chosen 800–1200 budget in the initial query", () => {
    const filters = readSearchFilters(new URLSearchParams("locatie=Leiden&aanbod=huur&min_prijs=800&max_prijs=1200"));
    expect(searchPropertyFilters(filters)).toEqual({ city: "Leiden", listingType: "huur", minPrice: 800, maxPrice: 1200, includeInactive: false, pageSize: 12 });
  });
  it("uses the existing three-times-income rent rule without increasing the chosen maximum", () => {
    expect(searchPropertyFilters(readSearchFilters(new URLSearchParams("inkomen=3000&max_prijs=1200")))).toMatchObject({ listingType: "huur", maxPrice: 1000 });
    expect(searchPropertyFilters(readSearchFilters(new URLSearchParams("inkomen=3000&max_prijs=900")))).toMatchObject({ maxPrice: 900 });
  });
  it("does not cap sales by rental income", () => {
    expect(searchPropertyFilters(readSearchFilters(new URLSearchParams("aanbod=koop&inkomen=3000&max_prijs=250000")))).toMatchObject({ listingType: "koop", maxPrice: 250000 });
  });
  it("ignores invalid enum and numeric filters rather than querying invalid values", () => {
    expect(readSearchFilters(new URLSearchParams("type=invalid&aanbod=invalid&min_kamers=NaN&inkomen=-100"))).toMatchObject({ propertyType: "", listingType: "", minBedrooms: undefined, grossIncome: undefined });
  });
});