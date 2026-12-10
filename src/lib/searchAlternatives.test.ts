import { describe, expect, it } from "vitest";
import { nearbySearchSelection, SEARCH_ALTERNATIVE_RADIUS_KM } from "./searchAlternatives";
import { searchPropertyFilters, readSearchFilters } from "./searchFilters";

describe("nearby search alternatives", () => {
  const origin = { latitude: 51.4416, longitude: 5.4697 };
  it("only returns surrounding homes within 30 km, nearest first", () => {
    expect(SEARCH_ALTERNATIVE_RADIUS_KM).toBe(30);
    const rows = [
      { city: "Helmond", latitude: 51.4793, longitude: 5.657 },
      { city: "Amsterdam", latitude: 52.3676, longitude: 4.9041 },
      { city: "Eindhoven", ...origin },
      { city: "Veldhoven", latitude: 51.418, longitude: 5.402 },
      { city: "Onbekend", latitude: null, longitude: null },
    ];
    expect(nearbySearchSelection(rows, origin, "Eindhoven").map(row => row.city)).toEqual(["Veldhoven", "Helmond"]);
  });
  it("keeps the 1000 euro budget and two-bedroom requirement when expanding location", () => {
    const filters = searchPropertyFilters(readSearchFilters(new URLSearchParams("locatie=Eindhoven&aanbod=huur&max_prijs=1000&min_kamers=2")), "");
    expect(filters).not.toHaveProperty("city");
    expect(filters.maxPrice).toBe(1000);
    expect(filters.minBedrooms).toBe(2);
    expect(filters.listingType).toBe("huur");
  });
});