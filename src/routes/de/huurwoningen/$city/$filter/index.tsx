import { prefetchFilteredPage } from "@/lib/publicListingLoader";
import { createFileRoute } from "@tanstack/react-router";
import FilteredLandingPage from "@/pages/FilteredLandingPage";

export const Route = createFileRoute("/de/huurwoningen/$city/$filter/")({
  loader: ({ params, context }) => prefetchFilteredPage(context.queryClient, "huur", params.city, params.filter),
  component: () => <FilteredLandingPage listingType="huur" />,
});
