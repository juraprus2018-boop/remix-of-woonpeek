import { describe, expect, it } from "vitest";
import { seoLanguagePolicy } from "./seoLanguagePolicy";

describe("Dutch-only crawl policy", () => {
  it.each(["en", "de", "fr"])("keeps %s available but not indexed, with the Dutch canonical", locale => {
    expect(seoLanguagePolicy(`/${locale}/huurwoningen/leiden`)).toEqual({ canonical: "https://www.woonaanbod-nl.nl/huurwoningen/leiden", noindex: true, alternates: [] });
  });
  it("advertises only Dutch and x-default on an indexable Dutch URL", () => {
    expect(seoLanguagePolicy("/huurwoningen/leiden/").alternates).toEqual([
      { hrefLang: "nl", href: "https://www.woonaanbod-nl.nl/huurwoningen/leiden" },
      { hrefLang: "x-default", href: "https://www.woonaanbod-nl.nl/huurwoningen/leiden" },
    ]);
  });
  it("does not advertise private or excluded pages as language alternatives", () => {
    expect(seoLanguagePolicy("/account", "/account", true).alternates).toEqual([]);
    expect(seoLanguagePolicy("/fr").canonical).toBe("https://www.woonaanbod-nl.nl");
  });
});