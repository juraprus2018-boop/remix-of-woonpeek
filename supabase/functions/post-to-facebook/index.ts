import { roomLabel } from "../_shared/roomLabel.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { propertyUrl } from "../_shared/propertyUrl.ts";
import { facebookPropertyUrl } from "../_shared/facebookPropertyUrl.ts";
import { dailyVideo } from "./dailyVideo.ts";
import { propertyHashtags } from "./dailyPlan.ts";
import { runDailyDigest, type PreparedDigest } from "./dailyDigest.ts";

// Facebook + Instagram autoposting is re-enabled for the Woonaanbod NL page.



async function requirePoster(
  req: Request,
  supabase: any,
  propertyId?: string
): Promise<{ allowed: true; userId?: string } | { allowed: false; response: Response }> {
  const deny = (status: number, error: string) => ({
    allowed: false as const,
    response: new Response(JSON.stringify({ error }), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }),
  });

  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const authHeader = req.headers.get("Authorization") ?? req.headers.get("authorization") ?? "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  const apikey = req.headers.get("apikey");
  if (serviceKey && (token === serviceKey || apikey === serviceKey)) {
    return { allowed: true };
  }

  const cronSecret = req.headers.get("x-cron-secret");
  if (cronSecret) {
    try {
      const { data: valid } = await supabase.rpc("verify_cron_secret", { _secret: cronSecret });
      if (valid === true) return { allowed: true };
    } catch (e) {
      console.error("verify_cron_secret error:", e);
    }
  }

  if (!token) return deny(401, "Unauthorized");

  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return deny(401, "Unauthorized");

  const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
  if (isAdmin) return { allowed: true, userId: user.id };

  if (propertyId) {
    const { data: prop } = await supabase.from("properties").select("user_id").eq("id", propertyId).single();
    if (prop?.user_id === user.id) return { allowed: true, userId: user.id };
  }

  return deny(403, "Forbidden");
}


const GRAPH_API = "https://graph.facebook.com/v21.0";
const SITE_URL = "https://www.woonaanbod-nl.nl";

// ─── Instagram Helpers ──────────────────────────────────────────────

async function getInstagramAccountId(
  pageId: string,
  accessToken: string
): Promise<string | null> {
  try {
    const res = await fetch(
      `${GRAPH_API}/${pageId}?fields=instagram_business_account&access_token=${accessToken}`
    );
    const data = await res.json();
    return data?.instagram_business_account?.id || null;
  } catch (err) {
    console.error("Failed to get Instagram account ID:", err);
    return null;
  }
}

