import { retiredPropertyTarget } from "@/lib/retiredPortals";
import { createFileRoute, redirect } from "@tanstack/react-router";
import PropertyDetail from "@/pages/PropertyDetail";
import { propertyQueryOptions } from "@/hooks/useProperties";
import { propertyHead } from "@/lib/propertySeo";

export const Route = createFileRoute("/de/aanbod/$slug/")({
  loader: async ({ params, context }) => {
    const property = await context.queryClient.ensureQueryData(propertyQueryOptions(params.slug)).catch(() => null);
    const target = retiredPropertyTarget(property);
    if (target) throw redirect({ href: target, statusCode: 301 });
    return property;
  },
  head: ({ loaderData }) => propertyHead(loaderData ?? null, "de"),
  component: PropertyDetail,
});
