import { describe, expect, it } from "vitest";
import { facetCountRequests } from "./facetCounts";

describe("filter counts use every applied filter", () => {
  const search = { city: "Amsterdam", propertyType: "appartement", listingType: "huur", maxPrice: 1500, minBedrooms: 2 };
  const requests = facetCountRequests(search);
  const find = (group: string, key: string) => requests.find(request => request.group === group && request.key === key)?.filters;

  it("counts the chosen option with exactly the filters of the result list", () => {
    expect(find("bedroomCounts", "2")).toEqual(search);
    expect(find("propertyTypes", "appartement")).toEqual(search);
    expect(find("priceOptions", "1500")).toEqual(search);
  });
  it("replaces only its own filter for the other options", () => {
    expect(find("propertyTypes", "huis")).toEqual({ ...search, propertyType: "huis" });
    expect(find("bedroomCounts", "3")).toEqual({ ...search, minBedrooms: 3 });
    expect(find("surfaceRanges", "50")).toEqual({ ...search, minSurface: 50 });
  });
});
