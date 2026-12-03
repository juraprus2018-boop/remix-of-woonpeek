import { describe, expect, it } from "vitest";
import { countRentals, MIN_INDEXABLE_RENTALS } from "@/lib/neighborhoodQueries";

describe("lokale indexatieregel", () => {
  it("telt alleen actieve huurwoningen en vereist er minstens 6", () => {
    const rows = [...Array(5).fill({ listing_type: "huur" }), { listing_type: "koop" }, { listing_type: "koop" }];
    expect(countRentals(rows)).toBe(5);
    expect(countRentals(rows) >= MIN_INDEXABLE_RENTALS).toBe(false);
    expect(countRentals([...rows, { listing_type: "huur" }]) >= MIN_INDEXABLE_RENTALS).toBe(true);
  });
});
