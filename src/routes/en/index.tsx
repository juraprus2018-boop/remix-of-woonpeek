import { featuredPropertiesOptions } from "@/hooks/useProperties";
import { createFileRoute } from "@tanstack/react-router";
import Index from "@/pages/Index";

export const Route = createFileRoute("/en/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(featuredPropertiesOptions()),
  component: Index,
});