async function postToInstagramCarousel(
  igAccountId: string,
  accessToken: string,
  caption: string,
  imageUrls: string[]
): Promise<{ success: boolean; postId?: string; error?: string }> {
  try {
    // Step 1: Create media containers for each image
    const containerIds: string[] = [];
    for (const url of imageUrls.slice(0, 10)) {
      const res = await fetch(`${GRAPH_API}/${igAccountId}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_url: url,
          is_carousel_item: true,
          access_token: accessToken,
        }),
      });
      const data = await res.json();
      if (data.id) {
        containerIds.push(data.id);
      } else {
        console.warn("IG container creation failed for", url, data.error?.message);
      }
      await new Promise((r) => setTimeout(r, 500));
    }

    if (containerIds.length === 0) {
      return { success: false, error: "No Instagram media containers created" };
    }

    if (containerIds.length === 1) {
      // Single image post instead of carousel
      const singleRes = await fetch(`${GRAPH_API}/${igAccountId}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_url: imageUrls[0],
          caption,
          access_token: accessToken,
        }),
      });
      const singleData = await singleRes.json();
      if (!singleData.id) {
        return { success: false, error: singleData.error?.message || "Single IG media creation failed" };
      }
      // Publish
      const pubRes = await fetch(`${GRAPH_API}/${igAccountId}/media_publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creation_id: singleData.id,
          access_token: accessToken,
        }),
      });
      const pubData = await pubRes.json();
      if (pubData.id) return { success: true, postId: pubData.id };
      return { success: false, error: pubData.error?.message || "IG publish failed" };
    }

    // Step 2: Create carousel container
    const carouselRes = await fetch(`${GRAPH_API}/${igAccountId}/media`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        caption,
        media_type: "CAROUSEL",
        children: containerIds.join(","),
        access_token: accessToken,
      }),
    });
    const carouselData = await carouselRes.json();
    if (!carouselData.id) {
      return { success: false, error: carouselData.error?.message || "Carousel creation failed" };
    }

    // Step 3: Publish carousel
    // Wait a moment for Instagram to process
    await new Promise((r) => setTimeout(r, 2000));
    const publishRes = await fetch(`${GRAPH_API}/${igAccountId}/media_publish`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        creation_id: carouselData.id,
        access_token: accessToken,
      }),
    });
    const publishData = await publishRes.json();
    if (publishData.id) {
      return { success: true, postId: publishData.id };
    }
    return { success: false, error: publishData.error?.message || "IG publish failed" };
  } catch (err) {
    console.error("Instagram API error:", err);
    return { success: false, error: String(err) };
  }
}

async function postPropertyToInstagram(
  property: Property,
  igAccountId: string,
  accessToken: string,
  supabaseClient: ReturnType<typeof createClient>
): Promise<{ success: boolean; postId?: string; error?: string }> {
  const caption = buildCaption(property);
  // Proxy images through Supabase Storage for Instagram compatibility
  const images = await getInstagramImages(property.images, property.id, supabaseClient, 5);

  if (images.length === 0) {
    return { success: false, error: "No images could be proxied for Instagram" };
  }

  console.log(`Instagram: using ${images.length} proxied images for ${property.title}`);
  return postToInstagramCarousel(igAccountId, accessToken, caption, images);
}

interface Property {
  source_url?: string | null;
  id: string;
  title: string;
  price: number;
  listing_type: string;
  city: string;
  street: string;
  house_number: string;
  surface_area: number | null;
  bedrooms: number | null;
  rooms?: number | null;
  source_site?: string | null;
  bathrooms: number | null;
  images: string[] | null;
  slug: string | null;
  property_type: string;
  description: string | null;
  energy_label: string | null;
  build_year: number | null;
}

type PostTarget = "page" | "group" | "both";

// Caption Builder (geen emoji's, gevarieerde opbouw)

const OPENINGS: Array<(city: string, kind: string) => string> = [
  (c, k) => `Nieuwe ${k} beschikbaar in ${c}`,
  (c) => `Nieuw woningaanbod in ${c}`,
  (c) => `Deze woning is zojuist toegevoegd in ${c}`,
  (c, k) => `Nieuwe ${k} gevonden in ${c}`,
  (c) => `Vandaag nieuw toegevoegd in ${c}`,
  (c, k) => `Net binnen: ${k} in ${c}`,
  (c) => `Op zoek naar een woning in ${c}? Deze is net toegevoegd`,
  (c, k) => `Een nieuwe ${k} in ${c} staat online`,
  (c) => `Vers aanbod in ${c}`,
  (c, k) => `Zojuist geplaatst: ${k} in ${c}`,
  (c) => `Nieuw op Woonaanbod NL: een woning in ${c}`,
];

const CLICK_CTAS = [
  "Bekijk alle foto's, voorwaarden en woningdetails:",
  "Bekijk de volledige woning en foto's:",
  "Meer informatie over deze woning:",
  "Bekijk of deze woning bij je past:",
  "Alle details van deze woning bekijken:",
  "Foto's en voorwaarden vind je hier:",
  "Lees alles over deze woning:",
  "Bekijk de woning op Woonaanbod NL:",
];

const FOLLOW_CTAS = [
  "Dagelijks komen er nieuwe woningen bij. Volg Woonaanbod NL om nieuw aanbod sneller te zien.",
  "Op zoek naar een woning? Volg Woonaanbod NL voor dagelijks nieuw aanbod.",
  "Mis nieuw woningaanbod niet. Volg onze pagina voor nieuwe woningen in heel Nederland.",
  "We plaatsen dagelijks nieuw woningaanbod. Volg Woonaanbod NL om op de hoogte te blijven.",
  "Wil je als eerste nieuwe woningen zien? Volg Woonaanbod NL.",
  "Elke dag nieuw aanbod uit heel Nederland. Volg onze pagina en blijf op de hoogte.",
  "Zoek je nog? Volg Woonaanbod NL, we delen dagelijks nieuwe woningen.",
  "Nieuwe woningen gaan vaak snel. Volg Woonaanbod NL om niets te missen.",
];

function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Kiest een variant; het dagnummer verschuift de keuze zodat dezelfde variant niet dagelijks terugkomt. */
function pick<T>(list: T[], seed: number, salt: number): T {
  const day = Math.floor(Date.now() / 86400000);
  const rnd = Math.floor(Math.random() * list.length);
  return list[(seed + salt + day * 3 + rnd) % list.length];
}

function kindLabel(p: Property): string {
  const t = (p.property_type || "").toLowerCase();
  const huur = p.listing_type === "huur";
  if (t === "appartement") return huur ? "huurappartement" : "koopappartement";
  if (t === "studio") return huur ? "huurstudio" : "studio te koop";
  if (t === "kamer") return "kamer te huur";
  return huur ? "huurwoning" : "koopwoning";
}

function stripSymbols(s: string): string {
  return s
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "")
    .replace(/[•►▶✓✔★☆→←↑↓|]/g, "")
    .replace(/[—–]/g, ",")
    .replace(/\s+/g, " ")
    .trim();
}

function buildCaption(property: Property, facebook = false): string {
  const city = property.city || "Nederland";
  const seed = hashStr(property.id);
  const listingUrl = facebook ? facebookPropertyUrl(property) : propertyUrl(property);
  const priceFormatted = property.price ? formatPrice(property.price, property.listing_type) : "";

  const lines: string[] = [];
  lines.push(pick(OPENINGS, seed, 0)(city, kindLabel(property)));
  lines.push("");
  lines.push(buildDescription(property, priceFormatted));
  lines.push("");
  lines.push(pick(CLICK_CTAS, seed, 7));
  lines.push(listingUrl);
  lines.push("");
  lines.push(pick(FOLLOW_CTAS, seed, 13));
  lines.push("");
  lines.push(buildHashtags(property));
  return lines.join("\n");
}

function buildDescription(property: Property, price: string): string {
  const street = stripSymbols(`${(property.street || "").split(",")[0]} ${property.house_number && property.house_number !== "-" ? property.house_number : ""}`);
  const type = (property.property_type || "woning").toLowerCase();
  const huur = property.listing_type === "huur";
  const sentences: string[] = [];

  const noun = type === "woning" || type === "huis" ? "Dit huis" : type === "appartement" ? "Dit appartement" : `Deze ${type}`;
  const where = street ? `aan de ${street} in ${property.city}` : `in ${property.city}`;
  if (price) {
    sentences.push(huur
      ? `${noun} ${where} is te huur voor ${price}.`
      : `${noun} ${where} staat te koop voor ${price}.`);
  } else {
    sentences.push(`${noun} ${where} is ${huur ? "te huur" : "te koop"}.`);
  }

  const specs: string[] = [];
  if (property.surface_area) specs.push(`${property.surface_area} m2 woonoppervlakte`);
  const rooms = roomLabel(property);
  if (rooms) specs.push(rooms);
  if (specs.length) sentences.push(`De woning heeft ${specs.join(" en ")}.`);
  if (property.energy_label) sentences.push(`Energielabel ${property.energy_label}.`);

  if (property.description) {
    const clean = stripSymbols(property.description.replace(/<[^>]*>/g, " "));
    const first = clean.match(/^[^.!?]{20,180}[.!?]/)?.[0];
    if (first && sentences.length < 4) sentences.push(first);
  }

  return sentences.slice(0, 4).join(" ");
}

function buildHashtags(property: Property): string {
  return propertyHashtags(property.city, property.listing_type);
}

function formatPrice(price: number, listingType: string): string {
  const formatted = new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
  }).format(price);
  return listingType === "huur" ? `${formatted} p/m` : formatted;
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// ─── Image Helpers ──────────────────────────────────────────────────

function getUniqueImages(images: string[] | null, max: number = 10): string[] {
  if (!images || images.length === 0) return [];
  // Filter empty, deduplicate, limit
  const seen = new Set<string>();
  const result: string[] = [];
  for (const img of images) {
    if (!img || img.trim() === "") continue;
    const normalized = img.trim();
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    result.push(normalized);
    if (result.length >= max) break;
  }
  return result;
}

/**
 * Instagram rejects Fastly CDN URLs (blocks crawlers or serves WebP).
 * Solution: download images and re-upload to Supabase Storage for clean public URLs.
 */
async function proxyImageToStorage(
  imageUrl: string,
  propertyId: string,
  index: number,
  supabaseClient: ReturnType<typeof createClient>
): Promise<string | null> {
  try {
    // Download image
    const res = await fetch(imageUrl, {
      headers: { "Accept": "image/jpeg, image/png, image/*" },
    });
    if (!res.ok) {
      console.warn(`Failed to download image ${index}: ${res.status}`);
      return null;
    }
    const arrayBuffer = await res.arrayBuffer();
    const uint8 = new Uint8Array(arrayBuffer);
    
    // Upload to Supabase Storage using client
    const path = `ig-proxy/${propertyId}/${index}.jpg`;
    const { error } = await supabaseClient.storage
      .from("property-images")
      .upload(path, uint8, {
        contentType: "image/jpeg",
        upsert: true,
      });
    
    if (error) {
      console.warn(`Failed to upload proxy image ${index}: ${error.message}`);
      return null;
    }
    
    // Return public URL
    const { data: urlData } = supabaseClient.storage
      .from("property-images")
      .getPublicUrl(path);
    
    return urlData.publicUrl;
  } catch (err) {
    console.warn(`Proxy image error ${index}:`, err);
    return null;
  }
}

async function getInstagramImages(
  images: string[] | null,
  propertyId: string,
  supabaseClient: ReturnType<typeof createClient>,
  max: number = 5
): Promise<string[]> {
  const originals = getUniqueImages(images, max);
  const proxied: string[] = [];
  
  for (let i = 0; i < originals.length; i++) {
    const url = await proxyImageToStorage(originals[i], propertyId, i, supabaseClient);
    if (url) proxied.push(url);
  }
  
  return proxied;
}

// ─── Facebook Multi-Photo Post (Carousel) ───────────────────────────

async function uploadUnpublishedPhoto(
  pageId: string,
  accessToken: string,
  imageUrl: string
): Promise<string | null> {
  try {
    const res = await fetch(`${GRAPH_API}/${pageId}/photos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: imageUrl,
        published: false,
        access_token: accessToken,
      }),
    });
    const data = await res.json();
    if (data.error) {
      console.error(`Failed to upload photo ${imageUrl}:`, data.error.message);
      return null;
    }
    return data.id;
  } catch (err) {
    console.error(`Error uploading photo ${imageUrl}:`, err);
    return null;
  }
}

