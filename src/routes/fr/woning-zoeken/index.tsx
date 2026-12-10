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
      { title: "Rechercher un logement avec l’IA | Woonaanbod NL" },
      { name: "description", content: "Recherchez un logement aux Pays-Bas en langage naturel avec l’aide de l’IA. Indiquez la ville, le type, les chambres et le budget pour consulter les annonces." },
      { property: "og:title", content: "Rechercher un logement avec l’IA | Woonaanbod NL" },
      { property: "og:description", content: "Recherchez un logement aux Pays-Bas en langage naturel avec l’aide de l’IA. Indiquez la ville, le type, les chambres et le budget pour consulter les annonces." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Search,
  errorComponent: SearchPageError,
  notFoundComponent: NotFound,
});
