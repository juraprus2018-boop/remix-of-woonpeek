import { prefetchTypePage } from "@/lib/publicListingLoader";
import { createFileRoute } from "@tanstack/react-router";
import PropertyTypeCityPage from "@/pages/PropertyTypeCityPage";

export const Route = createFileRoute("/de/huis-huren/")({
  loader: ({ context }) => prefetchTypePage(context.queryClient, "huis"),
  component: () => <PropertyTypeCityPage propertyType="huis" />,
});
