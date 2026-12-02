import type { Database } from "@/integrations/supabase/types";
type PropertyType = Database["public"]["Enums"]["property_type"];

const types = new Set(["appartement", "huis", "studio", "kamer"]);
const features: Record<string, { text: string; label: string }> = {
  "met-tuin": { text: "tuin", label: "met tuin" },
  "met-balkon": { text: "balkon", label: "met balkon" },
  gemeubileerd: { text: "gemeubileerd", label: "gemeubileerd" },
  "huisdieren-toegestaan": { text: "huisdier", label: "waar huisdieren zijn toegestaan" },
  expat: { text: "expat", label: "voor expats" },
};

/** One parser for loader and page, so their cache entry and filters cannot disagree. */
export function parseLandingFilter(filter?: string) {
  const base = { maxPrice: undefined as number | undefined, minBedrooms: undefined as number | undefined,
    textMatch: undefined as string | undefined, label: "", featureKey: undefined as string | undefined,
    typeFromFilter: undefined as PropertyType | undefined, valid: !filter };
  if (!filter) return base;
  const price = filter.match(/^onder-(\d+)$/);
  if (price && Number(price[1]) > 0) return { ...base, valid: true, maxPrice: Number(price[1]), label: `onder ${new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(Number(price[1]))}` };
  if (types.has(filter)) return { ...base, valid: true, typeFromFilter: filter as PropertyType };
  const bedrooms = filter.match(/^(\d+)-(?:slaap)?kamers$/);
  if (bedrooms && Number(bedrooms[1]) > 0) return { ...base, valid: true, minBedrooms: Number(bedrooms[1]), label: `met ${Number(bedrooms[1])} kamers` };
  const feature = features[filter];
  if (feature) return { ...base, valid: true, textMatch: feature.text, label: feature.label, featureKey: filter };
  return base;
}