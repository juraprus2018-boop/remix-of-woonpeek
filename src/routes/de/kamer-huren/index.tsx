import { prefetchTypePage } from "@/lib/publicListingLoader";
import { createFileRoute } from "@tanstack/react-router";
import PropertyTypeCityPage from "@/pages/PropertyTypeCityPage";

export const Route = createFileRoute("/de/kamer-huren/")({
  loader: ({ context }) => prefetchTypePage(context.queryClient, "kamer"),
  component: () => <PropertyTypeCityPage propertyType="kamer" />,
});
