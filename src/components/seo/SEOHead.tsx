import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { useLocation } from "@/lib/router-compat";
import { CANONICAL_URL } from "@/lib/brand";
import { stripLocale, withLocale, getLocaleFromPath } from "@/lib/locale";
import { shareImageUrl } from "@/lib/seoUrl";
import { seoLanguagePolicy } from "@/lib/seoLanguagePolicy";

interface SEOHeadProps {
  title: string;
  description: string;
  canonical?: string;
  ogImage?: string;
  ogType?: string;
  noindex?: boolean;
  /** City/place name for geo.placename meta tag */
  geoPlacename?: string;
  /** Coordinates for geo.position / ICBM meta tags */
  geoPosition?: { lat: number; lng: number };
}


const setMeta = (property: string, content: string) => {
  let el = document.querySelector(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("property", property);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

/** Replace all hreflang alternates so they always reflect the current page. */
const setHreflangAlternates = (pathname: string, canonical: string, noindex: boolean) => {
  document
    .querySelectorAll('link[rel="alternate"][hreflang]')
    .forEach((el) => el.parentElement?.removeChild(el));
  seoLanguagePolicy(pathname, canonical, noindex).alternates.forEach(({ hrefLang, href }) => {
    const link = document.createElement("link");
    link.setAttribute("rel", "alternate");
    link.setAttribute("hreflang", hrefLang);
    link.setAttribute("href", href);
    document.head.appendChild(link);
  });
};

/** Inject (or replace) a JSON-LD script tag identified by a stable id. */
const setJsonLd = (id: string, data: unknown) => {
  let el = document.getElementById(id) as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement("script");
    el.type = "application/ld+json";
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
};

const SEOHead = ({ title, description, canonical, ogImage, ogType = "website", noindex, geoPlacename, geoPosition }: SEOHeadProps) => {
  const location = useLocation();
  // Routes met een eigen head() bezitten hun metadata; die mag na hydration niet worden overschreven.
  const routeHasTitle = useRouterState({
    select: (s) => s.matches.some((m) => m.routeId !== "__root__" && (m.meta ?? []).some((t) => t && "title" in t)),
  });

  useEffect(() => {
    if (routeHasTitle) return;
    document.title = title;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", description);

    // Robots: noindex when requested, otherwise ensure default index,follow
    let robotsEl = document.querySelector('meta[name="robots"]');
    if (!robotsEl) {
      robotsEl = document.createElement("meta");
      robotsEl.setAttribute("name", "robots");
      document.head.appendChild(robotsEl);
    }
    const policy = seoLanguagePolicy(location.pathname, canonicalPathOf(canonical || location.pathname), noindex);
    robotsEl.setAttribute("content", policy.noindex ? "noindex, follow" : "index, follow, max-image-preview:large");

    // The Dutch version owns the canonical; translated experiences remain noindex.
    const locale = getLocaleFromPath(location.pathname);
    const baseUrl = CANONICAL_URL || "";
    const resolvedCanonical = policy.canonical;


    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement("link");
      canonicalEl.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute("href", resolvedCanonical);

    setHreflangAlternates(location.pathname, resolvedCanonical, policy.noindex);

    setMeta("og:title", title);
    setMeta("og:description", description);
    setMeta("og:type", ogType);
    setMeta("og:locale", locale === "nl" ? "nl_NL" : locale === "en" ? "en_GB" : locale === "de" ? "de_DE" : "fr_FR");
    if (resolvedCanonical) setMeta("og:url", resolvedCanonical);
    const resolvedImage = shareImageUrl(ogImage);
    if (resolvedImage) setMeta("og:image", resolvedImage);
    else document.querySelectorAll('meta[property="og:image"],meta[name="twitter:image"]').forEach(el => el.remove());
    setMeta("og:site_name", "Woonaanbod NL");



    // Geo meta tags (local relevance signals for Bing and regional engines)
    const setNamedMeta = (name: string, content: string | null) => {
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!content) { el?.remove(); return; }
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("name", name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };
    setNamedMeta("geo.region", "NL");
    setNamedMeta("geo.placename", geoPlacename || null);
    setNamedMeta("geo.position", geoPosition ? `${geoPosition.lat};${geoPosition.lng}` : null);
    setNamedMeta("ICBM", geoPosition ? `${geoPosition.lat}, ${geoPosition.lng}` : null);

    // Auto WebPage JSON-LD tied to Organization + WebSite on every route.
    if (!policy.noindex) {
      const orgId = `${baseUrl || "https://www.woonaanbod-nl.nl"}/#organization`;
      const siteId = `${baseUrl || "https://www.woonaanbod-nl.nl"}/#website`;
      setJsonLd("seo-jsonld-webpage", {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${resolvedCanonical}#webpage`,
        url: resolvedCanonical,
        name: title,
        description,
        inLanguage: locale === "nl" ? "nl-NL" : locale === "en" ? "en-GB" : locale === "de" ? "de-DE" : "fr-FR",
        isPartOf: { "@id": siteId },
        about: { "@id": orgId },
        publisher: { "@id": orgId },
        ...(ogImage ? { primaryImageOfPage: { "@type": "ImageObject", url: ogImage } } : {}),
        potentialAction: { "@type": "ReadAction", target: [resolvedCanonical] },
      });

      // Auto BreadcrumbList from URL path. Pages that ship explicit
      // <Breadcrumbs> render their own (more accurate labels) — having both
      // is acceptable for Google, but we skip auto on the home route.
      const bareForCrumbs = stripLocale(location.pathname).replace(/\/+$/, "");
      const segments = bareForCrumbs.split("/").filter(Boolean);
      if (segments.length > 0) {
        const humanize = (s: string) =>
          decodeURIComponent(s)
            .replace(/[-_]+/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase());
        const items: Array<Record<string, unknown>> = [
          {
            "@type": "ListItem",
            position: 1,
            name: locale === "nl" ? "Home" : "Home",
            item: baseUrl + withLocale("/", locale),
          },
        ];
        segments.forEach((seg, i) => {
          const path = "/" + segments.slice(0, i + 1).join("/");
          items.push({
            "@type": "ListItem",
            position: i + 2,
            name: humanize(seg),
            item: baseUrl + withLocale(path, locale),
          });
        });
        setJsonLd("seo-jsonld-breadcrumbs", {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: items,
        });
      } else {
        // Remove on home route
        document.getElementById("seo-jsonld-breadcrumbs")?.remove();
      }
    } else {
      document.getElementById("seo-jsonld-webpage")?.remove();
      document.getElementById("seo-jsonld-breadcrumbs")?.remove();
    }
  }, [title, description, canonical, ogImage, ogType, noindex, geoPlacename, geoPosition?.lat, geoPosition?.lng, location.pathname, routeHasTitle]);



  // Server-rendered tags (React 19 hoists these into <head>), so crawlers see the page's
  // own title, description and canonical without JavaScript. Routes that already set
  // their own head() (woningpagina's, stadshubs) keep that and skip these.
  if (routeHasTitle) return null;
  const policy = seoLanguagePolicy(location.pathname, canonicalPathOf(canonical || location.pathname), noindex);
  const ssrCanonical = policy.canonical;
  const ssrImage = shareImageUrl(ogImage);
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={policy.noindex ? "noindex, follow" : "index, follow, max-image-preview:large"} />
      <link rel="canonical" href={ssrCanonical} />
      {policy.alternates.map(({ hrefLang, href }) => <link key={hrefLang} rel="alternate" hrefLang={hrefLang} href={href} />)}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={ssrCanonical} />
      <meta property="og:type" content={ogType} />
      {ssrImage ? <meta property="og:image" content={ssrImage} /> : null}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {ssrImage ? <meta name="twitter:image" content={ssrImage} /> : null}
    </>
  );
};

function canonicalPathOf(value: string) {
  let v = value.trim();
  if (!v) return "/";
  if (/^\/\//.test(v)) v = `https:${v}`;
  if (/^https?:\/\//i.test(v)) {
    try { const u = new URL(v); v = u.pathname; } catch { v = v.replace(/^https?:\/\/[^/]*/i, "") || "/"; }
  }
  return v.startsWith("/") ? v : `/${v}`;
}

export default SEOHead;
