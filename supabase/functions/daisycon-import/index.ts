import { submitToIndexNow } from "../_shared/indexNow.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { propertyUrl } from "../_shared/propertyUrl.ts";
import { requireAdmin } from "../_shared/auth.ts";
import { normalizeAffiliateUrl } from "../_shared/affiliateUrl.ts";
import { refreshSeenListings, updateExistingListings } from "./syncExisting.ts";
import { normalizeCityName } from "../_shared/cityName.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const DAISYCON_TOKEN_URL = "https://login.daisycon.com/oauth/access-token";
const DAISYCON_CLI_REDIRECT = "https://login.daisycon.com/oauth/cli";
const SYSTEM_USER_ID = "dbf1773b-5120-458f-8719-590b9fa4c787";

const SITE_URL = "https://www.woonaanbod-nl.nl";

async function postDaisyconToken(payload: Record<string, string | undefined>) {
  const requestPayload = {
    ...payload,
    client_id: payload.client_id?.trim(),
    client_secret: payload.client_secret?.trim() ?? "",
  };

  const send = (clientSecret: string) => fetch(DAISYCON_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Object.fromEntries(Object.entries({ ...requestPayload, client_secret: clientSecret || undefined }).filter(([, v]) => v !== undefined && v !== ""))),
  });

  let response = await send(requestPayload.client_secret);
  if (!response.ok && requestPayload.client_secret) {
    const text = await response.clone().text();
    if (text.includes("invalid_client") || text.includes("client_secret")) {
      response = await send("");
    }
  }

  return response;
}