async function postMultiPhoto(
  pageId: string,
  accessToken: string,
  message: string,
  imageUrls: string[]
): Promise<{ success: boolean; postId?: string; error?: string }> {
  // Upload all photos as unpublished
  console.log(`Uploading ${imageUrls.length} photos as unpublished...`);
  const photoIds: string[] = [];

  for (const url of imageUrls) {
    const photoId = await uploadUnpublishedPhoto(pageId, accessToken, url);
    if (photoId) photoIds.push(photoId);
    // Small delay to avoid rate limiting
    await new Promise((r) => setTimeout(r, 500));
  }

  if (photoIds.length === 0) {
    console.error("No photos uploaded successfully");
    return { success: false, error: "No photos could be uploaded" };
  }

  console.log(`Successfully uploaded ${photoIds.length} photos, creating multi-photo post...`);

  // Create feed post with attached photos
  const attachedMedia = photoIds.map((id) => ({ media_fbid: id }));
  const res = await fetch(`${GRAPH_API}/${pageId}/feed`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      attached_media: attachedMedia,
      access_token: accessToken,
    }),
  });
  const data = await res.json();
  console.log("Multi-photo post response:", JSON.stringify(data));

  if (data.error) {
    return { success: false, error: data.error.message };
  }
  return data.id ? { success: true, postId: data.id } : { success: false, error: "Facebook gaf geen bericht-ID terug" };
}

