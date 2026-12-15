import { describe, expect, it } from "vitest";
import { orderProviderListings, providerPageSlots, type OrderedListing } from "./providerOrder";

const listing = (id: string, source_site: string | null, price = 1000): OrderedListing => ({ id, source_site, price, created_at: "2026-12-02", provider_priority: 1 });

describe("afgesproken woningvolgorde", () => {
  it("wisselt Huurzone en Huurwoningen af vóór overige aanbieders", () => {
    const rows = [listing("d", "directwonen.nl"), listing("h2", "huurwoningen.nl"), listing("z2", "huurzone.nl"), listing("h1", "huurwoningen.nl"), listing("z1", "huurzone.nl")];
    expect(orderProviderListings(rows).map(row => row.id)).toEqual(["z1", "h1", "z2", "h2", "d"]);
  });
  it("toont resterend voorkeursaanbod vóór overige aanbieders als één aanbieder op is", () => {
    expect(providerPageSlots([3, 1, 2], 0, 6)).toEqual([
      { group: 0, index: 0 }, { group: 1, index: 0 }, { group: 0, index: 1 },
      { group: 0, index: 2 }, { group: 2, index: 0 }, { group: 2, index: 1 },
    ]);
  });
  it("slaat lege aanbieders over zonder overige woningen vóór Huurwoningen te zetten", () => {
    expect(providerPageSlots([0, 2, 1], 0, 4)).toEqual([{ group: 1, index: 0 }, { group: 1, index: 1 }, { group: 2, index: 0 }]);
  });
  it("houdt de globale volgorde bij oneven pagina’s zonder dubbele of ontbrekende woningen", () => {
    const pages = [0, 3, 6, 9].flatMap(offset => providerPageSlots([5, 3, 4], offset, 3));
    expect(pages).toEqual(providerPageSlots([5, 3, 4], 0, 12));
    expect(new Set(pages.map(slot => `${slot.group}:${slot.index}`)).size).toBe(12);
  });
  it("houdt prijs-sortering binnen elke aanbieder en begint nog steeds met Huurzone", () => {
    const rows = [listing("z1", "huurzone.nl", 1200), listing("z2", "huurzone.nl", 800), listing("h1", "huurwoningen.nl", 500), listing("h2", "huurwoningen.nl", 1500)];
    expect(orderProviderListings(rows, "price_asc").map(row => row.id)).toEqual(["z2", "h1", "z1", "h2"]);
    expect(orderProviderListings(rows, "price_desc").map(row => row.id)).toEqual(["z1", "h2", "z2", "h1"]);
  });
  it("herkent hoofdletters en sorteert gelijke tijden stabiel op id", () => {
    expect(orderProviderListings([listing("b", "HUURZONE.NL"), listing("h", "Huurwoningen.nl"), listing("a", "huurzone.nl")]).map(row => row.id)).toEqual(["a", "h", "b"]);
  });
  it("houdt twaalf afwisselende homepagekaarten na elke willekeurige uitlichting", () => {
    const rows = Array.from({ length: 7 }, (_, i) => [listing(`z${i}`, "huurzone.nl"), listing(`h${i}`, "huurwoningen.nl")]).flat();
    for (const highlight of rows) {
      const grid = orderProviderListings(rows.filter(row => row.id !== highlight.id)).slice(0, 12);
      expect(grid.map(row => row.source_site)).toEqual(Array.from({ length: 12 }, (_, i) => i % 2 === 0 ? "huurzone.nl" : "huurwoningen.nl"));
      expect(grid).toHaveLength(12);
      expect(grid.some(row => row.id === highlight.id)).toBe(false);
    }
  });
});