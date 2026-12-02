import { describe, expect, it } from "vitest";
import { canonicalUrl, shareImageUrl } from "./seoUrl";

describe("canonical URL boundaries", () => {
  it("uses the canonical domain without tracking, fragment or trailing slash", () => {
    expect(canonicalUrl("/huurwoningen/leiden/?utm_source=facebook#aanbod")).toBe("https://www.woonaanbod-nl.nl/huurwoningen/leiden");
    expect(canonicalUrl("/")).toBe("https://www.woonaanbod-nl.nl");
  });
  it("keeps localized paths and rejects a foreign canonical origin", () => {
    expect(canonicalUrl("/en/expat-housing/")).toBe("https://www.woonaanbod-nl.nl/en/expat-housing");
    expect(canonicalUrl("https://example.com/over")).toBe("https://www.woonaanbod-nl.nl/over");
  });
  it("does not emit malformed or placeholder social-image URLs", () => {
    expect(shareImageUrl()).toBeNull();
    expect(shareImageUrl("/__l5e/assets-v1/photo.png")).toBeNull();
    expect(shareImageUrl("https://images.example.com/home.jpg")).toBe("https://images.example.com/home.jpg");
  });
});