async function getValidAccessToken(supabase: any): Promise<string> {
  const { data: tokenRow, error } = await supabase
    .from("daisycon_tokens")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (error || !tokenRow) {
    throw new Error("Daisycon not connected. Please authenticate first.");
  }

  const expiresAt = new Date(tokenRow.expires_at).getTime();
  if (Date.now() < expiresAt - 2 * 60 * 1000) {
    return tokenRow.access_token;
  }

  console.log("Refreshing Daisycon access token...");
  const clientId = Deno.env.get("DAISYCON_CLIENT_ID")?.trim()!;
  const clientSecret = Deno.env.get("DAISYCON_CLIENT_SECRET")?.trim()!;

  const tokenResponse = await postDaisyconToken({
    grant_type: "refresh_token",
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: DAISYCON_CLI_REDIRECT,
    refresh_token: tokenRow.refresh_token,
  });

  if (!tokenResponse.ok) {
    const errText = await tokenResponse.text();
    throw new Error(`Token refresh failed [${tokenResponse.status}]: ${errText}`);
  }

  const newTokens = await tokenResponse.json();

  await supabase
    .from("daisycon_tokens")
    .update({
      access_token: newTokens.access_token,
      refresh_token: newTokens.refresh_token,
      expires_at: new Date(Date.now() + 29 * 60 * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", tokenRow.id);

  return newTokens.access_token;
}

interface DaisyconProduct {
  // Standard datafeed fields
  title?: string;
  description?: string;
  price?: number | string;
  price_old?: number | string;
  link?: string;
  link_url?: string;
  deeplink?: string;
  url?: string;
  affiliate_url?: string;
  click_url?: string;
  tracking_url?: string;
  link_to_product?: string;
  product_url?: string;
  image_url?: string;
  image_large?: string;
  image_url_large?: string;
  additional_image_urls?: string[];
  extra_image_url_1?: string;
  extra_image_url_2?: string;
  extra_image_url_3?: string;
  city?: string;
  address?: string;
  street?: string;
  house_number?: string;
  housenumber?: string;
  zipcode?: string;
  postal_code?: string;
  postcode?: string;
  surface?: number | string;
  surface_area?: number | string;
  living_area?: number | string;
  floor_area?: number | string;
  woonoppervlakte?: string;
  rooms?: number | string;
  number_of_rooms?: number | string;
  bedrooms?: number | string;
  number_of_bedrooms?: number | string;
  slaapkamers?: string;
  bathrooms?: number | string;
  available_from?: string;
  property_type?: string;
  type_of_property?: string;
  type?: string;
  category?: string;
  listing_type?: string;
  contract_type?: string;
  rent_buy?: string;
  soort_aanbod?: string;
  in_stock?: string;
  sku?: string;
  daisycon_unique_id?: string;
  province?: string;
  latitude?: number | string;
  longitude?: number | string;
  lat?: number | string;
  lng?: number | string;
  lon?: number | string;
  geo_lat?: number | string;
  geo_lng?: number | string;
  geo_latitude?: number | string;
  geo_longitude?: number | string;
  build_year?: number | string;
  construction_year?: number | string;
  bouwjaar?: number | string;
  year_built?: number | string;
  energy_label?: string;
  energy_class?: string;
  energielabel?: string;
  energy_rating?: string;
  [key: string]: unknown;
}

function stripHtml(html: string): string {
  // Remove HTML tags and decode common entities
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function flattenProduct(raw: any): DaisyconProduct {
  // Handle nested format: { update_info: {}, product_info: {} }
  if (raw.product_info && typeof raw.product_info === "object") {
    const merged = { ...raw.product_info };
    if (raw.update_info) {
      merged.daisycon_unique_id = raw.update_info.daisycon_unique_id;
    }
    return merged as DaisyconProduct;
  }
  return raw as DaisyconProduct;
}

function extractProducts(feedData: any): DaisyconProduct[] {
  let rawProducts: any[] = [];

  if (Array.isArray(feedData)) {
    rawProducts = feedData;
  } else if (feedData.datafeed?.programs) {
    // Format: { datafeed: { programs: [{ products: [...] }] } }
    for (const prog of feedData.datafeed.programs) {
      if (prog.products && Array.isArray(prog.products)) {
        rawProducts.push(...prog.products);
      }
    }
  } else if (feedData.datafeed?.product_info) {
    const pi = feedData.datafeed.product_info;
    rawProducts = Array.isArray(pi) ? pi : [pi];
  } else if (feedData.product_info) {
    const pi = feedData.product_info;
    rawProducts = Array.isArray(pi) ? pi : [pi];
  } else if (feedData.products) {
    rawProducts = feedData.products;
  } else if (feedData.items) {
    rawProducts = feedData.items;
  } else if (feedData.datafeed) {
    const df = feedData.datafeed;
    rawProducts = Array.isArray(df) ? df : [df];
  }

  return rawProducts.map(flattenProduct);
}

function buildAffiliateLink(product: DaisyconProduct, feedMediaId: number, feedProgramId: number): string | null {
  // Check for existing affiliate link in product data
  const existing = product.link || product.link_url || product.deeplink || 
    product.url || product.affiliate_url || product.click_url ||
    product.tracking_url || product.link_to_product || product.product_url;
  if (existing && typeof existing === "string") {
    return normalizeAffiliateUrl(existing);
  }

  // Build Daisycon tracking link from SKU/unique ID
  const uniqueId = product.daisycon_unique_id || product.sku;
  if (uniqueId) {
    return normalizeAffiliateUrl(`https://ds1.nl/c/?wi=${feedMediaId}&si=${feedProgramId}&li=${uniqueId}&ws=`);
  }

  return null;
}

function mapDaisyconToProperty(product: DaisyconProduct, sourceSite: string, sourceUrl: string) {
  const price = parseFloat(String(product.price || "0")) || 0;
  const street = product.street || product.address || "";
  const houseNumber = product.house_number || product.housenumber || "";
  const city = normalizeCityName(product.city || "");
  const postalCode = product.zipcode || product.postal_code || product.postcode || "";
  const surface = parseInt(String(
    product.floor_area || product.surface || product.surface_area || 
    product.living_area || product.woonoppervlakte || "0"
  )) || null;
  // Bedrooms and total rooms are separate facts: a room total is never stored as bedrooms.
  const firstCount = (...values: unknown[]) => values.map((value) => parseInt(String(value ?? ""))).find((value) => value > 0) ?? null;
  const bedrooms = firstCount(product.number_of_bedrooms, product.bedrooms, product.slaapkamers);
  const rooms = firstCount(product.number_of_rooms, product.rooms);
  // Feeds use empty strings and 9999-12-31 for "unknown"; only a real date is kept.
  const availableMatch = /^(\d{4})-\d{2}-\d{2}/.exec(String(product.available_from ?? ""));
  const availableFrom = availableMatch && Number(availableMatch[1]) >= 2020 && Number(availableMatch[1]) <= 2100 ? availableMatch[0] : null;
  const bathrooms = parseInt(String(product.bathrooms || "0")) || null;

  // Extract coordinates
  const lat = parseFloat(String(
    product.latitude || product.lat || product.geo_lat || product.geo_latitude || "0"
  )) || null;
  const lng = parseFloat(String(
    product.longitude || product.lng || product.lon || product.geo_lng || product.geo_longitude || "0"
  )) || null;

  // Extract build year
  const buildYear = parseInt(String(
    product.build_year || product.construction_year || product.bouwjaar || product.year_built || "0"
  )) || null;

  // Extract energy label
  const rawEnergy = String(
    product.energy_label || product.energy_class || product.energielabel || product.energy_rating || ""
  ).toUpperCase().trim();
  const validLabels = ["A++", "A+", "A", "B", "C", "D", "E", "F", "G"];
  const energyLabel = validLabels.includes(rawEnergy) ? rawEnergy : null;

  // Determine listing type
  let listingType: "huur" | "koop" = "huur";
  const rentBuy = String(
    product.contract_type || product.rent_buy || product.listing_type || 
    product.soort_aanbod || product.category || product.price_type || ""
  ).toLowerCase();
  if (rentBuy.includes("koop") || rentBuy.includes("buy") || rentBuy.includes("sale")) {
    listingType = "koop";
  }

  // Determine property type - also check building_type field (standard_id=20)
  let propertyType: "appartement" | "huis" | "studio" | "kamer" = "appartement";
  const pType = String(
    product.type_of_property || product.property_type || product.building_type ||
    product.type || product.category || ""
  ).toLowerCase();
  if (pType.includes("huis") || pType.includes("house") || pType.includes("woning") || pType.includes("villa") || pType.includes("tussenwoning") || pType.includes("hoekwoning") || pType.includes("eengezins")) {
    propertyType = "huis";
  } else if (pType.includes("studio")) {
    propertyType = "studio";
  } else if (pType.includes("kamer") || pType.includes("room")) {
    propertyType = "kamer";
  }

  // Collect images - check many common Daisycon field naming patterns
  const images: string[] = [];
  const addImage = (url: unknown) => {
    if (typeof url === "string" && url.trim() && !images.includes(url.trim())) {
      images.push(url.trim());
    }
  };
  
  // Handle "images" field (Daisycon standard_id=20 format)
  let rawImages: any = product.images;
  if (rawImages) {
    // Unwrap { img: [...] } or { img: { location: "..." } } format
    if (!Array.isArray(rawImages) && typeof rawImages === "object" && rawImages.img) {
      rawImages = Array.isArray(rawImages.img) ? rawImages.img : [rawImages.img];
    }
    
    if (Array.isArray(rawImages)) {
      for (const img of rawImages) {
        if (typeof img === "string" && img) {
          addImage(img);
        } else if (img && typeof img === "object") {
          const imgUrl = (img as any).location || (img as any).url || (img as any).image || 
                         (img as any).src || (img as any).image_url;
          addImage(imgUrl);
        }
      }
    } else if (typeof rawImages === "string" && rawImages) {
      const urls = rawImages.includes(",") ? rawImages.split(",") : 
                   rawImages.includes("|") ? rawImages.split("|") : [rawImages];
      for (const u of urls) addImage(u);
    }
  }

  // Always check individual image fields (not just as fallback)
  addImage(product.image_large || product.image_url_large);
  addImage(product.image_url);
  if (product.additional_image_urls && Array.isArray(product.additional_image_urls)) {
    for (const u of product.additional_image_urls) addImage(u);
  }
  // Check image_url_1..20, extra_image_url_1..20, image_1..20, photo_1..20
  for (let i = 1; i <= 20; i++) {
    addImage(product[`image_url_${i}`]);
    addImage(product[`extra_image_url_${i}`]);
    addImage(product[`image_${i}`]);
    addImage(product[`photo_${i}`]);
    addImage(product[`foto_${i}`]);
    addImage(product[`picture_${i}`]);
  }

  // Check any remaining keys that look like image URLs
  for (const [key, val] of Object.entries(product)) {
    if (typeof val === "string" && /^https?:\/\/.*\.(jpg|jpeg|png|webp|gif)/i.test(val) && 
        /image|img|photo|picture|foto/i.test(key) && !images.includes(val)) {
      addImage(val);
    }
  }

  // Build a descriptive title instead of using generic ones like "appartement"
  const rawTitle = product.title || "";
  const genericTitles = ["appartement", "huis", "studio", "kamer", "woning", "room", "house", "apartment"];
  const isGeneric = !rawTitle || genericTitles.includes(rawTitle.trim().toLowerCase());

  let title: string;
  if (isGeneric) {
    const typeLabel = propertyType === "huis" ? "Huis" : propertyType === "studio" ? "Studio" : propertyType === "kamer" ? "Kamer" : "Appartement";
    const actionLabel = listingType === "koop" ? "te koop" : "te huur";
    if (street && city) {
      title = `${typeLabel} ${actionLabel} aan ${street}${houseNumber ? ` ${houseNumber}` : ""}, ${city}`;
    } else if (city) {
      title = `${typeLabel} ${actionLabel} in ${city}`;
    } else {
      title = `${typeLabel} ${actionLabel}`;
    }
  } else {
    title = rawTitle;
  }

  return {
    title,
    street: street || "Onbekend",
    house_number: houseNumber || "-",
    city: city || "Onbekend",
    postal_code: postalCode || "0000AA",
    price,
    listing_type: listingType,
    property_type: propertyType,
    surface_area: surface,
    bedrooms,
    rooms,
    available_from: availableFrom,
    bathrooms,
    latitude: lat,
    longitude: lng,
    build_year: buildYear,
    energy_label: energyLabel,
    description: product.description ? stripHtml(product.description) : null,
    images,
    source_url: sourceUrl,
    source_site: sourceSite,
    user_id: SYSTEM_USER_ID,
    status: "actief" as const,
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const gate = await requireAdmin(req, corsHeaders);
  if (gate.response) return gate.response;

  const startTime = Date.now();
  const TIME_BUDGET_MS = 105_000; // stay well under the 150s platform idle timeout

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const publisherId = Deno.env.get("DAISYCON_PUBLISHER_ID");

    if (!publisherId) {
      throw new Error("DAISYCON_PUBLISHER_ID not configured");
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const body = await req.json().catch(() => ({}));
    const feedId = body.feed_id;

    // Get valid access token
    const accessToken = await getValidAccessToken(supabase);

    // Get active feeds
    let feedQuery = supabase.from("daisycon_feeds").select("*").eq("is_active", true);
    if (feedId) {
      feedQuery = feedQuery.eq("id", feedId);
    }
    const { data: feeds, error: feedsErr } = await feedQuery;
    if (feedsErr) throw feedsErr;

    if (!feeds || feeds.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No active feeds to import", imported: 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Round-robin: process the feed that hasn't been imported the longest first.
    // This guarantees every feed gets a turn (otherwise large feeds like Kamernet
    // eat the entire time budget and Huurwoningen.nl / Huurzone.nl never run).
    if (!feedId) {
      feeds.sort((a: any, b: any) => {
        const aTime = a.last_import_at ? new Date(a.last_import_at).getTime() : 0;
        const bTime = b.last_import_at ? new Date(b.last_import_at).getTime() : 0;
        return aTime - bTime; // oldest (or never imported) first
      });
      console.log(`Feed processing order: ${feeds.map((f: any) => `${f.name} (last: ${f.last_import_at || 'never'})`).join(', ')}`);
      // One feed per invocation: a single large feed needs more time than the
      // platform allows, so the cron runs several times and rotation covers all.
      feeds.splice(1);
      // Claim the turn immediately so a cut-off run still rotates onward.
      await supabase
        .from("daisycon_feeds")
        .update({ last_import_at: new Date().toISOString() })
        .eq("id", feeds[0].id);
    }


    // Create import job for progress tracking
    const { data: job } = await supabase
      .from("import_jobs")
      .insert({
        type: "daisycon",
        status: "running",
        feed_id: feedId || null,
        total_feeds: feeds.length,
        processed_feeds: 0,
        message: `Importeren van ${feeds.length} feed(s)...`,
      })
      .select("id")
      .single();
    const jobId = job?.id;

    let totalImported = 0;
    let totalSkipped = 0;
    let totalUpdated = 0;
    let totalDeactivated = 0;
    const indexNowUrls: string[] = [];
    const results: { feed: string; imported: number; updated: number; skipped: number; deactivated: number; error?: string }[] = [];
    // Collect all active source URLs across all feeds for deactivation check
    const allActiveSourceUrls = new Set<string>();

    const skippedFeeds: string[] = [];

    for (let feedIndex = 0; feedIndex < feeds.length; feedIndex++) {
      const feed = feeds[feedIndex];

      // Time budget check: skip remaining feeds if running low on time
      const elapsed = Date.now() - startTime;
      if (elapsed > TIME_BUDGET_MS && feedIndex > 0) {
        const remaining = feeds.slice(feedIndex).map((f: any) => f.name);
        console.log(`Time budget exceeded (${Math.round(elapsed / 1000)}s). Skipping feeds: ${remaining.join(', ')}`);
        skippedFeeds.push(...remaining);
        break;
      }

      // Update job progress
      if (jobId) {
        await supabase.from("import_jobs").update({
          processed_feeds: feedIndex,
          feed_name: feed.name,
          message: `Bezig met feed "${feed.name}" (${feedIndex + 1}/${feeds.length})...`,
          imported: totalImported,
          updated: totalUpdated,
          skipped: totalSkipped,
        }).eq("id", jobId);
      }
      try {
        let feedUrl = feed.feed_url;
        let responseText = "";

        if (feedUrl) {
          // Use the custom feed URL, but request JSON format
          const urlObj = new URL(feedUrl);
          urlObj.searchParams.set("type", "json");
          feedUrl = urlObj.toString();

          console.log(`Importing feed: ${feed.name} (custom URL)`);
          console.log(`Feed URL: ${feedUrl}`);

          const feedResponse = await fetch(feedUrl, { headers: { Accept: "application/json" } });
          if (!feedResponse.ok) {
            const errText = await feedResponse.text();
            console.error(`Feed fetch failed for ${feed.name}: ${feedResponse.status} - ${errText.substring(0, 500)}`);
            results.push({ feed: feed.name, imported: 0, skipped: 0, error: `HTTP ${feedResponse.status}` });
            continue;
          }
          responseText = await feedResponse.text();
        } else {
          // Try multiple standard_ids to find the one that works
          const standardIds = [1, 20, 2, 3, 4, 5, 10, 15];
          let found = false;
          for (const stdId of standardIds) {
            const tryUrl = `https://daisycon.io/datafeed/?program_id=${feed.program_id}&media_id=${feed.media_id}&standard_id=${stdId}&language_code=nl&locale_id=1&type=json&rawdata=false&encoding=utf8`;
            console.log(`Trying feed: ${feed.name} with standard_id=${stdId}`);
            const feedResponse = await fetch(tryUrl, { headers: { Accept: "application/json" } });
            if (feedResponse.status === 200) {
              const text = await feedResponse.text();
              if (text.length > 10 && (text.startsWith('[') || text.startsWith('{'))) {
                responseText = text;
                feedUrl = tryUrl;
                found = true;
                console.log(`Found working feed for ${feed.name} with standard_id=${stdId}`);
                break;
              }
            } else {
              await feedResponse.text(); // drain
            }
          }
          if (!found) {
            console.error(`No working feed found for ${feed.name} across standard_ids`);
            results.push({ feed: feed.name, imported: 0, skipped: 0, error: "Geen werkende feed URL gevonden" });
            continue;
          }
        }

        console.log(`Feed URL: ${feedUrl}`);

        let feedData: any;
        try {
          feedData = JSON.parse(responseText);
        } catch {
          console.error(`Feed ${feed.name}: Response is not valid JSON. First 500 chars: ${responseText.substring(0, 500)}`);
          results.push({ feed: feed.name, imported: 0, skipped: 0, error: "Response is not valid JSON" });
          continue;
        }

        const products = extractProducts(feedData);

        console.log(`Feed ${feed.name}: ${products.length} products found`);
        if (products.length > 0) {
          const sampleKeys = Object.keys(products[0]);
          console.log(`Feed ${feed.name}: Sample product keys: ${sampleKeys.join(", ")}`);
          // Log geo/building related keys
          const geoKeys = sampleKeys.filter(k => /lat|lng|lon|geo|coord|build|year|bouw|energy|energi|label/i.test(k));
          console.log(`Feed ${feed.name}: Geo/building keys: ${JSON.stringify(geoKeys)}`);
          for (const k of geoKeys) {
            console.log(`Feed ${feed.name}: ${k} = ${JSON.stringify(products[0][k])}`);
          }
          // Log image and all keys
          const imageKeys = sampleKeys.filter(k => /image|img|photo|picture|foto/i.test(k));
          console.log(`Feed ${feed.name}: Image-related keys: ${JSON.stringify(imageKeys)}`);
          // Log first 3000 chars of first product to see ALL available fields
          console.log(`Feed ${feed.name}: First product sample: ${JSON.stringify(products[0]).substring(0, 3000)}`);
        }

        if (products.length === 0) {
          console.log(`Feed ${feed.name}: No products. Response keys: ${Object.keys(feedData).join(", ")}`);
          results.push({ feed: feed.name, imported: 0, skipped: 0, error: "No products in feed" });
          continue;
        }

        let imported = 0;
        let skipped = 0;
        let updated = 0;

        // Map all products to property data
        const allPropertyData: any[] = [];
        for (const product of products) {
          const sourceUrl = buildAffiliateLink(product, feed.media_id, feed.program_id);
          if (!sourceUrl) {
            skipped++;
            continue;
          }
          const propData = mapDaisyconToProperty(product, feed.name, sourceUrl);
          allPropertyData.push(propData);
          allActiveSourceUrls.add(sourceUrl);
        }

        console.log(`Feed ${feed.name}: ${allPropertyData.length} valid products to process`);

        // Load existing properties for this feed by source_site (paginated).
        // NOTE: filtering with .in("source_url", [...]) built request URLs of
        // ~100KB which the API rejected, so nothing was found and every item
        // was treated as new.
        const wantedUrls = new Set(allPropertyData.map((p) => p.source_url));
        const existingMap = new Map<string, { id: string; status: string; images: string[]; title: string; bedrooms: number | null; latitude: number | null; longitude: number | null; build_year: number | null; energy_label: string | null; updated_at: string | null }>();

        const PAGE = 1000;
        for (let offset = 0; ; offset += PAGE) {
          const { data: existingRows, error: existingErr } = await supabase
            .from("properties")
            .select("id, source_url, status, images, title, bedrooms, latitude, longitude, build_year, energy_label, updated_at")
            .eq("source_site", feed.name)
            .order("id", { ascending: true })
            .range(offset, offset + PAGE - 1);
          if (existingErr) {
            console.error(`Feed ${feed.name}: existing lookup failed: ${existingErr.message}`);
            throw existingErr;
          }
          if (!existingRows || existingRows.length === 0) break;
          for (const row of existingRows) {
            if (row.source_url && wantedUrls.has(row.source_url)) {
              existingMap.set(row.source_url, { id: row.id, status: row.status, images: row.images || [], title: row.title, bedrooms: row.bedrooms, latitude: row.latitude, longitude: row.longitude, build_year: row.build_year, energy_label: row.energy_label, updated_at: row.updated_at });
            }
          }
          if (existingRows.length < PAGE) break;
        }

        console.log(`Feed ${feed.name}: ${existingMap.size} existing properties found`);

        // Confirm ALL observed listings before inserts/enrichment spend the budget.
        // Never touch absent URLs or listings belonging to another source.
        const seenAt = new Date().toISOString();
        await refreshSeenListings([...existingMap.values()].map(row => row.id), async (ids) => {
          const { error } = await supabase.from("properties")
            .update({ last_checked_at: seenAt, status: "actief" }).in("id", ids);
          if (error) throw error;
        });


        // Separate new inserts from updates
        const toInsert: any[] = [];
        const genericTitles = ["appartement", "huis", "studio", "kamer", "woning", "room", "house", "apartment"];
        // Insert NEW listings first: the per-row update loop below can run out
        // of time, and new listings must never be starved by it.
        for (const pd of allPropertyData) if (!existingMap.has(pd.source_url)) toInsert.push(pd);
        // Batch insert new properties in chunks of 100
        console.log(`Feed ${feed.name}: inserting ${toInsert.length} new properties in batches...`);
        for (let i = 0; i < toInsert.length; i += 100) {
          // Check time budget within large insert loops
          if (Date.now() - startTime > TIME_BUDGET_MS) {
            console.log(`Feed ${feed.name}: Time budget exceeded during inserts at batch ${i}/${toInsert.length}`);
            skipped += toInsert.length - i;
            break;
          }

          const batch = toInsert.slice(i, i + 100);
          // Plain insert: the source_url unique index is partial, so an
          // ON CONFLICT upsert always fails (42P10). Duplicates are already
          // filtered above; the fallback below handles any leftover conflict.
          const { error: batchErr, data: insertedData } = await supabase
            .from("properties")
            .insert(batch)
            .select("id, slug, address_slug, city, listing_type");

          
          if (batchErr) {
            // If batch fails (e.g. duplicate), try individual inserts
            console.warn(`Batch insert error at ${i}: ${batchErr.message}, falling back to individual inserts`);
            for (const item of batch) {
              const { data: singleData, error: singleErr } = await supabase
                .from("properties")
                .insert(item)
                .select("id, slug, address_slug, city, listing_type")
                .single();
              if (singleErr) {
                skipped++;
              } else {
                imported++;
                if (singleData) indexNowUrls.push(propertyUrl(singleData as any));
              }
            }
          } else {
            imported += insertedData?.length || batch.length;
            if (insertedData) {
              for (const row of insertedData) {
                indexNowUrls.push(propertyUrl(row as any));
              }
            }
          }
          // Submit right away so an import cut short by time limits still reports its new pages.
          if (indexNowUrls.length > 0) await submitToIndexNow(indexNowUrls.splice(0));

          // Update job progress periodically
          if (jobId && i % 500 === 0) {
            await supabase.from("import_jobs").update({
              imported: totalImported + imported,
              updated: totalUpdated + updated,
              skipped: totalSkipped + skipped,
              message: `Feed "${feed.name}": ${imported + updated + skipped}/${allPropertyData.length} verwerkt...`,
            }).eq("id", jobId);
          }
        }

        // Oldest enrichment first so a stable feed order cannot starve the tail.
        const existingData = allPropertyData.filter(pd => existingMap.has(pd.source_url))
          .sort((a, b) => (existingMap.get(a.source_url)?.updated_at ?? "")
            .localeCompare(existingMap.get(b.source_url)?.updated_at ?? ""));
        const updateResult = await updateExistingListings(existingData,
          () => Date.now() - startTime <= TIME_BUDGET_MS,
          async (propData) => {
          const existing = existingMap.get(propData.source_url);
          if (existing) {
            // Always sync ALL fields from feed to keep data fresh
            const updates: Record<string, any> = {};
            
            // Reactivate if inactive
            if (existing.status === "inactief") {
              updates.status = "actief";
            }
            
            // Always update images if feed has them
            if (propData.images.length > 0) {
              updates.images = propData.images;
            }
            
            // Update title if current is generic
            if (existing.title && genericTitles.includes(existing.title.trim().toLowerCase())) {
              updates.title = propData.title;
            }
            
            // Always update these fields from the feed if available
            if (propData.latitude) {
              updates.latitude = propData.latitude;
              updates.longitude = propData.longitude;
            }
            if (propData.build_year) updates.build_year = propData.build_year;
            if (propData.energy_label) updates.energy_label = propData.energy_label;
            if (propData.price) updates.price = propData.price;
            if (propData.surface_area) updates.surface_area = propData.surface_area;
            if (propData.rooms) updates.rooms = propData.rooms;
            if (propData.bedrooms) updates.bedrooms = propData.bedrooms;
            // Older imports copied the room total into bedrooms; clear that copy once the total is stored on its own.
            else if (propData.rooms && existing.bedrooms === propData.rooms) updates.bedrooms = null;
            if (propData.available_from) updates.available_from = propData.available_from;
            if (propData.bathrooms) updates.bathrooms = propData.bathrooms;
            if (propData.description) updates.description = propData.description;
            if (propData.street && propData.street !== "Onbekend") updates.street = propData.street;
            if (propData.house_number && propData.house_number !== "-") updates.house_number = propData.house_number;
            if (propData.city && propData.city !== "Onbekend") updates.city = propData.city;
            if (propData.postal_code && propData.postal_code !== "0000AA") updates.postal_code = propData.postal_code;
            
            if (Object.keys(updates).length > 0) {
              updates.updated_at = new Date().toISOString();
              updates.last_checked_at = new Date().toISOString();
              const { error } = await supabase.from("properties").update(updates).eq("id", existing.id);
              if (error) {
                console.warn(`Feed ${feed.name}: update failed for ${existing.id}: ${error.message}`);
                return false;
              }
              return true;
            }
          }
          return false;
        });
        updated += updateResult.updated;
        skipped += updateResult.skipped;



        // Update feed stats
        await supabase
          .from("daisycon_feeds")
          .update({
            last_import_at: new Date().toISOString(),
            properties_imported: (feed.properties_imported || 0) + imported,
            updated_at: new Date().toISOString(),
          })
          .eq("id", feed.id);

        totalImported += imported;
        totalSkipped += skipped;
        totalUpdated += updated;
        results.push({ feed: feed.name, imported, updated, skipped, deactivated: 0 });

        console.log(`Feed ${feed.name}: ${imported} imported, ${updated} updated, ${skipped} skipped`);
      } catch (feedErr) {
        const msg = feedErr instanceof Error ? feedErr.message : "Unknown error";
        console.error(`Error processing feed ${feed.name}:`, msg);
        results.push({ feed: feed.name, imported: 0, skipped: 0, deactivated: 0, error: msg });
      }
    }
    // Note: Deactivation is handled by the separate deactivate-properties function

    // Submit new URLs to IndexNow for instant indexing
    await submitToIndexNow(indexNowUrls);

    if (jobId) {
      const skippedMsg = skippedFeeds.length > 0 ? ` (${skippedFeeds.join(', ')} overgeslagen wegens timeout)` : '';
      await supabase.from("import_jobs").update({
        status: "completed",
        processed_feeds: feeds.length - skippedFeeds.length,
        imported: totalImported,
        updated: totalUpdated,
        skipped: totalSkipped,
        message: `Klaar: ${totalImported} nieuw, ${totalUpdated} bijgewerkt, ${totalSkipped} overgeslagen, ${totalDeactivated} gedeactiveerd${skippedMsg}`,
        completed_at: new Date().toISOString(),
      }).eq("id", jobId);
    }

    return new Response(
      JSON.stringify({
        success: true,
        total_imported: totalImported,
        total_updated: totalUpdated,
        total_skipped: totalSkipped,
        total_deactivated: totalDeactivated,
        job_id: jobId,
        results,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Daisycon import error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
