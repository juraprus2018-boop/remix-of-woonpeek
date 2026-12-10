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
      { title: "Woningen zoeken met AI-hulp | Woonaanbod NL" },
      { name: "description", content: "Zoek woningen in gewone taal met AI-hulp. Typ je plaats, woningtype, slaapkamers en budget en bekijk direct de toegepaste filters en actuele woningen." },
      { property: "og:title", content: "Woningen zoeken met AI-hulp | Woonaanbod NL" },
      { property: "og:description", content: "Zoek woningen in gewone taal met AI-hulp. Typ je plaats, woningtype, slaapkamers en budget en bekijk direct de toegepaste filters en actuele woningen." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Search,
  errorComponent: SearchPageError,
  notFoundComponent: NotFound,
});