// ─── Post Property (with fallback chain) ────────────────────────────

async function postPropertyToFacebook(
  property: Property,
  pageId: string,
  accessToken: string
): Promise<{ success: boolean; postId?: string; error?: string }> {
  const message = buildCaption(property, true);
  const images = getUniqueImages(property.images, 10);

  try {
    // Strategy 1: Multi-photo post (3+ images)
    if (images.length >= 3) {
      console.log(`Posting ${property.title} with ${images.length} photos (multi-photo)`);
      const result = await postMultiPhoto(pageId, accessToken, message, images);
      if (result.success) return result;
      console.warn("Multi-photo failed, falling back to single photo");
    }

    // Strategy 2: Single photo post (1-2 images, or multi-photo fallback)
    if (images.length >= 1) {
      console.log(`Posting ${property.title} with single photo`);
      const res = await fetch(`${GRAPH_API}/${pageId}/photos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: images[0],
          message,
          access_token: accessToken,
        }),
      });
      const data = await res.json();
      if (!data.error) {
        return { success: true, postId: data.post_id || data.id };
      }
      console.warn("Single photo failed, falling back to text-only:", data.error.message);
    }

    // Strategy 3: Text-only post
    console.log(`Posting ${property.title} as text-only`);
    const res = await fetch(`${GRAPH_API}/${pageId}/feed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        link: facebookPropertyUrl(property),
        access_token: accessToken,
      }),
    });
    const data = await res.json();
    if (data.error) {
      return { success: false, error: data.error.message };
    }
    return { success: true, postId: data.id };
  } catch (err) {
    console.error("Facebook API error:", err);
    return { success: false, error: String(err) };
  }
}

