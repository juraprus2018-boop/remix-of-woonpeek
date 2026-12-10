import { municipalCityNames } from "./cityQuery";

export const SEARCH_ALTERNATIVE_RADIUS_KM = 30;

export type SearchLocation = { latitude: number; longitude: number };

export function distanceKm(a: SearchLocation, b: SearchLocation) {
  const radians = Math.PI / 180;
  const deltaLat = (b.latitude - a.latitude) * radians;
  const deltaLng = (b.longitude - a.longitude) * radians;
  const value = Math.sin(deltaLat / 2) ** 2 + Math.cos(a.latitude * radians) * Math.cos(b.latitude * radians) * Math.sin(deltaLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(Math.max(0, 1 - value)));
}

export function nearbySearchSelection<T extends { city: string | null; latitude: number | null; longitude: number | null }>(
  rows: T[], origin: SearchLocation, city: string, limit = 9,
) {
  const aliases = (municipalCityNames(city) ?? [city]).map(name => name.toLowerCase());
  return rows.flatMap(row => {
    if (row.latitude === null || row.longitude === null || aliases.includes((row.city ?? "").toLowerCase())) return [];
    const distance = distanceKm(origin, { latitude: row.latitude, longitude: row.longitude });
    return distance <= SEARCH_ALTERNATIVE_RADIUS_KM ? [{ row, distance }] : [];
  }).sort((a, b) => a.distance - b.distance).slice(0, limit).map(item => item.row);
}