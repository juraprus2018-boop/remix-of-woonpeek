import { canonicalUrl } from "./seoUrl";
import { getLocaleFromPath, stripLocale } from "./locale";

/** Translated experiences stay available but only Dutch URLs are promoted to crawlers. */
export function seoLanguagePolicy(pathname: string, canonical = pathname, noindex = false) {
  const locale = getLocaleFromPath(pathname);
  const normalized = canonicalUrl(canonical);
  const path = new URL(normalized, "https://www.woonaanbod-nl.nl").pathname;
  const dutchUrl = canonicalUrl(stripLocale(path));
  return {
    canonical: locale === "nl" ? normalized : dutchUrl,
    noindex: noindex || locale !== "nl",
    alternates: locale === "nl" && !noindex
      ? [{ hrefLang: "nl", href: dutchUrl }, { hrefLang: "x-default", href: dutchUrl }]
      : [],
  };
}