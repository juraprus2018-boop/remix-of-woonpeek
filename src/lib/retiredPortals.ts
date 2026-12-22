import { pageSlug } from "./citySlug";

/** Retired sources stay in storage for history, but never in public supply. */
export const RETIRED_PORTAL_SOURCES = [
  "Wooniezie", "Wonen in de Kop", "De Woningzoeker", "Thuis bij Antares",
  "Klik voor Wonen", "Huren Noord-Veluwe", "Oost West Wonen", "OFW",
  "Klik voor Kamers", "Thuiskompas", "SVNK", "MoreHuurwoningen.nl",
] as const;

const sources = new Set<string>(RETIRED_PORTAL_SOURCES.map(name => name.toLowerCase()));
export const isRetiredPortalSource = (source?: string | null) => sources.has(source?.trim().toLowerCase() ?? "");

const portalTargets: Record<string, string> = {
  wooniezie: "/huurwoningen/eindhoven",
  thuiskompas: "/huurwoningen/assen",
  woningnet: "/huurwoningen/amsterdam",
  wonenindekop: "/woning-zoeken",
  dewoningzoeker: "/woning-zoeken",
  antares: "/woning-zoeken",
  klikvoorwonen: "/woning-zoeken",
  hurennoordveluwe: "/woning-zoeken",
  oostwestwonen: "/woning-zoeken",
  ofw: "/woning-zoeken",
  klikvoorkamers: "/woning-zoeken",
  svnk: "/woning-zoeken",
};

/** Strip only recognized language prefixes; unrelated pages remain untouched. */
export function retiredPortalPageTarget(pathname: string): string | null {
  const path = pathname.replace(/^\/(en|de|fr)(?=\/)/, "").replace(/\/+$/, "");
  return portalTargets[path.slice(1)] ?? null;
}

export function retiredPropertyTarget(property: {
  source_site?: string | null;
  city?: string | null;
  listing_type?: string | null;
} | null): string | null {
  if (!property || !isRetiredPortalSource(property.source_site)) return null;
  const city = pageSlug(property.city ?? "");
  if (!city) return "/woning-zoeken";
  return `/${property.listing_type === "koop" ? "koopwoningen" : "huurwoningen"}/${city}`;
}

/** Also protects the snapshot if an obsolete importer is ever accidentally run. */
export const withoutRetiredPortals = <T extends { source_site?: string | null }>(rows: T[]): T[] =>
  rows.filter(row => !isRetiredPortalSource(row.source_site));

export function removeRetiredPortalSitemapEntries(xml: string): string {
  return xml.replace(/\s*<url\b[^>]*>[\s\S]*?<\/url>/g, entry => {
    const location = entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
    if (!location) return entry;
    return retiredPortalPageTarget(new URL(location).pathname) ? "" : entry;
  });
}