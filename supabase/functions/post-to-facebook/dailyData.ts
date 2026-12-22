// Leest de cijfers en foto's voor het dagelijkse Facebook-bericht uit het actuele huuraanbod.
import { AFFORDABLE_PRICE, BUDGET_MAX_PRICE, type CityStats, type DailyCity, dutchDayWindow } from "./dailyPlan.ts";

// deno-lint-ignore no-explicit-any
type Db = any;

const PROPERTY_FIELDS =
  "id, title, price, listing_type, city, street, house_number, surface_area, bedrooms, rooms, source_site, bathrooms, images, slug, address_slug, property_type, description, energy_label, build_year, source_url";

const rentals = (db: Db, columns: string, options?: Record<string, unknown>) =>
  db.from("properties").select(columns, options).eq("status", "actief").eq("listing_type", "huur");

async function exactCount(query: Db): Promise<number> {
  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}

const head = { count: "exact", head: true };
const since = (hours: number) => new Date(Date.now() - hours * 3600000).toISOString();

/** Eerste foto van verschillende recente woningen, zodat het bericht echt aanbod toont. */
function firstPhotos(rows: Array<{ images: string[] | null }>, max: number): string[] {
  const photos: string[] = [];
  for (const row of rows) {
    const first = (row.images ?? []).find((src) => typeof src === "string" && /^https?:\/\//.test(src.trim()));
    if (first && !photos.includes(first.trim())) photos.push(first.trim());
    if (photos.length >= max) break;
  }
  return photos;
}

/** Plaatsen met de meeste woningen in een al gefilterde, recente selectie. */
function topCities(rows: Array<{ city: string | null }>, max: number): string[] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const name = (row.city ?? "").trim();
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, max).map(([name]) => name);
}

export async function loadCityDigest(db: Db, c: DailyCity): Promise<{ stats: CityStats; photos: string[] }> {
  const inCity = (columns: string, options?: Record<string, unknown>) => rentals(db, columns, options).in("city", c.aliases);
  const [total, newThisWeek, affordable, recent] = await Promise.all([
    exactCount(inCity("id", head)),
    exactCount(inCity("id", head).gte("created_at", since(24 * 7))),
    exactCount(inCity("id", head).gt("price", 0).lte("price", AFFORDABLE_PRICE)),
    inCity("id, images").not("images", "is", null).order("created_at", { ascending: false }).order("id").limit(30),
  ]);
  if (recent.error) throw recent.error;
  return { stats: { total, newThisWeek, affordable }, photos: firstPhotos(recent.data ?? [], 3) };
}

export async function loadBudgetDigest(db: Db): Promise<{ total: number; cities: string[]; photos: string[] }> {
  const inBudget = (columns: string, options?: Record<string, unknown>) =>
    rentals(db, columns, options).gt("price", 0).lte("price", BUDGET_MAX_PRICE);
  const [total, recent] = await Promise.all([
    exactCount(inBudget("id", head)),
    inBudget("id, city, images").not("images", "is", null).order("created_at", { ascending: false }).order("id").limit(200),
  ]);
  if (recent.error) throw recent.error;
  const rows = recent.data ?? [];
  return { total, cities: topCities(rows, 3), photos: firstPhotos(rows, 3) };
}

export async function loadTodayDigest(db: Db): Promise<{ total: number; cities: string[]; photos: string[] }> {
  const { start, end } = dutchDayWindow(new Date());
  const fresh = (columns: string, options?: Record<string, unknown>) =>
    rentals(db, columns, options).gte("created_at", start).lt("created_at", end);
  const [total, recent] = await Promise.all([
    exactCount(fresh("id", head)),
    fresh("id, city, images").order("created_at", { ascending: false }).order("id").limit(500),
  ]);
  if (recent.error) throw recent.error;
  const rows = recent.data ?? [];
  return { total, cities: topCities(rows, 3), photos: firstPhotos(rows, 3) };
}

/** Eén recente, nog niet geplaatste huurwoning met de meeste foto's. */
export async function loadHighlight(db: Db): Promise<Record<string, unknown> | null> {
  const { data, error } = await rentals(db, PROPERTY_FIELDS)
    .is("facebook_posted_at", null)
    .gte("created_at", since(24 * 14))
    .gt("price", 0)
    .order("created_at", { ascending: false })
    .order("id")
    .limit(60);
  if (error) throw error;
  const photoCount = (row: { images: string[] | null }) => new Set((row.images ?? []).filter(Boolean)).size;
  const best = [...(data ?? [])].filter((row) => photoCount(row) >= 3).sort((a, b) => photoCount(b) - photoCount(a))[0];
  return best ?? null;
}
