import { prefetchListingPage } from "@/lib/publicListingLoader";
import { infinitePropertiesOptions } from "@/hooks/useProperties";
import { createFileRoute } from "@tanstack/react-router";
import ListingTypePage from "@/pages/ListingTypePage";

export const Route = createFileRoute("/koopwoningen/")({
  loader: ({ context }) => prefetchListingPage(context.queryClient, "koop"),
  component: () => <ListingTypePage listingType="koop" />,
});
