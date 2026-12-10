import { describe, expect, it } from "vitest";
import type { CrawlableRental } from "./searchSeoHtml";
import { createCitySitemaps, createPropertySitemaps, sitemapIndex } from "./sitemapGeneration";
import { propertyPath } from "./propertyUrl";

const rental = (id: string, overrides: Partial<CrawlableRental> = {}): CrawlableRental => ({
  id,
  city: "Utrecht",
  status: "actief",
  listing_type: "huur",
  property_type: "appartement",
  price: 1200,
  surface_area: 60,
  neighborhood: null,
  created_at: "2026-11-01T10:00:00Z",
  title: `Woning ${id}`,
  address_slug: `straat-${id}`,
  slug: null,
  ...overrides,
});

describe("sitemap generation", () => {
  it("omits retired corporation details even when marked active", () => {
    const files = createPropertySitemaps([
      rental("corporation", { source_site: "Wooniezie" }),
      rental("affiliate", { source_site: "Huurzone.nl" }),
    ]);
    expect(files[0]?.urlCount).toBe(1);
    expect(files[0]?.xml).toContain("straat-affiliate");
    expect(files[0]?.xml).not.toContain("straat-corporation");
  });
  it("does not qualify a city using retired corporation supply", () => {
    const rows = Array.from({ length: 6 }, (_, i) => rental(String(i), { source_site: "Thuiskompas" }));
    expect(createCitySitemaps(rows).reduce((count, file) => count + file.urlCount, 0)).toBe(0);
  });
  it("groups active properties by canonical city and omits non-page-specific lastmod values", () => {
    const files = createPropertySitemaps([
      rental("1", { city: "'s-Gravenhage" }),
      rental("2", { city: "Den Haag" }),
      rental("3", { city: "Amsterdam", listing_type: "koop" }),
      rental("4", { city: "Amsterdam", status: "inactief" }),
    ]);
    expect(files.map((file) => file.filename)).toEqual([
      "sitemap-woningen-amsterdam.xml",
      "sitemap-woningen-den-haag.xml",
    ]);
    expect(files[0]?.xml).toContain("https://www.woonaanbod-nl.nl/koopwoning/amsterdam/straat-3");
    expect(files[0]?.xml).not.toContain("straat-4");
    expect(files[1]?.urlCount).toBe(2);
    expect(files[1]?.xml).toContain("/huurwoning/den-haag/straat-1");
    expect(files[1]?.xml).toContain("/huurwoning/den-haag/straat-2");
    expect(propertyPath({ id: "1", city: "'s-Gravenhage", listing_type: "huur", address_slug: "straat-1" })).toBe("/huurwoning/den-haag/straat-1");
    expect(files.every((file) => !file.xml.includes("<lastmod>"))).toBe(true);
  });

  it("keeps legacy city templates and undersupplied cities out of city sitemaps", () => {
    const rows = Array.from({ length: 6 }, (_, index) => rental(String(index + 1)));
    const files = createCitySitemaps(rows);
    const xml = files.map((file) => file.xml).join("\n");
    expect(xml).toContain("https://www.woonaanbod-nl.nl/huurwoningen/utrecht");
    expect(xml).not.toContain("/stad/");
    expect(xml).not.toContain("/energie/");
    expect(xml).not.toContain("/en/");
    expect(xml).toContain("https://www.woonaanbod-nl.nl/huurprijs-index/utrecht");
    expect(files.reduce((total, file) => total + file.urlCount, 0)).toBe(6);
  });

  it("links the property city files directly from a sitemap index", () => {
    const xml = sitemapIndex(["sitemap-woningen-amsterdam.xml", "sitemap-woningen-den-haag.xml"]);
    expect(xml).toContain("<sitemapindex");
    expect(xml).toContain("https://www.woonaanbod-nl.nl/sitemap-woningen-amsterdam.xml");
    expect(xml).toContain("https://www.woonaanbod-nl.nl/sitemap-woningen-den-haag.xml");
    expect(xml).not.toContain("<lastmod>");
  });
});

import { reportPaths } from "./sitemapGeneration";
describe("report sitemap paths", () => {
  const row = (i: number, extra: Partial<CrawlableRental> = {}): CrawlableRental => ({
    id: String(i), city: "Leiden", status: "actief", listing_type: "huur", property_type: "appartement", price: 1200,
    surface_area: 50, neighborhood: "Binnenstad", created_at: "2026-12-01", title: "t", address_slug: null, slug: null,
    postal_code: "2311 AB", latitude: 52.1, longitude: 4.4, ...extra,
  });
  it("lists reports and buurten only with 6 rentals, heatmap only with a 3-price postcode", () => {
    expect(reportPaths(Array.from({ length: 5 }, (_, i) => row(i)))).toEqual([]);
    expect(reportPaths(Array.from({ length: 6 }, (_, i) => row(i)))).toEqual(["/postcode/2311", "/huurprijs-index/leiden", "/heatmap/leiden", "/buurt/leiden/binnenstad"]);
    const spread = Array.from({ length: 6 }, (_, i) => row(i, { postal_code: `23${10 + i} AB`, neighborhood: null }));
    expect(reportPaths(spread)).toEqual(["/huurprijs-index/leiden"]);
  });
  it("skips sales and alias city names that the report pages do not count", () => {
    expect(reportPaths(Array.from({ length: 6 }, (_, i) => row(i, { listing_type: "koop" })))).toEqual([]);
    expect(reportPaths(Array.from({ length: 6 }, (_, i) => row(i, { city: "'s-Gravenhage", postal_code: null })))).toEqual([]);
  });
});
