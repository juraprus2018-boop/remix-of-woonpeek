import { prefetchFilteredPage } from "@/lib/publicListingLoader";
import { createFileRoute } from "@tanstack/react-router";
import FilteredLandingPage from "@/pages/FilteredLandingPage";
import { loadCitySeoHead, citySeoHeadTags } from "@/lib/citySeoHead";

export const Route = createFileRoute("/huurwoningen/$city/$filter/")({
  loader: async ({ params, context }) => {
    const [seo] = await Promise.all([
      loadCitySeoHead(params.city, params.filter),
      prefetchFilteredPage(context.queryClient, "huur", params.city, params.filter),
    ]);
    return seo;
  },
  head: ({ loaderData }) => citySeoHeadTags(loaderData),
  component: () => <FilteredLandingPage listingType="huur" />,
});
