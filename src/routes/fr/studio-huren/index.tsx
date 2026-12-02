import { prefetchTypePage } from "@/lib/publicListingLoader";
import { createFileRoute } from "@tanstack/react-router";
import PropertyTypeCityPage from "@/pages/PropertyTypeCityPage";

export const Route = createFileRoute("/fr/studio-huren/")({
  loader: ({ context }) => prefetchTypePage(context.queryClient, "studio"),
  component: () => <PropertyTypeCityPage propertyType="studio" />,
});
