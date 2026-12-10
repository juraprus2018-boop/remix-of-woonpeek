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
      { title: "Mietwohnungen und Kaufobjekte suchen | Woonaanbod NL" },
      { name: "description", content: "Finden Sie Wohnungen in den Niederlanden nach Ort, Preis und Wohnungstyp. Aktuelle Angebote auf Woonaanbod NL." },
      { property: "og:title", content: "Mietwohnungen und Kaufobjekte suchen | Woonaanbod NL" },
      { property: "og:description", content: "Finden Sie Wohnungen in den Niederlanden nach Ort, Preis und Wohnungstyp. Aktuelle Angebote auf Woonaanbod NL." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Search,
  errorComponent: SearchPageError,
  notFoundComponent: NotFound,
});
