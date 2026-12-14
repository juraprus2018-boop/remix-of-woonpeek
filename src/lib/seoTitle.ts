/** Bing and Google cut titles beyond ~70 characters: drop the brand suffix first, then shorten at a word boundary. */
export const SEO_TITLE_MAX = 70;
const SUFFIX = " | Woonaanbod NL";

export function fitSeoTitle(main: string, max = SEO_TITLE_MAX): string {
  if (main.length + SUFFIX.length <= max) return main + SUFFIX;
  if (main.length <= max) return main;
  const cut = main.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > 30 ? cut.slice(0, space) : cut).replace(/[\s,:(–-]+$/, "")}…`;
}
