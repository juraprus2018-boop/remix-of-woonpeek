import { infinitePropertiesOptions } from "@/hooks/useProperties";
import { getValidCityName } from "@/lib/dutchCities";
import { notFound } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import ListingTypePage from "@/pages/ListingTypePage";
import { loadCitySeoHead, citySeoHeadTags } from "@/lib/citySeoHead";

export const Route = createFileRoute("/huurwoningen/$city/")({
  loader: async ({ params, context }) => {
    const city = getValidCityName(params.city);
    if (!city) throw notFound();
    const [seo] = await Promise.all([
      loadCitySeoHead(params.city),
      context.queryClient.ensureInfiniteQueryData(infinitePropertiesOptions({ listingType: "huur", city, pageSize: 50 })),
    ]);
    return seo;
  },
  head: ({ loaderData }) => citySeoHeadTags(loaderData),
  component: () => <ListingTypePage listingType="huur" />,
});
