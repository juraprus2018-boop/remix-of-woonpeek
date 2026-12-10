import { createFileRoute } from "@tanstack/react-router";
import Search from "@/pages/Search";
import { prefetchSearchPage } from "@/lib/searchPageLoader";
import SearchPageError from "@/components/search/SearchPageError";
import NotFound from "@/pages/NotFound";

export const Route = createFileRoute("/woning-zoeken/")({
  loaderDeps: ({ search }) => ({ query: new URLSearchParams(search as Record<string, string>).toString() }),
  loader: ({ context, deps }) => prefetchSearchPage(context.queryClient, deps.query),
  head: () => ({
    meta: [
      { title: "Huur- en koopwoningen zoeken | Woonaanbod NL" },
      { name: "description", content: "Zoek huur- en koopwoningen op plaats, prijs en woningtype. Bekijk direct het actuele aanbod op Woonaanbod NL." },
      { property: "og:title", content: "Huur- en koopwoningen zoeken | Woonaanbod NL" },
      { property: "og:description", content: "Zoek huur- en koopwoningen op plaats, prijs en woningtype. Bekijk direct het actuele aanbod op Woonaanbod NL." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Search,
  errorComponent: SearchPageError,
  notFoundComponent: NotFound,
});
