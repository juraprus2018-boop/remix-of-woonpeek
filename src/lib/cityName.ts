import { pageSlug } from "./citySlug";

const PARTICLES = new Set(["aan", "den", "de", "op", "en", "het", "bij", "ter", "van", "in", "ten", "der", "ad"]);
const ENTITIES: Record<string, string> = { "&#039;": "'", "&#39;": "'", "&apos;": "'", "&quot;": '"', "&amp;": "&" };
const capitalize = (part: string) => part.charAt(0).toUpperCase() + part.slice(1);

/** One spelling per place: feed names in capitals or with HTML codes must not split a city's listings. */
export function normalizeCityName(raw: string): string {
  let name = (raw ?? "").replace(/&(?:#0?39|apos|quot|amp);/gi, (code) => ENTITIES[code.toLowerCase()] ?? code)
    .replace(/[’‘`´]/g, "'").replace(/\s+/g, " ").trim();
  if (!name) return "";
  if (name === name.toUpperCase() && /[A-Z]{3}/.test(name)) {
    name = name.toLowerCase().split(" ").map((word) => word.split("-").map(capitalize).join("-")).join(" ");
  }
  name = name.split(" ").map((word, index) => index > 0 && PARTICLES.has(word.toLowerCase()) ? word.toLowerCase() : word).join(" ");
  return name.replace(/^'([sStT])[\s-]([a-z])/, (_, letter: string, next: string) => `'${letter.toLowerCase()}-${next.toUpperCase()}`)
    .replace(/^'([ST])(?=[\s-])/, (_, letter: string) => `'${letter.toLowerCase()}`)
    .replace(/(^|[\s-])[Ii]j(?=[a-z])/g, "$1IJ");
}

const MUNICIPAL_NAMES: Record<string, string> = { "den-haag": "Den Haag", "den-bosch": "Den Bosch" };

/** Overviews list every municipality once, with its aliases and spelling variants added together. */
export function mergeCityCounts(rows: { city: string; count: number }[]): { city: string; count: number }[] {
  const merged = new Map<string, { city: string; count: number }>();
  for (const row of rows) {
    const city = normalizeCityName(row.city);
    const key = pageSlug(city);
    if (!key) continue;
    const entry = merged.get(key);
    if (entry) entry.count += Number(row.count) || 0;
    else merged.set(key, { city: MUNICIPAL_NAMES[key] ?? city, count: Number(row.count) || 0 });
  }
  return [...merged.values()].sort((a, b) => b.count - a.count);
}
