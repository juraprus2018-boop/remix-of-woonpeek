import { describe, expect, it } from "vitest";
import { mergeCityCounts, normalizeCityName } from "./cityName";

describe("one spelling per place", () => {
  it("turns capitals and HTML codes into the normal place name", () => {
    expect(normalizeCityName("ALKMAAR")).toBe("Alkmaar");
    expect(normalizeCityName("BATHMEN")).toBe("Bathmen");
    expect(normalizeCityName("&#039;S-HERTOGENBOSCH")).toBe("'s-Hertogenbosch");
    expect(normalizeCityName("VELSEN-NOORD")).toBe("Velsen-Noord");
    expect(normalizeCityName("Capelle Aan Den Ijssel")).toBe("Capelle aan den IJssel");
    expect(normalizeCityName("Den Haag")).toBe("Den Haag");
    expect(normalizeCityName("'s hertogenbosch")).toBe("'s-Hertogenbosch");
    expect(normalizeCityName("Krimpen aan den ijssel")).toBe("Krimpen aan den IJssel");
    expect(normalizeCityName("'s-Gravenhage")).toBe("'s-Gravenhage");
  });
  it("lists Den Haag and Alkmaar once with their listings added together", () => {
    const merged = mergeCityCounts([
      { city: "Den Haag", count: 10 }, { city: "'s-Gravenhage", count: 5 },
      { city: "Alkmaar", count: 86 }, { city: "ALKMAAR", count: 2 },
      { city: "'s-Hertogenbosch", count: 7 }, { city: "&#039;S-HERTOGENBOSCH", count: 1 },
      { city: "Oudenbosch", count: 3 },
    ]);
    expect(merged).toEqual([
      { city: "Alkmaar", count: 88 }, { city: "Den Haag", count: 15 },
      { city: "Den Bosch", count: 8 }, { city: "Oudenbosch", count: 3 },
    ]);
  });
});
