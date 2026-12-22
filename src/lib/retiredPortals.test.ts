import { describe, expect, it } from "vitest";
import {
  RETIRED_PORTAL_SOURCES, isRetiredPortalSource, retiredPortalPageTarget,
  retiredPropertyTarget, withoutRetiredPortals, removeRetiredPortalSitemapEntries,
} from "./retiredPortals";

describe("retired corporation portals", () => {
  it("redirects every MoreHuurwoningen detail to its municipality", () => {
    expect(retiredPropertyTarget({ source_site: "MoreHuurwoningen.nl", city: "Eindhoven", listing_type: "huur" })).toBe("/huurwoningen/eindhoven");
    expect(retiredPropertyTarget({ source_site: "morehuurwoningen.nl", city: "'s-Gravenhage", listing_type: "huur" })).toBe("/huurwoningen/den-haag");
  });
  it.each(RETIRED_PORTAL_SOURCES)("excludes %s, while retaining affiliate supply", source => {
    expect(isRetiredPortalSource(source)).toBe(true);
    expect(withoutRetiredPortals([{ source_site: source }, { source_site: "Huurzone.nl" }])).toEqual([{ source_site: "Huurzone.nl" }]);
  });
  it("redirects removed rental detail to the canonical municipality", () => {
    expect(retiredPropertyTarget({ source_site: "Wooniezie", city: "'s-Hertogenbosch", listing_type: "huur" })).toBe("/huurwoningen/den-bosch");
  });
  it("redirects sales to sales supply and unknown places to search", () => {
    expect(retiredPropertyTarget({ source_site: "Thuiskompas", city: "Assen", listing_type: "koop" })).toBe("/koopwoningen/assen");
    expect(retiredPropertyTarget({ source_site: "OFW", city: null })).toBe("/woning-zoeken");
    expect(retiredPropertyTarget({ source_site: "Huurwoningen.nl", city: "Assen" })).toBeNull();
  });
  it.each(["", "/en", "/de", "/fr"])("redirects old portal pages under %s", locale => {
    expect(retiredPortalPageTarget(`${locale}/wooniezie/`)).toBe("/huurwoningen/eindhoven");
    expect(retiredPortalPageTarget(`${locale}/thuiskompas`)).toBe("/huurwoningen/assen");
    expect(retiredPortalPageTarget(`${locale}/woningnet`)).toBe("/huurwoningen/amsterdam");
    expect(retiredPortalPageTarget(`${locale}/huurwoningen/eindhoven`)).toBeNull();
  });
  it("removes portal URLs from the copied sitemap without deleting city URLs", () => {
    const xml = '<urlset><url><loc>https://www.woonaanbod-nl.nl/wooniezie</loc></url><url><loc>https://www.woonaanbod-nl.nl/fr/thuiskompas</loc></url><url><loc>https://www.woonaanbod-nl.nl/huurwoningen/eindhoven</loc></url></urlset>';
    expect(removeRetiredPortalSitemapEntries(xml)).toBe('<urlset><url><loc>https://www.woonaanbod-nl.nl/huurwoningen/eindhoven</loc></url></urlset>');
  });
});