async function postPropertyToFacebookGroup(
  property: Property,
  groupId: string,
  accessToken: string
): Promise<{ success: boolean; postId?: string; error?: string }> {
  const message = buildCaption(property, true);
  const images = getUniqueImages(property.images, 10);

  try {
    if (images.length > 0) {
      const photoRes = await fetch(`${GRAPH_API}/${groupId}/photos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: images[0],
          message,
          access_token: accessToken,
        }),
      });
      const photoData = await photoRes.json();
      if (!photoData.error) {
        return { success: true, postId: photoData.post_id || photoData.id };
      }
      console.warn("Group photo post failed, falling back to feed:", photoData.error.message);
    }

    const feedRes = await fetch(`${GRAPH_API}/${groupId}/feed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        link: facebookPropertyUrl(property),
        access_token: accessToken,
      }),
    });
    const feedData = await feedRes.json();

    if (feedData.error) {
      return { success: false, error: feedData.error.message };
    }

    return { success: true, postId: feedData.id };
  } catch (err) {
    console.error("Facebook Group API error:", err);
    return { success: false, error: String(err) };
  }
}

// ─── Main Handler ───────────────────────────────────────────────────

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }



  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !supabaseKey) {
    return new Response(JSON.stringify({ error: "Backend configuration missing" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
  const supabase = createClient(supabaseUrl, supabaseKey);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return new Response(
      JSON.stringify({ error: "Invalid JSON body" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  // Alleen een zuivere individuele plaatsing mag op eigenaarschap steunen.
  const ownerPropertyId = typeof body.property_id === "string" &&
    !body.daily_digest && !body.auto_post && !body.blog_post && !body.debug && !body.video && !body.video_check && !body.video_status
    ? body.property_id : undefined;
  const auth = await requirePoster(req, supabase, ownerPropertyId);
  if (!auth.allowed) return auth.response;


  let PAGE_ACCESS_TOKEN = Deno.env.get("FACEBOOK_PAGE_ACCESS_TOKEN");
  let PAGE_ID =
    Deno.env.get("FACEBOOK_PAGE_ID_OVERRIDE") || Deno.env.get("FACEBOOK_PAGE_ID") || "";

  if (!PAGE_ACCESS_TOKEN) {
    return new Response(
      JSON.stringify({ error: "Facebook Page Access Token not configured" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  // Alleen posten op de officiële Woonaanbod NL-pagina, nooit op een andere pagina.
  const ALLOWED_PAGE_ID = "1254508837756387";
  PAGE_ID = ALLOWED_PAGE_ID;
  let igAccountIdFromPages: string | null = null;
  let pageResolved = false;
  // Bewaar wat Facebook zelf meldt, zodat een verlopen token niet op een verkeerde pagina lijkt.
  let tokenProblem: { code?: number; subcode?: number; type?: string; message?: string } | null = null;
  const noteProblem = (err: any) => {
    if (err && !tokenProblem) tokenProblem = { code: err.code, subcode: err.error_subcode, type: err.type, message: err.message };
  };
  try {
    const accountsRes = await fetch(
      `${GRAPH_API}/me/accounts?fields=id,name,access_token,instagram_business_account&limit=100&access_token=${PAGE_ACCESS_TOKEN}`
    );
    const accountsData = await accountsRes.json();
    noteProblem(accountsData?.error);
    const pages: any[] = Array.isArray(accountsData?.data) ? accountsData.data : [];
    if (pages.length > 0) {
      const match = pages.find((p) => p.id === ALLOWED_PAGE_ID);
      if (match?.access_token) {
        PAGE_ACCESS_TOKEN = match.access_token;
        igAccountIdFromPages = match.instagram_business_account?.id || null;
        pageResolved = true;
      }
    } else {
      const meRes = await fetch(`${GRAPH_API}/me?access_token=${PAGE_ACCESS_TOKEN}`);
      const meData = await meRes.json();
      noteProblem(meData?.error);
      pageResolved = meData?.id === ALLOWED_PAGE_ID;
      if (!pageResolved) console.error(`Token belongs to page ${meData?.id}, not Woonaanbod NL`);
    }
  } catch (e) {
    console.error("Failed to resolve page from token:", e);
  }

  if (!pageResolved) {
    if (tokenProblem) console.error("Facebook weigert het token:", JSON.stringify(tokenProblem));
    return new Response(
      JSON.stringify(tokenProblem
        ? { error: "Facebook weigert het toegangstoken. Posten gestopt.", reason: "token_rejected", facebook_error: tokenProblem }
        : { error: "Facebook token hoort niet bij de Woonaanbod NL-pagina. Posten gestopt.", reason: "wrong_page" }),
      { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }


  try {
    const {
      property_id,
      auto_post,
      count = 5,
      debug,
      blog_post,
      title,
      excerpt,
      slug,
      group_id,
      target: rawTarget,
    } = body;

    const target: PostTarget = ["page", "group", "both"].includes(rawTarget)
      ? rawTarget
      : "page";

    const shouldPostGroup = body.instagram_only !== true && (target === "group" || target === "both");
    // De bestaande Instagram-automatisering blijft apart werken zonder Facebook-posts.
    const instagramOnly = body.instagram_only === true;
    const shouldPostPage = !instagramOnly && (target === "page" || target === "both");
    // Only the configured group may be targeted; caller-supplied group IDs are ignored.
    void group_id;
    const groupId = Deno.env.get("FACEBOOK_GROUP_ID");
    const groupAccessToken = Deno.env.get("FACEBOOK_GROUP_ACCESS_TOKEN") || PAGE_ACCESS_TOKEN;

    if (shouldPostGroup && !groupId) {
      return new Response(
        JSON.stringify({ error: "FACEBOOK_GROUP_ID ontbreekt. Voeg deze secret toe om automatisch naar groepen te posten." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── Debug Mode ─────────────────────────────────────────
    if (debug) {
      const debugRes = await fetch(
        `${GRAPH_API}/debug_token?input_token=${PAGE_ACCESS_TOKEN}&access_token=${PAGE_ACCESS_TOKEN}`
      );
      const debugData = await debugRes.json();
      const meRes = await fetch(`${GRAPH_API}/me?access_token=${PAGE_ACCESS_TOKEN}`);
      const meData = await meRes.json();
      const igRes = await fetch(`${GRAPH_API}/${PAGE_ID}?fields=instagram_business_account,connected_instagram_account&access_token=${PAGE_ACCESS_TOKEN}`);
      const igData = await igRes.json();

      return new Response(
        JSON.stringify({
          token_scopes: debugData?.data?.scopes ?? null,
          token_valid: debugData?.data?.is_valid ?? null,
          me: meData,
          instagram: igData,
          page_id_configured: PAGE_ID,
          group_id_configured: groupId || null,
          target,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── Blog Post ──────────────────────────────────────────
    if (blog_post && title && slug) {
      const blogUrl = `${SITE_URL}/blog/${slug}`;
      const hashtags = ["#woningmarkt", "#huren", "#Nederland", "#woonaanbod-nl", "#vastgoed", "#huurwoning"];

      let fbMessage = `📝 Nieuw op het blog!\n\n`;
      fbMessage += `${title}\n\n`;
      if (excerpt) fbMessage += `${excerpt}\n\n`;
      fbMessage += `👉 Lees het volledige artikel: ${blogUrl}\n\n`;
      fbMessage += hashtags.join(" ");

      const bannerUrl = `${SITE_URL}/facebook-cover.png`;
      const res = await fetch(`${GRAPH_API}/${PAGE_ID}/photos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: bannerUrl, message: fbMessage, access_token: PAGE_ACCESS_TOKEN }),
      });
      const fbData = await res.json();

      let result: { success: boolean; postId?: string; error?: string };
      if (fbData.error) {
        const feedRes = await fetch(`${GRAPH_API}/${PAGE_ID}/feed`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: fbMessage, link: blogUrl, access_token: PAGE_ACCESS_TOKEN }),
        });
        const feedData = await feedRes.json();
        result = feedData.error
          ? { success: false, error: feedData.error.message }
          : { success: true, postId: feedData.id };
      } else {
        result = { success: true, postId: fbData.post_id || fbData.id };
      }

      return new Response(JSON.stringify(result), {
        status: result.success ? 200 : 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Read Facebook's processing/publication state without creating another post.
    if (typeof body.video_status === "string" && /^\d+$/.test(body.video_status)) {
      const statusUrl = new URL(`${GRAPH_API}/${body.video_status}`);
      statusUrl.searchParams.set("fields", "id,status,published,permalink_url,description,created_time,from");
      const statusRes = await fetch(statusUrl, {
        headers: { Authorization: `Bearer ${PAGE_ACCESS_TOKEN}` },
      });
      const statusData = await statusRes.json();
      return new Response(JSON.stringify(statusData), {
        status: statusRes.ok ? 200 : 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (body.video_check === true) {
      return new Response(JSON.stringify(await dailyVideo(supabase, PAGE_ACCESS_TOKEN, p => buildCaption(p, true), body)), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Render an actual MP4 and retain processing state, never count an ID as publication.
    if (body.video === true) {
      return new Response(JSON.stringify(await dailyVideo(supabase, PAGE_ACCESS_TOKEN, p => buildCaption(p, true), body)), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Het nieuwe dagelijkse schema vervangt de oude willekeurige Facebook-batch.
    if (body.daily_digest === true || (auto_post && shouldPostPage && !shouldPostGroup)) {
      const publish = async (digest: PreparedDigest) => {
        if (digest.photos.length >= 2) {
          const result = await postMultiPhoto(PAGE_ID, PAGE_ACCESS_TOKEN!, digest.caption, digest.photos);
          // Niet opnieuw posten na een onzekere netwerkfout: de dagclaim blijft bewaard.
          if (result.success) return result;
        } else if (digest.photos.length === 1) {
          const response = await fetch(`${GRAPH_API}/${PAGE_ID}/photos`, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: digest.photos[0], message: digest.caption, access_token: PAGE_ACCESS_TOKEN }),
          });
          const data = await response.json();
          if (data.post_id || data.id) return { success: true, postId: data.post_id || data.id };
        }
        const response = await fetch(`${GRAPH_API}/${PAGE_ID}/feed`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: digest.caption, link: digest.url, access_token: PAGE_ACCESS_TOKEN }),
        });
        const data = await response.json();
        return data.id ? { success: true, postId: data.id }
          : { success: false, error: data.error?.message || "Facebook gaf geen bericht-ID terug" };
      };
      const result = await runDailyDigest(supabase, body, p => buildCaption(p, true), publish);
      return new Response(JSON.stringify(result), {
        status: result.success === false ? 502 : 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ─── Auto Post (daily batch) ────────────────────────────
    if (auto_post) {
      // Get the city filter for group posts (default: Eindhoven)
      const groupCity = body.group_city || Deno.env.get("FACEBOOK_GROUP_CITY") || "Eindhoven";

      // Fetch unposted properties - for group posts, filter by city
      let query = supabase
        .from("properties")
        .select("id, title, price, listing_type, city, street, house_number, surface_area, bedrooms, rooms, source_site, bathrooms, images, slug, address_slug, property_type, description, energy_label, build_year, source_url")
        .eq("status", "actief")
        .is("facebook_posted_at", null)
        .order("created_at", { ascending: false })
        .limit(50);

      // When posting to group (or both), only select properties from the target city
      if (shouldPostGroup) {
        query = query.ilike("city", groupCity);
        console.log(`Filtering properties for group by city: ${groupCity}`);
      }

      const { data: properties, error } = await query;

      if (error) throw error;
      if (!properties || properties.length === 0) {
        return new Response(
          JSON.stringify({ message: `No new properties to post${shouldPostGroup ? ` for ${groupCity}` : ""}` }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Prioritize properties with more images (better posts), then newest
      const sorted = properties
        .map((p) => ({
          ...p,
          imageCount: getUniqueImages(p.images).length,
        }))
        .sort((a, b) => {
          // First by image count (more images = better post), then by date
          if (b.imageCount !== a.imageCount) return b.imageCount - a.imageCount;
          return 0; // already sorted by created_at desc
        })
        .slice(0, count);

      // Resolve Instagram account ID once
      let igAccountId: string | null = igAccountIdFromPages;
      try {
        if (!igAccountId) igAccountId = await getInstagramAccountId(PAGE_ID, PAGE_ACCESS_TOKEN);
        if (igAccountId) {
          console.log("Instagram Business Account ID:", igAccountId);
        } else {
          console.log("No Instagram Business Account linked, skipping IG posts");
        }
      } catch (e) {
        console.warn("Could not resolve Instagram account:", e);
      }

      const results = [];

      for (const prop of sorted) {
        const channelResults: Array<{ channel: "page" | "group" | "instagram"; success: boolean; postId?: string; error?: string }> = [];

        if (shouldPostGroup && groupId) {
          const groupResult = await postPropertyToFacebookGroup(prop as Property, groupId, groupAccessToken);
          channelResults.push({ channel: "group", ...groupResult });
        }

        if (shouldPostPage) {
          const pageResult = await postPropertyToFacebook(prop as Property, PAGE_ID, PAGE_ACCESS_TOKEN);
          channelResults.push({ channel: "page", ...pageResult });
        }

        // Instagram post
        if (igAccountId) {
          const igResult = await postPropertyToInstagram(prop as Property, igAccountId, PAGE_ACCESS_TOKEN, supabase);
          channelResults.push({ channel: "instagram", ...igResult });
          if (igResult.success) {
            console.log(`Instagram post success for ${prop.title}: ${igResult.postId}`);
          } else {
            console.warn(`Instagram post failed for ${prop.title}: ${igResult.error}`);
          }
        }

        const firstSuccess = channelResults.find((r) => r.success);
        const success = Boolean(firstSuccess);
        const errorMessages = channelResults.filter((r) => !r.success && r.error).map((r) => `[${r.channel}] ${r.error}`);

        results.push({
          property_id: prop.id,
          title: prop.title,
          images_used: getUniqueImages(prop.images).length,
          success,
          postId: firstSuccess?.postId,
          error: success ? undefined : errorMessages.join(" | ") || "Posten mislukt",
          channels: channelResults,
        });

        if (success) {
          await supabase
            .from("properties")
            .update({ facebook_posted_at: new Date().toISOString() })
            .eq("id", prop.id);
        }

        // Delay between posts to avoid rate limiting
        await new Promise((r) => setTimeout(r, 3000));
      }

      const successCount = results.filter((r) => r.success).length;
      return new Response(
        JSON.stringify({
          summary: `${successCount}/${results.length} woningen succesvol gepost (${target}${igAccountId ? '+instagram' : ''})`,
          target,
          instagram_enabled: !!igAccountId,
          results,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── Manual Single Post ─────────────────────────────────
    if (property_id) {
      const { data: property, error } = await supabase
        .from("properties")
        .select("id, title, price, listing_type, city, street, house_number, surface_area, bedrooms, rooms, source_site, bathrooms, images, slug, address_slug, property_type, description, energy_label, build_year, facebook_posted_at, source_url")
        .eq("id", property_id)
        .single();

      if (error || !property) {
        return new Response(
          JSON.stringify({ error: "Property not found" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (property.facebook_posted_at) {
        return new Response(
          JSON.stringify({ error: "Deze woning is al op Facebook geplaatst", already_posted: true }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const channelResults: Array<{ channel: "page" | "group" | "instagram"; success: boolean; postId?: string; error?: string }> = [];

      if (shouldPostGroup && groupId) {
        const groupResult = await postPropertyToFacebookGroup(property as Property, groupId, groupAccessToken);
        channelResults.push({ channel: "group", ...groupResult });
      }

      if (shouldPostPage) {
        const pageResult = await postPropertyToFacebook(property as Property, PAGE_ID, PAGE_ACCESS_TOKEN);
        channelResults.push({ channel: "page", ...pageResult });
      }

      // Instagram for manual posts too
      const igId = igAccountIdFromPages || await getInstagramAccountId(PAGE_ID, PAGE_ACCESS_TOKEN);
      if (igId) {
        const igResult = await postPropertyToInstagram(property as Property, igId, PAGE_ACCESS_TOKEN, supabase);
        channelResults.push({ channel: "instagram", ...igResult });
      }

      const firstSuccess = channelResults.find((r) => r.success);
      const success = Boolean(firstSuccess);
      const errorMessages = channelResults.filter((r) => !r.success && r.error).map((r) => `[${r.channel}] ${r.error}`);

      if (success) {
        await supabase
          .from("properties")
          .update({ facebook_posted_at: new Date().toISOString() })
          .eq("id", property_id);
      }

      return new Response(
        JSON.stringify({
          success,
          postId: firstSuccess?.postId,
          error: success ? undefined : errorMessages.join(" | ") || "Posten mislukt",
          channels: channelResults,
        }),
        {
          status: success ? 200 : 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(
      JSON.stringify({ error: "Provide property_id, auto_post=true, or blog_post=true. Optional: target=page|group|both" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Error:", err);
    return new Response(
      JSON.stringify({ error: String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
