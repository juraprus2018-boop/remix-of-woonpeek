import { prefetchListingPage } from "@/lib/publicListingLoader";
import { createFileRoute } from "@tanstack/react-router";
import ListingTypePage from "@/pages/ListingTypePage";

export const Route = createFileRoute("/fr/huurwoningen/$city/")({
  loader: ({ context, params }) => prefetchListingPage(context.queryClient, "huur", params.city),
  component: () => <ListingTypePage listingType="huur" />,
});
