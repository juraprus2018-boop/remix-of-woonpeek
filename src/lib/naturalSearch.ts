import { matchCity } from "./fuzzyCity";
import { writeSearchBudget } from "./searchBudget";

export interface ParsedSearch {
  city?: string;
  propertyType?: "appartement" | "huis" | "studio" | "kamer";
  listingType?: "huur" | "koop";
  minPrice?: number;
  maxPrice?: number;
  minBedrooms?: number;
  structured: boolean;
  remaining?: string;
}
const TYPES: [RegExp, NonNullable<ParsedSearch["propertyType"]>][] = [
  [/\b(appart(?:e)?ment(?:en)?|apartment(?:s)?|flat|bovenwoning|benedenwoning)\b/, "appartement"],
  [/\b(studio'?s?)\b/, "studio"],
  [/\b(studentenkamer|kamer|room)\b/, "kamer"],
  [/\b(huis|huizen|woonhuis|house|home|eengezinswoning|rijtjeshuis|tussenwoning|hoekwoning)\b/, "huis"],
];
const NUM = "(\\d[\\d.]*(?:,\\d{1,2})?)";
const toNum = (value: string) => Number(value.replace(/\./g, "").replace(",", "."));
const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const noise = /\b(ik|wij|we|wil|willen|zoek|zoeken|graag|een|woning(?:en)?|in|rond|bij|omgeving|met|en|voor|van|tot|per|maand|p\/m|euro|eur|i|want|looking|for|an|a|with|monthly|month|please)\b/g;

/** Local extraction first: explicit constraints never depend on an AI response. */
export function parseNaturalSearch(input: string, cities: string[]): ParsedSearch {
  let text = input.toLowerCase().replace(/€/g, " ").replace(/\s+/g, " ").trim();
  const out: ParsedSearch = { structured: false };
  const take = (pattern: RegExp) => {
    const found = text.match(pattern);
    if (found) text = text.replace(found[0], " ");
    return found;
  };
  if (take(/\b(te koop|kopen|koopwoning|koophuis|for sale|buy)\b/)) out.listingType = "koop";
  else if (take(/\b(te huur|huren|huurwoning(?:en)?|for rent|rent)\b/)) out.listingType = "huur";
  const rooms = take(new RegExp(`(?:minstens |minimaal |vanaf |at least )?${NUM}\\+?\\s*(?:slaapkamers?|kamers?|bedrooms?|rooms?)\\b`));
  if (rooms?.[1]) out.minBedrooms = toNum(rooms[1]);
  const between = take(new RegExp(`(?:tussen|between)\\s+${NUM}\\s+(?:en|and)\\s+${NUM}`));
  if (between?.[1] && between[2]) { out.minPrice = toNum(between[1]); out.maxPrice = toNum(between[2]); }
  const maximum = take(new RegExp(`(?:onder|tot(?: en met)?|max(?:imaal)?|minder dan|under|below|up to|<)\\s*${NUM}`));
  if (maximum?.[1]) out.maxPrice = toNum(maximum[1]);
  const minimum = take(new RegExp(`(?:boven|vanaf|min(?:imaal)?|meer dan|at least|from|>)\\s*${NUM}`));
  if (minimum?.[1]) out.minPrice = toNum(minimum[1]);
  for (const [pattern, type] of TYPES) if (take(pattern)) { out.propertyType = type; break; }
  // Match whole city names first, including multiword municipalities, never a substring.
  for (const city of [...cities].sort((a, b) => b.length - a.length)) {
    const pattern = new RegExp(`(?:^|\\s)(${escape(city.toLowerCase())})(?=\\s|$|[,.!?])`);
    const found = text.match(pattern);
    if (found?.[1]) { out.city = city; text = text.replace(found[1], " "); break; }
  }
  text = text.replace(noise, " ").replace(/[,.!?]/g, " ").replace(/\s+/g, " ").trim();
  if (!out.city && text) {
    const city = matchCity(text, cities);
    if (city) { out.city = city; text = ""; }
  }
  out.remaining = text;
  out.structured = !!(out.propertyType || out.listingType || out.minPrice !== undefined || out.maxPrice !== undefined || out.minBedrooms);
  return out;
}

export function naturalSearchParams(parsed: ParsedSearch) {
  const params = new URLSearchParams();
  if (parsed.city) params.set("locatie", parsed.city);
  if (parsed.propertyType) params.set("type", parsed.propertyType);
  params.set("aanbod", parsed.listingType ?? "huur");
  if (parsed.minBedrooms) params.set("min_kamers", String(parsed.minBedrooms));
  writeSearchBudget(params, parsed);
  return params;
}

/** AI may fill missing fields but must never broaden explicit local constraints. */
export function mergeNaturalSearch(local: ParsedSearch, inferred: ParsedSearch, cities: string[]): ParsedSearch {
  const city = local.city || (inferred.city && matchCity(inferred.city, cities)) || undefined;
  return {
    ...inferred, ...local, city,
    propertyType: local.propertyType ?? inferred.propertyType,
    listingType: local.listingType ?? inferred.listingType,
    minPrice: local.minPrice ?? inferred.minPrice,
    maxPrice: local.maxPrice ?? inferred.maxPrice,
    minBedrooms: local.minBedrooms ?? inferred.minBedrooms,
    structured: local.structured || inferred.structured,
  };
}
