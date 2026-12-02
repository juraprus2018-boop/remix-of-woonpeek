import { prefetchListingPage } from "@/lib/publicListingLoader";
import { createFileRoute } from "@tanstack/react-router";
import ListingTypePage from "@/pages/ListingTypePage";

export const Route = createFileRoute("/en/koopwoningen/$city/")({
  loader: ({ context, params }) => prefetchListingPage(context.queryClient, "koop", params.city),
  component: () => <ListingTypePage listingType="koop" />,
});
