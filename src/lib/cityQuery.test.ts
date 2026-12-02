import { describe, expect, it } from "vitest";
import { municipalCityNames } from "./cityQuery";

describe("municipal listing scope", () => {
  it("merges Den Haag and 's-Gravenhage in the same listing query", () => {
    expect(municipalCityNames("den-haag")).toContain("'s-Gravenhage");
    expect(municipalCityNames("'s-Gravenhage")).toEqual(municipalCityNames("Den Haag"));
  });
  it("merges Den Bosch but not Oudenbosch, Herkenbosch or Bosch en Duin", () => {
    expect(municipalCityNames("Den Bosch")).toContain("'s-Hertogenbosch");
    for (const city of ["Oudenbosch", "Herkenbosch", "Bosch en Duin", "Hoef en Haag"]) expect(municipalCityNames(city)).toBeNull();
  });
});