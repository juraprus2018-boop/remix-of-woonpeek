// Copy of src/lib/cityName.ts (normalizeCityName): keep both in step.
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
