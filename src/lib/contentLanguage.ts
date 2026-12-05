import { getLocaleFromPath } from "./locale";

/** Editorial language is explicit; translated-route indexing policy stays separate. */
export function internationalContentLanguage(pathname: string) {
  const path = pathname.replace(/\/$/, "");
  if (path === "/wohnen-niederlande") return "de";
  if (path === "/expat-housing" || path.startsWith("/expat-housing/") || path.startsWith("/expat-guide/")) return "en";
  return getLocaleFromPath(pathname);
}