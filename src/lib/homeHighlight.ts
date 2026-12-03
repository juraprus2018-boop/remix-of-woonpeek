/** Choose a photographed active listing, avoiding the previous visit when possible. */
export function chooseHomeHighlight<T extends { id: string; status: string | null; images: string[] | null }>(
  properties: readonly T[],
  previousId: string | null,
  random = Math.random,
): T | undefined {
  const eligible = properties.filter((property) => property.status === "actief" && property.images?.[0]);
  const alternatives = eligible.filter((property) => property.id !== previousId);
  const pool = alternatives.length ? alternatives : eligible;
  return pool[Math.floor(random() * pool.length)];
}