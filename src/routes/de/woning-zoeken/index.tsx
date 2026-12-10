import { createFileRoute } from "@tanstack/react-router";
import Search from "@/pages/Search";
import { prefetchSearchPage } from "@/lib/searchPageLoader";
import SearchPageError from "@/components/search/SearchPageError";
import NotFound from "@/pages/NotFound";

export const Route = createFileRoute("/de/woning-zoeken/")({
  loaderDeps: ({ search }) => ({ query: new URLSearchParams(search as Record<string, string>).toString() }),
  loader: ({ context, deps }) => prefetchSearchPage(context.queryClient, deps.query),
  head: () => ({
    meta: [
      { title: "Wohnungen mit KI-Unterstützung suchen | Woonaanbod NL" },
      { name: "description", content: "Suchen Sie Wohnungen in den Niederlanden in natürlicher Sprache mit KI-Unterstützung. Geben Sie Ort, Wohnungstyp, Schlafzimmer und Budget ein." },
      { property: "og:title", content: "Wohnungen mit KI-Unterstützung suchen | Woonaanbod NL" },
      { property: "og:description", content: "Suchen Sie Wohnungen in den Niederlanden in natürlicher Sprache mit KI-Unterstützung. Geben Sie Ort, Wohnungstyp, Schlafzimmer und Budget ein." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Search,
  errorComponent: SearchPageError,
  notFoundComponent: NotFound,
});
