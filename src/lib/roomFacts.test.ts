import { describe, expect, it } from "vitest";
import { roomLabel } from "./roomFacts";

describe("kamers en slaapkamers", () => {
  it("noemt een kamertotaal uit de feed nooit slaapkamers", () => {
    expect(roomLabel({ rooms: 4, bedrooms: null, source_site: "Huurwoningen.nl" })).toBe("4 kamers");
    expect(roomLabel({ rooms: null, bedrooms: 4, source_site: "Huurzone.nl" })).toBe("4 kamers");
  });
  it("toont slaapkamers alleen als de aanbieder ze apart opgeeft", () => {
    expect(roomLabel({ rooms: 4, bedrooms: 3, source_site: "Huurwoningen.nl" })).toBe("3 slaapkamers");
    expect(roomLabel({ bedrooms: 1, source_site: null })).toBe("1 slaapkamer");
  });
  it("verzint niets als het aantal onbekend is", () => {
    expect(roomLabel({ rooms: null, bedrooms: null, source_site: "Kamernet" })).toBeNull();
  });
});
