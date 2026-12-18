import { describe, expect, it } from "vitest";
import {
  budgetCaption, cityCaption, cityHashtags, cityUrl, planForDate, propertyHashtags, todayCaption,
} from "../../supabase/functions/post-to-facebook/dailyPlan";

// 14 december 2026 is een maandag; 18:00 UTC is 19:00 in Nederland.
const day = (offset: number) => new Date(Date.UTC(2026, 11, 14 + offset, 18, 0));

describe("dagelijks Facebook-schema", () => {
  it("geeft elke weekdag zijn eigen onderwerp", () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((d) => planForDate(day(d)).kind)).toEqual([
      "city", "city", "budget", "city", "today", "highlight", "city",
    ]);
  });

  it("kiest de steden uit het afgesproken schema", () => {
    const first = (offset: number) => planForDate(day(offset)).cities.map((c) => c.name);
    expect(first(0)).toEqual(expect.arrayContaining(["Amsterdam", "Rotterdam"]));
    expect(first(1)).toEqual(expect.arrayContaining(["Eindhoven", "Den Bosch"]));
    expect(first(3)).toEqual(expect.arrayContaining(["Utrecht", "Groningen", "Nijmegen"]));
    expect(first(6)).toEqual(expect.arrayContaining(["Den Haag", "Haarlem", "Amersfoort"]));
  });

  it("wisselt de stad per week af", () => {
    expect(planForDate(day(0)).cities[0]?.name).not.toBe(planForDate(day(7)).cities[0]?.name);
  });

  it("rekent de weekdag in Nederlandse tijd", () => {
    // Zondag 23:30 UTC is in Nederland al maandag.
    const plan = planForDate(new Date(Date.UTC(2026, 11, 13, 23, 30)));
    expect(plan.date).toBe("2026-12-14");
    expect(plan.weekday).toBe(1);
  });

  it("linkt naar de stadspagina met een meetbare link", () => {
    const eindhoven = planForDate(day(1)).cities.find((c) => c.name === "Eindhoven")!;
    expect(cityUrl(eindhoven)).toBe(
      "https://www.woonaanbod-nl.nl/huurwoningen/eindhoven?utm_source=facebook&utm_medium=social&utm_campaign=dagelijks&utm_content=stad-eindhoven",
    );
  });

  it("zet stadstags voorop en telt Den Bosch en 's-Hertogenbosch samen", () => {
    const denBosch = planForDate(day(1)).cities.find((c) => c.name === "Den Bosch")!;
    expect(denBosch.aliases).toEqual(["Den Bosch", "'s-Hertogenbosch"]);
    expect(cityHashtags(denBosch).split(" ").slice(0, 3)).toEqual(["#huurwoningdenbosch", "#hurenindenbosch", "#denbosch"]);
    expect(propertyHashtags("'s-Gravenhage", "huur").split(" ")[0]).toBe("#huurwoningsgravenhage");
  });

  it("noemt alleen cijfers die er zijn en gebruikt geen lange streepjes", () => {
    const eindhoven = planForDate(day(1)).cities.find((c) => c.name === "Eindhoven")!;
    const full = cityCaption(eindhoven, { total: 682, newThisWeek: 128, affordable: 240 }, 0);
    expect(full).toContain("682 huurwoningen");
    expect(full).toContain("128 nieuwe woningen");
    expect(full).toContain("€ 1.500");
    const bare = cityCaption(eindhoven, { total: 12, newThisWeek: 0, affordable: 0 }, 0);
    expect(bare).not.toContain("Deze week");
    expect(bare).not.toContain("€");
    for (const text of [full, bare, budgetCaption(2400, ["Rotterdam", "Enschede"], 1), todayCaption(310, ["Amsterdam"], 2)]) {
      expect(text).not.toMatch(/[—–]/);
    }
  });
});
