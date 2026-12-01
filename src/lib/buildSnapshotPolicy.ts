/** Preview builds must not depend on live data; production still requires it. */
export function shouldGeneratePublicSnapshots(mode: string): boolean {
  return mode !== "development";
}