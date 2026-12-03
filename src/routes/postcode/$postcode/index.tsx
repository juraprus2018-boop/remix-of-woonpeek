import { createFileRoute, notFound } from "@tanstack/react-router";
import PostcodePage from "@/pages/PostcodePage";
import { propertiesOptions } from "@/hooks/useProperties";

export const Route = createFileRoute("/postcode/$postcode/")({
  loader: async ({ context, params }) => {
    if (!/^\d{4}$/.test(params.postcode)) throw notFound();
    await context.queryClient.ensureQueryData(propertiesOptions({ city: params.postcode, disablePagination: true }));
    return null;
  },
  component: PostcodePage,
});
