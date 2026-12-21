import { describe, expect, it } from "vitest";
import { thinAutomatedPageTarget, withoutThinAutomatedUrls } from "./contentQuality";

describe("thin automated page retirement", () => {
  it("redirects city comparisons to the municipal rent report in the same language", () => {
    expect(thinAutomatedPageTarget("/duel/amsterdam-vs-rotterdam")).toBe("/woningmarkt/huurprijzen-per-gemeente");
    expect(thinAutomatedPageTarget("/en/duel/amsterdam-vs-rotterdam/")).toBe("/en/woningmarkt/huurprijzen-per-gemeente");
  });

  it("redirects moving combinations to the checklist in the same language", () => {
    expect(thinAutomatedPageTarget("/verhuizen/amsterdam/rotterdam")).toBe("/verhuischecklist");
    expect(thinAutomatedPageTarget("/de/verhuizen/amsterdam/rotterdam/")).toBe("/de/verhuischecklist");
  });

  it("keeps useful reports, city pages and unrelated URLs unchanged", () => {
    for (const path of [
      "/woningmarkt/huurprijzen-per-gemeente",
      "/huurwoningen/eindhoven",
      "/verhuizen-naar-eindhoven",
      "/duel",
      "/verhuizen/amsterdam",
    ]) expect(thinAutomatedPageTarget(path)).toBeNull();
  });

  it("removes only thin automated entries from the copied sitemap", () => {
    const xml = `<urlset><url><loc>https://www.woonaanbod-nl.nl/duel/amsterdam-vs-rotterdam</loc></url><url><loc>https://www.woonaanbod-nl.nl/verhuizen/amsterdam/rotterdam</loc></url><url><loc>https://www.woonaanbod-nl.nl/huurwoningen/eindhoven</loc></url><url><loc>https://www.woonaanbod-nl.nl/contact</loc></url></urlset>`;
    expect(withoutThinAutomatedUrls(xml)).toBe(`<urlset><url><loc>https://www.woonaanbod-nl.nl/huurwoningen/eindhoven</loc></url><url><loc>https://www.woonaanbod-nl.nl/contact</loc></url></urlset>`);
  });
});
