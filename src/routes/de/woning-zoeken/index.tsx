import { createFileRoute } from "@tanstack/react-router";
import Search from "@/pages/Search";
import { prefetchSearchPage } from "@/lib/searchPageLoader";
import SearchPageError from "@/components/search/SearchPageError";
import NotFound from "@/pages/NotFound";

export const Route = createFileRoute("/de/woning-zoeken/")({
  loaderDeps: ({ search }) => ({ query: new URLSearchParams(search as Record<string, string>).toString() }),
  loader: ({ context, deps }) => prefetchSearchPage(context.queryClient, deps.query),
  component: Search,
  errorComponent: SearchPageError,
  notFoundComponent: NotFound,
});
