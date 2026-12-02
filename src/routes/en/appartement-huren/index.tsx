import { prefetchTypePage } from "@/lib/publicListingLoader";
import { createFileRoute } from "@tanstack/react-router";
import PropertyTypeCityPage from "@/pages/PropertyTypeCityPage";

export const Route = createFileRoute("/en/appartement-huren/")({
  loader: ({ context }) => prefetchTypePage(context.queryClient, "appartement"),
  component: () => <PropertyTypeCityPage propertyType="appartement" />,
});
