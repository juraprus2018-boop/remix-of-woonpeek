/** Retired features keep explicit redirects, never registration or message screens. */
export const RETIRED_ADMIN_SECTIONS = [
  "site-instellingen", "advertenties", "plaatsen-check", "google-ranking",
  "reacties", "berichten", "leads", "makelaars", "verkeer",
] as const;

export function retiredFeatureTarget(pathname: string): string | null {
  const path = pathname.replace(/\/+$/, "") || "/";
  const match = path.match(/^\/(en|de|fr)(?=\/|$)/);
  const locale = match?.[0] ?? "";
  const bare = path.slice(locale.length) || "/";
  if (RETIRED_ADMIN_SECTIONS.some((section) => bare === `/admin/${section}` || bare.startsWith(`/admin/${section}/`))) return "/admin";
  if (/^\/(makelaars|makelaar|makelaar-portal|makelaar-koppelen|voor-makelaars)(\/|$)/.test(bare)) return `${locale}/woning-zoeken`;
  if (/^\/(chat|berichten|mijn-reacties)(\/|$)/.test(bare)) return `${locale}/account`;
  if (/^\/reacties(\/|$)/.test(bare)) return `${locale}/huurwoningen`;
  return null;
}

export function withoutRetiredFeatureUrls(xml: string): string {
  return xml.replace(/\s*<url\b[^>]*>[\s\S]*?<\/url>/g, (entry) => {
    const location = entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
    if (!location) return entry;
    return retiredFeatureTarget(new URL(location).pathname) ? "" : entry;
  });
}