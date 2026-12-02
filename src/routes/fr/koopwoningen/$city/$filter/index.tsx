import { prefetchFilteredPage } from "@/lib/publicListingLoader";
import { createFileRoute } from "@tanstack/react-router";
import FilteredLandingPage from "@/pages/FilteredLandingPage";

export const Route = createFileRoute("/fr/koopwoningen/$city/$filter/")({
  loader: ({ params, context }) => prefetchFilteredPage(context.queryClient, "koop", params.city, params.filter),
  component: () => <FilteredLandingPage listingType="koop" />,
});
