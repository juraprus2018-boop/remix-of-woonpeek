import { internationalCities, internationalStaticPaths, isInternationalCityIndexable } from "./internationalContent";
import { pageSlug } from "./citySlug";
import { sitemapUrlSet, SITEMAP_BASE_URL } from "./sitemapGeneration";

type Rental = { id: string; city: string | null; status: string; listing_type: string };

export function internationalSitemapPaths(rows: Rental[]) {
  const paths = internationalStaticPaths();
  for (const city of internationalCities) {
    const ids = new Set(rows.filter(row => row.status === "actief" && row.listing_type === "huur" &&
      row.city && pageSlug(row.city) === pageSlug(city.city)).map(row => row.id));
    if (isInternationalCityIndexable(ids.size)) paths.push(`/expat-housing/${city.slug}`);
  }
  return paths;
}

export function createInternationalSitemap(rows: Rental[]) {
  const paths = internationalSitemapPaths(rows);
  return { filename: "sitemap-international.xml", xml: sitemapUrlSet(paths.map(path => `${SITEMAP_BASE_URL}${path}`)), urlCount: paths.length };
}