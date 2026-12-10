import { createFileRoute } from "@tanstack/react-router";
import Search from "@/pages/Search";
import { prefetchSearchPage } from "@/lib/searchPageLoader";
import SearchPageError from "@/components/search/SearchPageError";
import NotFound from "@/pages/NotFound";

export const Route = createFileRoute("/fr/woning-zoeken/")({
  loaderDeps: ({ search }) => ({ query: new URLSearchParams(search as Record<string, string>).toString() }),
  loader: ({ context, deps }) => prefetchSearchPage(context.queryClient, deps.query),
  head: () => ({
    meta: [
      { title: "Rechercher un logement à louer ou à acheter | Woonaanbod NL" },
      { name: "description", content: "Recherchez un logement aux Pays-Bas par ville, prix et type. Consultez les annonces actuelles sur Woonaanbod NL." },
      { property: "og:title", content: "Rechercher un logement à louer ou à acheter | Woonaanbod NL" },
      { property: "og:description", content: "Recherchez un logement aux Pays-Bas par ville, prix et type. Consultez les annonces actuelles sur Woonaanbod NL." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Search,
  errorComponent: SearchPageError,
  notFoundComponent: NotFound,
});
