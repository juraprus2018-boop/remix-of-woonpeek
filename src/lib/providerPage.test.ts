import { describe, expect, it } from "vitest";
import { fetchProviderPage } from "./providerPage";

function fixture(counts: number[]) {
  const calls: { group: number; head: boolean; from?: number; to?: number; orders: string[] }[] = [];
  const createQuery = (head: boolean) => {
    const call = { group: 2, head, orders: [] as string[] } as typeof calls[number];
    calls.push(call);
    const query = {
      ilike: (_column: string, value: string) => { call.group = value === "huurzone.nl" ? 0 : 1; return query; },
      or: (value: string) => { expect(value).toContain("source_site.is.null"); call.group = 2; return query; },
      order: (column: string) => { call.orders.push(column); return query; },
      range: (from: number, to: number) => { call.from = from; call.to = to; return query; },
      then: (resolve: (value: unknown) => unknown) => resolve({ count: counts[call.group] ?? 0, error: null,
        data: head ? null : Array.from({ length: (call.to ?? 0) - (call.from ?? 0) + 1 }, (_, index) => ({ id: `${call.group}:${(call.from ?? 0) + index}` })) }),
    };
    return query;
  };
  return { createQuery, calls };
}

describe("bounded provider queries", () => {
  it("reads bounded alternating ranges on the second global page", async () => {
    const { createQuery, calls } = fixture([1000, 1000, 300]);
    const page = await fetchProviderPage(createQuery, 12, 12);
    expect(page.totalCount).toBe(2300);
    expect(page.properties.map(row => row.id)).toEqual(Array.from({ length: 12 }, (_, i) => `${i % 2}:${6 + Math.floor(i / 2)}`));
    expect(calls.filter(call => !call.head)).toEqual([
      { group: 0, head: false, from: 6, to: 11, orders: ["created_at", "id"] },
      { group: 1, head: false, from: 6, to: 11, orders: ["created_at", "id"] },
    ]);
  });
  it("crosses preferred-provider exhaustion into other providers without dropping null sources", async () => {
    const { createQuery, calls } = fixture([2, 1, 4]);
    const page = await fetchProviderPage(createQuery, 2, 3, "price_asc");
    expect(page.properties.map(row => row.id)).toEqual(["0:1", "2:0", "2:1"]);
    expect(calls.filter(call => !call.head).map(call => call.orders)).toEqual([["price", "id"], ["provider_priority", "price", "id"]]);
  });
  it("continues the remaining preferred provider at the exact global boundary", async () => {
    const { createQuery, calls } = fixture([14, 8, 3]);
    const page = await fetchProviderPage(createQuery, 12, 5);
    expect(page.properties.map(row => row.id)).toEqual(["0:6", "1:6", "0:7", "1:7", "0:8"]);
    expect(calls.filter(call => !call.head).map(call => [call.group, call.from, call.to])).toEqual([[0, 6, 8], [1, 6, 7]]);
  });
});