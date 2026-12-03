import { describe, expect, it } from "vitest";
import {
  HOME_POPULAR_CITIES,
  HOME_POPULAR_CITY_QUERIES,
  homePopularCityTiles,
} from "./homePopularCities";

describe("homePopularCityTiles", () => {
  it("toont Amsterdam, Eindhoven, Almere en Den Bosch in die volgorde", () => {
    const tiles = homePopularCityTiles(
      HOME_POPULAR_CITY_QUERIES.map((q) => ({ name: q.name, count: 1 })),
    );
    expect(tiles.map((t) => t.name)).toEqual(HOME_POPULAR_CITIES);
    expect(HOME_POPULAR_CITIES).toEqual(["Amsterdam", "Eindhoven", "Almere", "Den Bosch"]);
  });

  it("houdt elke telling bij de juiste tegel", () => {
    const tiles = homePopularCityTiles([
      { name: "Almere", count: 245 },
      { name: "Amsterdam", count: 3800 },
    ]);
    expect(tiles).toEqual([
      { name: "Amsterdam", count: 3800 },
      { name: "Eindhoven" },
      { name: "Almere", count: 245 },
      { name: "Den Bosch" },
    ]);
  });

  it("laat 's-Hertogenbosch meetellen voor Den Bosch en houdt Oudenbosch apart", () => {
    const denBosch = HOME_POPULAR_CITY_QUERIES.find((q) => q.name === "Den Bosch");
    expect(denBosch?.cities).toEqual(["Den Bosch", "'s-Hertogenbosch"]);
    expect(denBosch?.cities).not.toContain("Oudenbosch");
    const tiles = homePopularCityTiles([{ name: "Den Bosch", count: 149 }]);
    expect(tiles.find((t) => t.name === "Den Bosch")).toEqual({ name: "Den Bosch", count: 149 });
  });

  it("toont geen telling voor een stad zonder woningen", () => {
    const tiles = homePopularCityTiles([{ name: "Eindhoven", count: 0 }]);
    expect(tiles.find((t) => t.name === "Eindhoven")).toEqual({ name: "Eindhoven" });
  });
});
