import { describe, expect, it } from "vitest";
import { internationalHead, internationalCities } from "./internationalContent";
import { internationalContentLanguage } from "./contentLanguage";
import { internationalSitemapPaths, createInternationalSitemap } from "./internationalSitemap";
import { seoLanguagePolicy } from "./seoLanguagePolicy";

const rows = (city: string, count: number) => Array.from({ length: count }, (_, index) => ({ id: `${city}-${index}`, city, status: "actief", listing_type: "huur" }));

describe("international editorial pages", () => {
  it("covers the six requested rental cities", () => {
    expect(internationalCities.map(city => city.slug)).toEqual(["amsterdam", "rotterdam", "the-hague", "eindhoven", "utrecht", "groningen"]);
  });
  it("uses the content language without changing Dutch homepage language", () => {
    expect(internationalContentLanguage("/expat-housing/amsterdam")).toBe("en");
    expect(internationalContentLanguage("/expat-guide/renting-without-bsn")).toBe("en");
    expect(internationalContentLanguage("/wohnen-niederlande")).toBe("de");
    expect(internationalContentLanguage("/")).toBe("nl");
  });
  it.each(["en", "de", "fr"])("does not open existing %s translations for indexing", locale => {
    expect(seoLanguagePolicy(`/${locale}/huurwoningen/amsterdam`).noindex).toBe(true);
    expect(seoLanguagePolicy(`/${locale}/huurwoningen/amsterdam`).canonical).toBe("https://www.woonaanbod-nl.nl/huurwoningen/amsterdam");
  });
  it("includes the six-rental boundary, not five, in the international sitemap", () => {
    expect(internationalSitemapPaths(rows("Amsterdam", 5))).not.toContain("/expat-housing/amsterdam");
    expect(internationalSitemapPaths(rows("Amsterdam", 6))).toContain("/expat-housing/amsterdam");
  });
  it("counts only active rentals and never mixes similarly named cities", () => {
    const sample = [...rows("Amsterdam", 5), ...rows("Nieuw-Amsterdam", 6),
      { id: "sale", city: "Amsterdam", listing_type: "koop", status: "actief" },
      { id: "inactive", city: "Amsterdam", listing_type: "huur", status: "inactief" }];
    expect(internationalSitemapPaths(sample)).not.toContain("/expat-housing/amsterdam");
  });
  it("merges municipal aliases for The Hague", () => {
    expect(internationalSitemapPaths([...rows("Den Haag", 3), ...rows("'s-Gravenhage", 3)])).toContain("/expat-housing/the-hague");
  });
  it("keeps unique editorial guides indexable even without listing supply", () => {
    expect(internationalSitemapPaths([])).toEqual(["/expat-housing", "/wohnen-niederlande", "/expat-guide/income-requirements", "/expat-guide/furnished-unfurnished-shell", "/expat-guide/avoid-rental-scams", "/expat-guide/renting-without-bsn"]);
    expect(createInternationalSitemap([]).urlCount).toBe(6);
  });
  it("gives original international content its own canonical", () => {
    expect(internationalHead("/wohnen-niederlande", "Wohnen", "Guide", "de").links).toEqual([{ rel: "canonical", href: "https://www.woonaanbod-nl.nl/wohnen-niederlande" }]);
  });
});