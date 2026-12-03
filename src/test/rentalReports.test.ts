import { describe, expect, it } from "vitest";
import { calculateLiveRentStats, isHeatmapIndexable, isRentIndexIndexable } from "@/lib/rentalReportQueries";

describe("huurrapporten", () => {
  it("indexeert de huurprijs-index pas vanaf 6 huurwoningen", () => {
    expect(isRentIndexIndexable(5)).toBe(false);
    expect(isRentIndexIndexable(6)).toBe(true);
  });
  it("heatmap vereist 6 woningen en een postcode met minstens 3 prijzen", () => {
    expect(isHeatmapIndexable([2, 2, 2])).toBe(false);
    expect(isHeatmapIndexable([3, 2, 1])).toBe(true);
    expect(isHeatmapIndexable([3])).toBe(false);
  });
  it("geeft geen prijs bij een lege steekproef", () => {
    expect(calculateLiveRentStats([])).toBeNull();
    expect(calculateLiveRentStats([{ price: 1000, surface_area: 50 }, { price: 2000, surface_area: null }])?.avg).toBe(1500);
  });
});
