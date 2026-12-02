import { prefetchListingPage } from "@/lib/publicListingLoader";
import { createFileRoute } from "@tanstack/react-router";
import ListingTypePage from "@/pages/ListingTypePage";

export const Route = createFileRoute("/fr/huurwoningen/")({
  loader: ({ context }) => prefetchListingPage(context.queryClient, "huur"),
  component: () => <ListingTypePage listingType="huur" />,
});
