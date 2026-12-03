import { describe, expect, it } from "vitest";
import { isBestOfIndexable, isMarketIndexable, rankNeighborhoods } from "@/lib/cityReportQueries";

describe("city report rules", () => {
  it("indexes top lists and market only with a real sample", () => {
    expect(isBestOfIndexable("goedkoopste-huur", 5)).toBe(false);
    expect(isBestOfIndexable("goedkoopste-huur", 6)).toBe(true);
    expect(isBestOfIndexable("beste-buurten", 2)).toBe(false);
    expect(isMarketIndexable(5)).toBe(false);
    expect(isMarketIndexable(6)).toBe(true);
  });
  it("ranks neighbourhoods with at least two priced listings", () => {
    const r = rankNeighborhoods([
      { neighborhood: "Noord", price: 1000, listing_type: "huur", property_type: "appartement" },
      { neighborhood: "Noord", price: 2000, listing_type: "koop", property_type: "huis" },
      { neighborhood: "Zuid", price: 900, listing_type: "huur", property_type: null },
      { neighborhood: "Zuid", price: 0, listing_type: "huur", property_type: null },
    ]);
    expect(r).toEqual([{ name: "Noord", total: 2, huur: 1, koop: 1, avgPrice: 1500, variety: 2 }]);
  });
});
