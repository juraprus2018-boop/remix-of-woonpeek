import {
  budgetCaption, budgetUrl, cityCaption, cityUrl, MIN_CITY_LISTINGS, MIN_TODAY_LISTINGS,
  planForDate, todayCaption, todayUrl, trackedUrl, type DailyPlan,
} from "./dailyPlan.ts";
import { loadBudgetDigest, loadCityDigest, loadHighlight, loadTodayDigest } from "./dailyData.ts";
import { facebookPropertyUrl } from "../_shared/facebookPropertyUrl.ts";

// deno-lint-ignore no-explicit-any
type Db = any;
export interface PreparedDigest {
  kind: "city" | "budget" | "today" | "highlight";
  city: string | null;
  url: string;
  caption: string;
  photos: string[];
  propertyId?: string;
}
export interface PublishResult { success: boolean; postId?: string; error?: string }

export function isDutchPostingTime(now: Date): boolean {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Amsterdam", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  return parts.find((p) => p.type === "hour")?.value === "19" &&
    parts.find((p) => p.type === "minute")?.value === "30";
}

export async function prepareDigest(db: Db, plan: DailyPlan, propertyCaption: (p: any) => string): Promise<PreparedDigest | null> {
  if (plan.kind === "budget") {
    const data = await loadBudgetDigest(db);
    if (data.total >= MIN_CITY_LISTINGS) return {
      kind: "budget", city: null, url: budgetUrl(),
      caption: budgetCaption(data.total, data.cities, plan.rotation), photos: data.photos,
    };
  }
  if (plan.kind === "today") {
    const data = await loadTodayDigest(db);
    if (data.total >= MIN_TODAY_LISTINGS) return {
      kind: "today", city: null, url: todayUrl(),
      caption: todayCaption(data.total, data.cities, plan.rotation), photos: data.photos,
    };
  }
  if (plan.kind === "highlight") {
    const property = await loadHighlight(db);
    if (property) {
      const url = trackedUrl(facebookPropertyUrl(property as any), "uitgelichte-woning");
      const rawUrl = facebookPropertyUrl(property as any);
      const photos = Array.isArray(property.images) ? [...new Set(property.images.filter((p): p is string => typeof p === "string" && /^https?:\/\//.test(p)))].slice(0, 3) : [];
      return {
        kind: "highlight", city: String(property.city || "Nederland"), url,
        caption: propertyCaption(property).replace(rawUrl, url), photos,
        propertyId: String(property.id),
      };
    }
  }
  // Te weinig aanbod voor het onderwerp: gebruik de eerstvolgende stad met voldoende woningen.
  for (const c of plan.cities) {
    const data = await loadCityDigest(db, c);
    if (data.stats.total >= MIN_CITY_LISTINGS) return {
      kind: "city", city: c.name, url: cityUrl(c),
      caption: cityCaption(c, data.stats, plan.rotation), photos: data.photos,
    };
  }
  return null;
}

/** Eén claim per Nederlandse datum voorkomt dubbele posts, ook bij overlappende uitvoeringen. */
export async function runDailyDigest(
  db: Db,
  body: Record<string, unknown>,
  propertyCaption: (p: any) => string,
  publish: (digest: PreparedDigest) => Promise<PublishResult>,
  now = new Date(),
): Promise<Record<string, unknown>> {
  if (body.scheduled === true && !isDutchPostingTime(now)) return { skipped: true, reason: "outside_posting_time" };
  const previewDate = body.dry_run === true && typeof body.preview_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.preview_date)
    ? new Date(`${body.preview_date}T12:00:00Z`) : now;
  if (Number.isNaN(previewDate.getTime())) throw new Error("Invalid preview date");
  const plan = planForDate(previewDate);
  const existing = await db.from("facebook_daily_posts").select("post_date, status, facebook_post_id").eq("post_date", plan.date).maybeSingle();
  if (existing.error) throw existing.error;
  if (body.dry_run !== true && existing.data) return {
    skipped: true, reason: "already_claimed", date: plan.date, ...existing.data,
  };
  const digest = await prepareDigest(db, plan, propertyCaption);
  if (!digest) return { skipped: true, reason: "insufficient_listings", date: plan.date };
  // Datum in de meetcode maakt ook herhaalde stadsberichten afzonderlijk meetbaar.
  const measuredUrl = new URL(digest.url);
  measuredUrl.searchParams.set("utm_content", `${measuredUrl.searchParams.get("utm_content") ?? digest.kind}-${plan.date}`);
  const originalUrl = digest.url;
  digest.url = measuredUrl.toString();
  digest.caption = digest.caption.replace(originalUrl, digest.url);
  if (body.dry_run === true) return { dry_run: true, date: plan.date, weekday: plan.weekday, ...digest };

  const claim = await db.from("facebook_daily_posts").insert({
    post_date: plan.date, kind: digest.kind, city: digest.city, url: digest.url, caption: digest.caption, status: "publishing",
  });
  if (claim.error?.code === "23505") return { skipped: true, reason: "already_claimed", date: plan.date };
  if (claim.error) throw claim.error;
  try {
    const result = await publish(digest);
    const saved = await db.from("facebook_daily_posts").update({
      status: result.success ? "published" : "failed",
      facebook_post_id: result.postId ?? null,
      error: result.error ?? null,
    }).eq("post_date", plan.date);
    if (saved.error) throw saved.error;
    if (result.success && digest.propertyId) {
      const marked = await db.from("properties").update({ facebook_posted_at: now.toISOString() }).eq("id", digest.propertyId);
      if (marked.error) console.error("Unable to mark highlighted property:", marked.error.message);
    }
    return { ...result, date: plan.date, kind: digest.kind, city: digest.city, url: digest.url };
  } catch (error) {
    // Een timeout kan betekenen dat Meta al gepubliceerd heeft. Niet blind opnieuw plaatsen.
    const saved = await db.from("facebook_daily_posts").update({
      status: "uncertain", error: error instanceof Error ? error.message : String(error),
    }).eq("post_date", plan.date);
    if (saved.error) console.error("Unable to save daily-post failure:", saved.error.message);
    throw error;
  }
}
