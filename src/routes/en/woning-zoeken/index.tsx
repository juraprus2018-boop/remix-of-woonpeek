import { createFileRoute } from "@tanstack/react-router";
import Search from "@/pages/Search";
import { prefetchSearchPage } from "@/lib/searchPageLoader";
import SearchPageError from "@/components/search/SearchPageError";
import NotFound from "@/pages/NotFound";

export const Route = createFileRoute("/en/woning-zoeken/")({
  loaderDeps: ({ search }) => ({ query: new URLSearchParams(search as Record<string, string>).toString() }),
  loader: ({ context, deps }) => prefetchSearchPage(context.queryClient, deps.query),
  head: () => ({
    meta: [
      { title: "Find homes with AI assistance | Woonaanbod NL" },
      { name: "description", content: "Find homes in the Netherlands using natural-language search with AI assistance. Enter your city, property type, bedrooms and budget to browse current listings." },
      { property: "og:title", content: "Find homes with AI assistance | Woonaanbod NL" },
      { property: "og:description", content: "Find homes in the Netherlands using natural-language search with AI assistance. Enter your city, property type, bedrooms and budget to browse current listings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Search,
  errorComponent: SearchPageError,
  notFoundComponent: NotFound,
});
