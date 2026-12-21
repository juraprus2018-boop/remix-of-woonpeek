import { describe, expect, it } from "vitest";
import { parseNaturalSearch } from "./naturalSearch";

const cities = ["Utrecht", "Amsterdam", "Den Haag"];

describe("natural language search", () => {
  it("reads type, city, budget and rooms", () => {
    const r = parseNaturalSearch("appartement in Utrecht onder 1.200 met 2 kamers", cities);
    expect(r).toMatchObject({ propertyType: "appartement", city: "Utrecht", maxPrice: 1200, minBedrooms: 2, structured: true });
  });
  it("treats a plain city name as a place only", () => {
    expect(parseNaturalSearch("amsterdam", cities)).toMatchObject({ city: "Amsterdam", structured: false });
  });
  it("reads the common word woning without paid AI extraction", () => {
    expect(parseNaturalSearch("Ik zoek een woning in Eindhoven met 2 slaapkamers", ["Eindhoven"]))
      .toMatchObject({ city: "Eindhoven", minBedrooms: 2, remaining: "" });
  });
  it("does not invent a city", () => {
    expect(parseNaturalSearch("huis te koop tussen 300000 en 400000", cities)).toMatchObject({ listingType: "koop", minPrice: 300000, maxPrice: 400000 });
    expect(parseNaturalSearch("huis te koop tussen 300000 en 400000", cities).city).toBeUndefined();
  });
});

import { mergeNaturalSearch, naturalSearchParams } from "./naturalSearch";
import { readSearchFilters, searchPropertyFilters } from "./searchFilters";
import { decodeAiSearch } from "./naturalSearchAi";
import { SearchAiLimit } from "./naturalSearchLimit";

describe("submitted housing wishes", () => {
  it("reads the user's Zwolle example without AI", () => {
    const parsed = parseNaturalSearch("appartment Zwolle 2 kamers onder 1000 euro", ["Zwolle", ...cities]);
    expect(parsed).toMatchObject({ city: "Zwolle", propertyType: "appartement", minBedrooms: 2, maxPrice: 1000, remaining: "" });
    expect(searchPropertyFilters(readSearchFilters(naturalSearchParams(parsed)))).toMatchObject({ city: "Zwolle", propertyType: "appartement", listingType: "huur", minBedrooms: 2, maxPrice: 1000 });
  });
  it("keeps both explicit price bounds in shared URLs", () => {
    const parsed = parseNaturalSearch("appartement in Zwolle tussen 800 en 1000 euro", ["Zwolle"]);
    const params = naturalSearchParams(parsed);
    expect(params.get("min_prijs")).toBe("800");
    expect(params.get("max_prijs")).toBe("1000");
    expect(searchPropertyFilters(readSearchFilters(params))).toMatchObject({ minPrice: 800, maxPrice: 1000 });
  });
  it("does not allow AI to broaden the 1000 euro budget", () => {
    const local = parseNaturalSearch("appartement Zwolle onder 1000 euro met balkon", ["Zwolle"]);
    const merged = mergeNaturalSearch(local, { city: "Amsterdam", maxPrice: 1500, structured: true }, ["Zwolle", "Amsterdam"]);
    expect(merged.maxPrice).toBe(1000);
    expect(merged.city).toBe("Zwolle");
    expect(local.remaining).toBe("balkon");
  });
  it("does not silently turn a requested balcony into an applied filter", () => {
    const result = decodeAiSearch({ city: "Zwolle", propertyType: "appartement", listingType: null, minPrice: null, maxPrice: 1000, minBedrooms: null, unsupported: ["balkon"] });
    expect(result.unsupported).toEqual(["balkon"]);
    expect(result.parsed).not.toHaveProperty("balcony");
  });
  it("does not guess a price for affordable", () => {
    const parsed = parseNaturalSearch("betaalbaar appartement in Zwolle", ["Zwolle"]);
    expect(parsed.maxPrice).toBeUndefined();
    expect(parsed.remaining).toBe("betaalbaar");
  });
  it("preserves multiword municipalities", () => {
    expect(parseNaturalSearch("huis Den Haag onder 1000 euro", cities).city).toBe("Den Haag");
  });
  it("rejects hallucinated types and invalid budgets from AI", () => {
    expect(decodeAiSearch({ city: "Zwolle", propertyType: "castle", listingType: null, minPrice: null, maxPrice: 1000, minBedrooms: null, unsupported: [] }).unavailable).toBe(true);
    expect(decodeAiSearch({ city: "Zwolle", propertyType: null, listingType: null, minPrice: 1200, maxPrice: 1000, minBedrooms: null, unsupported: [] }).unavailable).toBe(true);
  });
  it("caps repeated paid extraction within each worker", () => {
    const limit = new SearchAiLimit();
    for (let i = 0; i < 5; i++) expect(limit.allow("visitor", 1000)).toBe(true);
    expect(limit.allow("visitor", 1001)).toBe(false);
    expect(limit.allow("visitor", 61001)).toBe(true);
  });
});
