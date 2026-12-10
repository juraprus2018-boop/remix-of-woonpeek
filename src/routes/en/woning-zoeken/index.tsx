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
      { title: "Find rentals and homes for sale | Woonaanbod NL" },
      { name: "description", content: "Find homes in the Netherlands by location, price and property type. Browse current listings on Woonaanbod NL." },
      { property: "og:title", content: "Find rentals and homes for sale | Woonaanbod NL" },
      { property: "og:description", content: "Find homes in the Netherlands by location, price and property type. Browse current listings on Woonaanbod NL." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Search,
  errorComponent: SearchPageError,
  notFoundComponent: NotFound,
});
