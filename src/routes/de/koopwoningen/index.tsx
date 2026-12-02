import { prefetchListingPage } from "@/lib/publicListingLoader";
import { createFileRoute } from "@tanstack/react-router";
import ListingTypePage from "@/pages/ListingTypePage";

export const Route = createFileRoute("/de/koopwoningen/")({
  loader: ({ context }) => prefetchListingPage(context.queryClient, "koop"),
  component: () => <ListingTypePage listingType="koop" />,
});
