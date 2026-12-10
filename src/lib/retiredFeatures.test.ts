import { describe, expect, it } from "vitest";
import { RETIRED_ADMIN_SECTIONS, retiredFeatureTarget, withoutRetiredFeatureUrls } from "./retiredFeatures";

describe("retired website functions", () => {
  for (const section of RETIRED_ADMIN_SECTIONS) {
    it(`retires admin ${section}, including subpages`, () => {
      expect(retiredFeatureTarget(`/admin/${section}/`)).toBe("/admin");
      expect(retiredFeatureTarget(`/admin/${section}/details`)).toBe("/admin");
    });
  }
  it("retires agency registration, claims, profiles and portals in every language", () => {
    for (const prefix of ["", "/en", "/de", "/fr"]) {
      for (const path of ["/makelaars", "/makelaars/claim", "/makelaars/kantoor", "/makelaar/kantoor", "/voor-makelaars", "/makelaar-portal", "/makelaar-koppelen"]) {
        expect(retiredFeatureTarget(`${prefix}${path}`)).toBe(`${prefix}/woning-zoeken`);
      }
    }
  });
  it("retires public comments and internal messages", () => {
    expect(retiredFeatureTarget("/reacties")).toBe("/huurwoningen");
    expect(retiredFeatureTarget("/en/reacties/")).toBe("/en/huurwoningen");
    for (const path of ["chat", "berichten", "mijn-reacties"]) expect(retiredFeatureTarget(`/fr/${path}`)).toBe("/fr/account");
  });
  it("keeps property detail, rental search and unrelated admin screens", () => {
    for (const path of ["/huurwoning/eindhoven/adres", "/woning-zoeken", "/admin", "/admin/woningen", "/admin/scrapers", "/admin/instellingen", "/admin/paginatypen"]) expect(retiredFeatureTarget(path)).toBeNull();
  });
  it("excludes retired pages without removing active rental URLs", () => {
    const xml = `<urlset><url><loc>https://www.woonaanbod-nl.nl/makelaars/claim</loc></url><url><loc>https://www.woonaanbod-nl.nl/reacties</loc></url><url><loc>https://www.woonaanbod-nl.nl/huurwoningen/eindhoven</loc></url></urlset>`;
    expect(withoutRetiredFeatureUrls(xml)).toBe(`<urlset><url><loc>https://www.woonaanbod-nl.nl/huurwoningen/eindhoven</loc></url></urlset>`);
  });
});