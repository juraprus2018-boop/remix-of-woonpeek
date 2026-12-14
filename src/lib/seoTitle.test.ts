import { describe, expect, it } from "vitest";
import { fitSeoTitle } from "./seoTitle";

describe("fitSeoTitle", () => {
  it("keeps brand when it fits", () => expect(fitSeoTitle("Huurwoningen in Ede")).toBe("Huurwoningen in Ede | Woonaanbod NL"));
  it("drops brand when too long", () => {
    const m = "Huurwoningen in Eindhoven: 682 te huur, gem. € 1.619 (december 2026)";
    expect(fitSeoTitle(m)).toBe(m);
  });
  it("never exceeds 70 characters", () => expect(fitSeoTitle("a ".repeat(80)).length).toBeLessThanOrEqual(70));
});
