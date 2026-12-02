import { describe, expect, it, vi } from "vitest";
import { QueryClient } from "@tanstack/react-query";

vi.mock("@/hooks/useProperties", () => ({
  searchCityNamesOptions: () => ({ queryKey: ["all-city-names"], queryFn: async () => ["Leiden", "Zoeterwoude"] }),
  infinitePropertiesOptions: (filters: unknown) => ({
    queryKey: ["infinite-properties", filters], initialPageParam: 1,
    queryFn: async () => ({ properties: [], totalCount: 0, page: 1 }),
    getNextPageParam: () => undefined,
  }),
}));
import { prefetchSearchPage } from "./searchPageLoader";

describe("search loader cache parity", () => {
  it("loads the exact 12-row Leiden query with both budget limits", async () => {
    const client = new QueryClient();
    await prefetchSearchPage(client, "locatie=Leiden&aanbod=huur&min_prijs=800&max_prijs=1200");
    expect(client.getQueryData(["infinite-properties", { city: "Leiden", listingType: "huur", minPrice: 800, maxPrice: 1200, includeInactive: false, pageSize: 12 }])).toEqual({ pageParams: [1], pages: [{ properties: [], totalCount: 0, page: 1 }] });
  });
  it("corrects the same city typo as the interactive search before prefetch", async () => {
    const client = new QueryClient();
    await prefetchSearchPage(client, "locatie=zouterwoude");
    expect(client.getQueryData(["infinite-properties", { city: "Zoeterwoude", includeInactive: false, pageSize: 12 }])).toBeDefined();
  });
  it("propagates a source failure rather than caching zero homes", async () => {
    const client = new QueryClient();
    vi.spyOn(client, "ensureQueryData").mockRejectedValueOnce(new Error("Source unavailable"));
    await expect(prefetchSearchPage(client, "locatie=Leiden")).rejects.toThrow("Source unavailable");
    expect(client.getQueryCache().findAll({ queryKey: ["infinite-properties"] })).toHaveLength(0);
  });
});