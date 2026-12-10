import { z } from "zod";
import type { ParsedSearch } from "./naturalSearch";

export const searchTextSchema = z.string().trim().min(2).max(240);
export const aiSearchSchema = z.object({
  city: z.string().max(100).nullable(),
  propertyType: z.enum(["appartement", "huis", "studio", "kamer"]).nullable(),
  listingType: z.enum(["huur", "koop"]).nullable(),
  minPrice: z.number().min(0).max(10000000).nullable(),
  maxPrice: z.number().min(0).max(10000000).nullable(),
  minBedrooms: z.number().int().min(1).max(30).nullable(),
  unsupported: z.array(z.string().max(60)).max(6),
}).strict();
export type AiSearchResult = { parsed?: ParsedSearch; unsupported: string[]; unavailable?: boolean };

export function decodeAiSearch(value: unknown): AiSearchResult {
  const result = aiSearchSchema.safeParse(value);
  if (!result.success) return { unsupported: [], unavailable: true };
  const { unsupported, ...fields } = result.data;
  const parsed: ParsedSearch = { structured: true };
  if (fields.city) parsed.city = fields.city;
  if (fields.propertyType) parsed.propertyType = fields.propertyType;
  if (fields.listingType) parsed.listingType = fields.listingType;
  if (fields.minPrice !== null) parsed.minPrice = fields.minPrice;
  if (fields.maxPrice !== null) parsed.maxPrice = fields.maxPrice;
  if (fields.minBedrooms !== null) parsed.minBedrooms = fields.minBedrooms;
  if (parsed.minPrice !== undefined && parsed.maxPrice !== undefined && parsed.minPrice > parsed.maxPrice) return { unsupported: [], unavailable: true };
  return { parsed, unsupported };
}
