// Which stored listings an agency XML feed no longer offers.
// Runtime-neutral: used by the deactivation job and its tests.

const normalize = (value: string): string | null => {
  try {
    const url = new URL(value.trim());
    return `${url.hostname.toLowerCase().replace(/^www\./, "")}${url.pathname.replace(/\/+$/, "")}`;
  } catch {
    return null;
  }
};

/** Listing page addresses named in the feed's permalink, link or url tags. */
export function feedListingUrls(xml: string): Set<string> {
  const urls = new Set<string>();
  const pattern = /<(permalink|link|url)>\s*(?:<!\[CDATA\[)?\s*(https?:\/\/[^\]<\s]+)/gi;
  for (const match of xml.matchAll(pattern)) {
    const url = normalize(match[2] ?? "");
    if (url) urls.add(url);
  }
  return urls;
}

/**
 * Ids of listings whose page is missing from the feed. A listing on a website
 * the feed does not mention at all is left alone, so an empty, broken or
 * reformatted feed can never switch off the whole offer.
 */
export function listingsMissingFromFeed(
  listings: { id: string; source_url: string | null }[],
  feedUrls: Set<string>,
): string[] {
  const feedHosts = new Set([...feedUrls].map((url) => url.split("/")[0]));
  const missing: string[] = [];
  for (const listing of listings) {
    const url = listing.source_url ? normalize(listing.source_url) : null;
    if (!url || !feedHosts.has(url.split("/")[0])) continue;
    if (!feedUrls.has(url)) missing.push(listing.id);
  }
  return missing;
}
