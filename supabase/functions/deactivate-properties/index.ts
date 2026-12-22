import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { requireAdmin } from "../_shared/auth.ts";
import { normalizeAffiliateUrl } from "../_shared/affiliateUrl.ts";
import { feedListingUrls, listingsMissingFromFeed } from "../_shared/agencyFeedPresence.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const DAISYCON_TOKEN_URL = "https://login.daisycon.com/oauth/access-token";
const DAISYCON_CLI_REDIRECT = "https://login.daisycon.com/oauth/cli";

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

async function getValidAccessToken(supabase: any): Promise<string | null> {
  const { data: tokenRow, error } = await supabase
    .from("daisycon_tokens")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (error || !tokenRow) return null;

  const expiresAt = new Date(tokenRow.expires_at).getTime();
  if (Date.now() < expiresAt - 2 * 60 * 1000) {
    return tokenRow.access_token;
  }

  // Refresh token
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
    await tokenResponse.text();
    return null;
  }

  const newTokens = await tokenResponse.json();
  await supabase
    .from("daisycon_tokens")
    .update({
      access_token: newTokens.access_token,
      refresh_token: newTokens.refresh_token || tokenRow.refresh_token,
      expires_at: new Date(Date.now() + (newTokens.expires_in || 1800) * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", tokenRow.id);

  return newTokens.access_token;
}

function extractProducts(feedData: any): any[] {
  let rawProducts: any[] = [];
  if (Array.isArray(feedData)) {
    rawProducts = feedData;
  } else if (feedData.datafeed?.programs) {
    for (const prog of feedData.datafeed.programs) {
      if (prog.products && Array.isArray(prog.products)) rawProducts.push(...prog.products);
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
  // Flatten nested product_info
  return rawProducts.map((raw: any) => {
    if (raw.product_info && typeof raw.product_info === "object") {
      const merged = { ...raw.product_info };
      if (raw.update_info) merged.daisycon_unique_id = raw.update_info.daisycon_unique_id;
      return merged;
    }
    return raw;
  });
}

function buildAffiliateLink(product: any, feedMediaId: number, feedProgramId: number): string | null {
  const existing = product.link || product.link_url || product.deeplink ||
    product.url || product.affiliate_url || product.click_url ||
    product.tracking_url || product.link_to_product || product.product_url;
  if (existing && typeof existing === "string") return normalizeAffiliateUrl(existing);
  const uniqueId = product.daisycon_unique_id || product.sku;
  if (uniqueId) return normalizeAffiliateUrl(`https://ds1.nl/c/?wi=${feedMediaId}&si=${feedProgramId}&li=${uniqueId}&ws=`);
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const gate = await requireAdmin(req, corsHeaders);
  if (gate.response) return gate.response;

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    let totalDeactivated = 0;
    const details: { source: string; deactivated: number; error?: string }[] = [];

    // ─── 1. Daisycon deactivation ───
    try {
      const accessToken = await getValidAccessToken(supabase);
      if (!accessToken) {
        details.push({ source: "Daisycon", deactivated: 0, error: "Geen geldige token" });
      } else {
        const { data: feeds } = await supabase
          .from("daisycon_feeds")
          .select("*")
          .eq("is_active", true);

        if (feeds && feeds.length > 0) {
          const activeSourceUrls = new Set<string>();
          const feedNames: string[] = [];
          const feedsWithProducts = new Set<string>();
          // Feeds that responded successfully but genuinely contain no products
          const confirmedEmptyFeeds = new Set<string>();

          for (const feed of feeds) {
            feedNames.push(feed.name);
            try {
              let responseText = "";
              if (feed.feed_url) {
                const urlObj = new URL(feed.feed_url);
                urlObj.searchParams.set("type", "json");
                const resp = await fetch(urlObj.toString(), { headers: { Accept: "application/json" } });
                if (resp.ok) {
                  responseText = await resp.text();
                } else {
                  await resp.text();
                  continue;
                }
              } else {
                const standardIds = [1, 20, 2, 3, 4, 5, 10, 15];
                for (const stdId of standardIds) {
                  const tryUrl = `https://daisycon.io/datafeed/?program_id=${feed.program_id}&media_id=${feed.media_id}&standard_id=${stdId}&language_code=nl&locale_id=1&type=json&rawdata=false&encoding=utf8`;
                  const resp = await fetch(tryUrl, { headers: { Accept: "application/json" } });
                  if (resp.status === 200) {
                    const text = await resp.text();
                    if (text.length > 10 && (text.startsWith('[') || text.startsWith('{'))) {
                      responseText = text;
                      break;
                    }
                  } else {
                    await resp.text();
                  }
                }
              }

              if (!responseText) continue;

              let feedData: any;
              try { feedData = JSON.parse(responseText); } catch { continue; }

              const products = extractProducts(feedData);
              console.log(`Deactivation check: Feed ${feed.name} has ${products.length} products`);

              if (products.length > 0) {
                feedsWithProducts.add(feed.name);
              } else {
                confirmedEmptyFeeds.add(feed.name);
              }

              for (const product of products) {
                const url = buildAffiliateLink(product, feed.media_id, feed.program_id);
                if (url) activeSourceUrls.add(url);
              }
            } catch (e) {
              console.error(`Error fetching feed ${feed.name} for deactivation:`, e);
            }
          }

          // Deactivate properties not in any feed
          console.log(`Daisycon: ${activeSourceUrls.size} active URLs across ${feedNames.length} feeds`);
          
          // SAFETY: Skip deactivation for feeds that returned 0 products
          // This prevents mass deactivation when a feed API is temporarily down
          const feedsWithoutProducts = feedNames.filter(n => !feedsWithProducts.has(n));
          // Only feeds that responded successfully with an empty product list are
          // eligible for stale cleanup. Failed/unreachable feeds are never used.
          const staleEligibleFeeds = feedsWithoutProducts.filter(n => confirmedEmptyFeeds.has(n));
          let staleDeactivated = 0;
          if (feedsWithoutProducts.length > 0) {
            console.log(`Daisycon: Skipping feed-diff deactivation for feeds with 0 products: ${feedsWithoutProducts.join(', ')}`);
          }
          if (staleEligibleFeeds.length > 0) {
            // Do not keep listings "actief" forever when a feed stays empty:
            // anything the importer has not seen for 14+ days is considered gone.
            const staleCutoff = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
            let guard = 0;
            while (guard++ < 100) {
              const { data: staleProps, error: staleErr } = await supabase
                .from("properties")
                .select("id")
                .in("source_site", staleEligibleFeeds)
                .eq("status", "actief")
                .lt("last_checked_at", staleCutoff)
                .limit(500);

              if (staleErr) {
                console.error("Stale query failed:", staleErr.message);
                break;
              }
              if (!staleProps || staleProps.length === 0) break;

              const ids = staleProps.map((p: any) => p.id);
              let updateFailed = false;
              for (let i = 0; i < ids.length; i += 100) {
                const batch = ids.slice(i, i + 100);
                const { error: updErr } = await supabase
                  .from("properties")
                  .update({ status: "inactief", updated_at: new Date().toISOString() })
                  .in("id", batch);
                if (updErr) {
                  console.error("Stale deactivation update failed:", updErr.message);
                  updateFailed = true;
                  break;
                }
                staleDeactivated += batch.length;
              }
              if (updateFailed) break;
              if (staleProps.length < 500) break;
            }
            console.log(`Daisycon: ${staleDeactivated} stale properties deactivated`);
            totalDeactivated += staleDeactivated;
            details.push({ source: "Daisycon (verouderd)", deactivated: staleDeactivated });
          }
          // Only deactivate from feeds that actually returned products
          const feedsToDeactivate = feedNames.filter(n => feedsWithProducts.has(n));
          
          let daisyconDeactivated = 0;
          const pageSize = 1000;
          let from = 0;

          while (feedsToDeactivate.length > 0) {
            const { data: existingProps, error: fetchErr } = await supabase
              .from("properties")
              .select("id, source_url")
              .in("source_site", feedsToDeactivate)
              .eq("status", "actief")
              .range(from, from + pageSize - 1);

            if (fetchErr || !existingProps || existingProps.length === 0) break;

            // Batch deactivation: collect IDs to deactivate
            const idsToDeactivate: string[] = [];
            for (const prop of existingProps) {
              if (prop.source_url && !activeSourceUrls.has(prop.source_url)) {
                idsToDeactivate.push(prop.id);
              }
            }

            // Deactivate in batches of 100
            for (let i = 0; i < idsToDeactivate.length; i += 100) {
              const batch = idsToDeactivate.slice(i, i + 100);
              await supabase
                .from("properties")
                .update({ status: "inactief", updated_at: new Date().toISOString() })
                .in("id", batch);
              daisyconDeactivated += batch.length;
            }

            if (existingProps.length < pageSize) break;
            from += pageSize;
          }

          totalDeactivated += daisyconDeactivated;
          details.push({ source: "Daisycon", deactivated: daisyconDeactivated });
          console.log(`Daisycon: ${daisyconDeactivated} properties deactivated`);
        } else {
          details.push({ source: "Daisycon", deactivated: 0, error: "Geen actieve feeds" });
        }
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      console.error("Daisycon deactivation error:", msg);
      details.push({ source: "Daisycon", deactivated: 0, error: msg });
    }

    // ─── 2. Agency XML feeds: switch off listings the agency no longer offers ───
    try {
      const { data: agencies, error: agenciesErr } = await supabase
        .from("agencies").select("id, name, feed_url").not("feed_url", "is", null);
      if (agenciesErr) throw agenciesErr;
      for (const agency of agencies ?? []) {
        if (!agency.feed_url) continue;
        try {
          const resp = await fetch(agency.feed_url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; WoonaanbodBot/1.0)" } });
          if (!resp.ok) {
            await resp.text();
            details.push({ source: agency.name, deactivated: 0, error: `HTTP ${resp.status}` });
            continue;
          }
          const feedUrls = feedListingUrls(await resp.text());
          if (feedUrls.size === 0) {
            details.push({ source: agency.name, deactivated: 0, error: "Geen woningen in feed" });
            continue;
          }
          const seenAt = new Date().toISOString();
          let agencyDeactivated = 0;
          let lastId = "00000000-0000-0000-0000-000000000000";
          while (true) {
            const { data: rows, error: rowsErr } = await supabase
              .from("properties").select("id, source_url")
              .eq("agency_id", agency.id).eq("status", "actief")
              .gt("id", lastId).order("id", { ascending: true }).limit(1000);
            if (rowsErr) throw rowsErr;
            if (!rows || rows.length === 0) break;
            lastId = rows[rows.length - 1].id;
            const missing = new Set(listingsMissingFromFeed(rows, feedUrls));
            const present = rows.filter((row: any) => !missing.has(row.id)).map((row: any) => row.id);
            for (let i = 0; i < present.length; i += 100) {
              const { error } = await supabase.from("properties")
                .update({ last_checked_at: seenAt }).in("id", present.slice(i, i + 100));
              if (error) throw error;
            }
            const gone = [...missing];
            for (let i = 0; i < gone.length; i += 100) {
              const batch = gone.slice(i, i + 100);
              const { error } = await supabase.from("properties")
                .update({ status: "inactief", updated_at: seenAt }).in("id", batch);
              if (error) throw error;
              agencyDeactivated += batch.length;
            }
            if (rows.length < 1000) break;
          }
          totalDeactivated += agencyDeactivated;
          details.push({ source: agency.name, deactivated: agencyDeactivated });
          console.log(`Agency ${agency.name}: ${agencyDeactivated} deactivated, feed has ${feedUrls.size} listings`);
        } catch (e) {
          const msg = e instanceof Error ? e.message : "Unknown error";
          console.error(`Agency feed check failed for ${agency.name}:`, msg);
          details.push({ source: agency.name, deactivated: 0, error: msg });
        }
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      console.error("Agency deactivation error:", msg);
      details.push({ source: "Makelaarsfeeds", deactivated: 0, error: msg });
    }

    // ─── 3. Fix stuck import jobs ───
    const { data: stuckJobs } = await supabase
      .from("import_jobs")
      .select("id")
      .eq("status", "running")
      .lt("started_at", new Date(Date.now() - 30 * 60 * 1000).toISOString());

    if (stuckJobs && stuckJobs.length > 0) {
      const stuckIds = stuckJobs.map((j: any) => j.id);
      await supabase
        .from("import_jobs")
        .update({
          status: "completed",
          message: "Automatisch afgerond (timeout)",
          completed_at: new Date().toISOString(),
        })
        .in("id", stuckIds);
      console.log(`Fixed ${stuckIds.length} stuck import jobs`);
    }

    console.log(`Deactivation complete: ${totalDeactivated} total deactivated`);

    return new Response(
      JSON.stringify({
        success: true,
        total_deactivated: totalDeactivated,
        details,
        stuck_jobs_fixed: stuckJobs?.length || 0,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Deactivation error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
