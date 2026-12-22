import { describe, expect, it } from "vitest";
import { feedListingUrls, listingsMissingFromFeed } from "../../supabase/functions/_shared/agencyFeedPresence";

const xml = `<wpiedata>
  <item><permalink><![CDATA[https://morehuurwoningen.nl/woning/generaal-barberstraat-tilburg/]]></permalink></item>
  <item><permalink>https://www.morehuurwoningen.nl/woning/langstraat-wijhe</permalink></item>
</wpiedata>`;

describe("agency feed presence", () => {
  it("switches off only listings the feed no longer offers", () => {
    const urls = feedListingUrls(xml);
    expect(urls.size).toBe(2);
    expect(listingsMissingFromFeed([
      { id: "still-offered", source_url: "https://morehuurwoningen.nl/woning/generaal-barberstraat-tilburg" },
      { id: "also-offered", source_url: "https://morehuurwoningen.nl/woning/langstraat-wijhe/" },
      { id: "rented-out", source_url: "https://morehuurwoningen.nl/woning/zwanenveld-nijmegen/" },
    ], urls)).toEqual(["rented-out"]);
  });

  it("keeps every listing when the feed is empty or names another website", () => {
    const listings = [{ id: "a", source_url: "https://morehuurwoningen.nl/woning/zwanenveld-nijmegen/" }, { id: "b", source_url: null }];
    expect(listingsMissingFromFeed(listings, feedListingUrls("<wpiedata></wpiedata>"))).toEqual([]);
    expect(listingsMissingFromFeed(listings, feedListingUrls("<x><link>https://example.com/a</link></x>"))).toEqual([]);
  });
});
