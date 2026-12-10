import { createFileRoute, redirect } from "@tanstack/react-router";
import { retiredFeatureTarget } from "@/lib/retiredFeatures";

export const Route = createFileRoute("/admin/site-instellingen/")({
  beforeLoad: ({ location }) => {
    const target = retiredFeatureTarget(location.pathname);
    if (target) throw redirect({ href: target, statusCode: 301, replace: true });
  },
  component: () => null,
});
