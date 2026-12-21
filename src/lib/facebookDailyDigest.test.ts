import { beforeEach, describe, expect, it, vi } from "vitest";
import { dutchDayWindow, planForDate } from "../../supabase/functions/post-to-facebook/dailyPlan";
import { isDutchPostingTime, prepareDigest, runDailyDigest } from "../../supabase/functions/post-to-facebook/dailyDigest";
import { loadBudgetDigest, loadCityDigest, loadHighlight, loadTodayDigest } from "../../supabase/functions/post-to-facebook/dailyData";

vi.mock("../../supabase/functions/post-to-facebook/dailyData", () => ({
  loadBudgetDigest: vi.fn(), loadCityDigest: vi.fn(), loadHighlight: vi.fn(), loadTodayDigest: vi.fn(),
}));

const now = new Date("2026-12-14T18:30:00Z");
const caption = () => "Een echte woning";
function db(existing: unknown = null, claimError: unknown = null) {
  const insert = vi.fn().mockResolvedValue({ error: claimError });
  const update = vi.fn(() => ({ eq: vi.fn().mockResolvedValue({ error: null }) }));
  return { insert, update, from: vi.fn(() => ({
    select: () => ({ eq: () => ({ maybeSingle: vi.fn().mockResolvedValue({ data: existing, error: null }) }) }),
    insert, update,
  })) };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(loadCityDigest).mockResolvedValue({ stats: { total: 50, newThisWeek: 10, affordable: 5 }, photos: ["https://example.com/real.jpg"] });
  vi.mocked(loadBudgetDigest).mockResolvedValue({ total: 100, cities: ["Amsterdam"], photos: [] });
  vi.mocked(loadTodayDigest).mockResolvedValue({ total: 20, cities: ["Eindhoven"], photos: [] });
  vi.mocked(loadHighlight).mockResolvedValue(null);
});

describe("dagelijkse Facebook-plaatsing", () => {
  it("plaatst alleen om 19:30 Nederlandse tijd, zowel in zomer als winter", () => {
    expect(isDutchPostingTime(now)).toBe(true);
    expect(isDutchPostingTime(new Date("2026-07-01T17:30:00Z"))).toBe(true);
    expect(isDutchPostingTime(new Date("2026-07-01T18:30:00Z"))).toBe(false);
    expect(isDutchPostingTime(new Date("2026-12-14T17:30:00Z"))).toBe(false);
  });
  it("gebruikt de Nederlandse kalenderdag voor nieuw vandaag, ook rond de zomertijdwisseling", () => {
    expect(dutchDayWindow(now)).toEqual({ start: "2026-12-13T23:00:00.000Z", end: "2026-12-14T23:00:00.000Z" });
    expect(dutchDayWindow(new Date("2026-03-29T17:30:00Z"))).toEqual({ start: "2026-03-28T23:00:00.000Z", end: "2026-03-29T22:00:00.000Z" });
  });
  it("plaatst nooit een tweede bericht voor dezelfde dag", async () => {
    const store = db({ status: "published", facebook_post_id: "123" });
    const publish = vi.fn();
    expect(await runDailyDigest(store, {}, caption, publish, now)).toMatchObject({ skipped: true, reason: "already_claimed" });
    expect(publish).not.toHaveBeenCalled();
    expect(store.insert).not.toHaveBeenCalled();
  });
  it("voorkomt dubbele posts bij twee gelijktijdige claims", async () => {
    const store = db(null, { code: "23505" });
    const publish = vi.fn();
    expect(await runDailyDigest(store, {}, caption, publish, now)).toMatchObject({ skipped: true, reason: "already_claimed" });
    expect(publish).not.toHaveBeenCalled();
  });
  it("maakt een voorbeeld zonder een bericht te plaatsen of op te slaan", async () => {
    const store = db();
    const publish = vi.fn();
    const result = await runDailyDigest(store, { dry_run: true }, caption, publish, now);
    expect(result).toMatchObject({ dry_run: true, kind: "city" });
    const url = new URL(String(result.url));
    expect(url.searchParams.get("utm_content")).toMatch(/-2026-12-14$/);
    expect(String(result.caption)).toContain(String(result.url));
    expect(store.insert).not.toHaveBeenCalled();
    expect(publish).not.toHaveBeenCalled();
  });
  it("slaat het bevestigde Facebook-bericht op", async () => {
    const store = db();
    const publish = vi.fn().mockResolvedValue({ success: true, postId: "page_123" });
    expect(await runDailyDigest(store, {}, caption, publish, now)).toMatchObject({ success: true, postId: "page_123" });
    expect(store.insert).toHaveBeenCalledOnce();
    expect(store.update).toHaveBeenCalledWith(expect.objectContaining({ status: "published", facebook_post_id: "page_123" }));
  });
  it("bewaart een onzekere timeout zodat deze niet blind opnieuw wordt geplaatst", async () => {
    const store = db();
    const publish = vi.fn().mockRejectedValue(new Error("timeout"));
    await expect(runDailyDigest(store, {}, caption, publish, now)).rejects.toThrow("timeout");
    expect(store.update).toHaveBeenCalledWith({ status: "uncertain", error: "timeout" });
  });
  it("schakelt bij te weinig budgetaanbod over naar een stad met voldoende woningen", async () => {
    vi.mocked(loadBudgetDigest).mockResolvedValue({ total: 0, cities: [], photos: [] });
    expect(await prepareDigest({}, planForDate(new Date("2026-12-16T18:30:00Z")), caption)).toMatchObject({ kind: "city" });
  });
  it("slaat over als geen geschikte stad voldoende aanbod heeft", async () => {
    vi.mocked(loadCityDigest).mockResolvedValue({ stats: { total: 2, newThisWeek: 0, affordable: 0 }, photos: [] });
    expect(await prepareDigest({}, planForDate(now), caption)).toBeNull();
  });
});
