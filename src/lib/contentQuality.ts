/**
 * Automated city-pair pages were thin and rendered empty figures in their first HTML.
 * Keep their old links useful with permanent, relevant destinations and out of search sitemaps.
 */
export function thinAutomatedPageTarget(pathname: string): string | null {
  const path = pathname.replace(/\/+$/, "") || "/";
  const locale = path.match(/^\/(en|de|fr)(?=\/|$)/)?.[0] ?? "";
  const bare = path.slice(locale.length) || "/";

  if (/^\/duel\/[^/]+$/.test(bare)) return `${locale}/woningmarkt/huurprijzen-per-gemeente`;
  if (/^\/verhuizen\/[^/]+\/[^/]+$/.test(bare)) return `${locale}/verhuischecklist`;
  return null;
}

export function withoutThinAutomatedUrls(xml: string): string {
  return xml.replace(/\s*<url\b[^>]*>[\s\S]*?<\/url>/g, (entry) => {
    const location = entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
    if (!location) return entry;
    return thinAutomatedPageTarget(new URL(location).pathname) ? "" : entry;
  });
}
