import { pageSlug } from "./citySlug";

/** Only proven municipal aliases are merged, never places that merely share a word. */
export function municipalCityNames(city: string): string[] | null {
  switch (pageSlug(city)) {
    case "den-haag": return ["Den Haag", "'s-Gravenhage", "s-gravenhage", "The Hague"];
    case "den-bosch": return ["Den Bosch", "'s-Hertogenbosch", "s-hertogenbosch"];
    default: return null;
  }
}