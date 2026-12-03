/** Vaste volgorde van de populaire steden op de homepage. */
export const HOME_POPULAR_CITIES = ["Amsterdam", "Eindhoven", "Almere", "Den Bosch"];

/**
 * Databasewaarden per tegel. Bewezen gemeentealiassen tellen mee bij hun
 * weergavenaam; plaatsen die alleen een woord delen (Oudenbosch, Bosch en Duin)
 * blijven apart.
 */
export const HOME_POPULAR_CITY_QUERIES: { name: string; cities: string[] }[] = [
  { name: "Amsterdam", cities: ["Amsterdam"] },
  { name: "Eindhoven", cities: ["Eindhoven"] },
  { name: "Almere", cities: ["Almere"] },
  { name: "Den Bosch", cities: ["Den Bosch", "'s-Hertogenbosch"] },
];

export type HomeCityTile = { name: string; count?: number };

/**
 * Zet tellingen om in tegels in de vaste volgorde. Een stad zonder woningen
 * krijgt geen `count`, zodat de tegel geen "0 woningen" laat zien.
 */
export function homePopularCityTiles(counts: { name: string; count: number }[]): HomeCityTile[] {
  return HOME_POPULAR_CITIES.map((name) => {
    const count = counts.find((c) => c.name === name)?.count ?? 0;
    return count > 0 ? { name, count } : { name };
  });
}
