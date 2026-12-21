import { createFileRoute, redirect } from "@tanstack/react-router";
import { thinAutomatedPageTarget } from "@/lib/contentQuality";

export const Route = createFileRoute("/fr/verhuizen/$from/$to/")({
  beforeLoad: ({ location }) => {
    const target = thinAutomatedPageTarget(location.pathname);
    if (target) throw redirect({ href: target, statusCode: 301, replace: true });
  },
  component: () => null,
});
