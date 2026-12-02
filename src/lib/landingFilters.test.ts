import { describe, expect, it } from "vitest";
import { parseLandingFilter } from "./landingFilters";

describe("shared landing-page filters", () => {
  it("keeps the actual budget and property type in both loader and page", () => {
    expect(parseLandingFilter("onder-1000").maxPrice).toBe(1000);
    expect(parseLandingFilter("appartement").typeFromFilter).toBe("appartement");
  });
  it("preserves bedroom minimums and supported feature searches", () => {
    expect(parseLandingFilter("2-slaapkamers").minBedrooms).toBe(2);
    expect(parseLandingFilter("met-tuin").textMatch).toBe("tuin");
  });
  it("rejects unknown filters rather than returning an unfiltered indexable page", () => {
    expect(parseLandingFilter("niet-bestaand-filter").valid).toBe(false);
    expect(parseLandingFilter("onder-0").valid).toBe(false);
  });
});