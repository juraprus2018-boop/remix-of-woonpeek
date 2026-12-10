import { createFileRoute, redirect } from "@tanstack/react-router";
import { retiredPortalPageTarget } from "@/lib/retiredPortals";

export const Route = createFileRoute("/de/woningnet/")({
  beforeLoad: () => {
    const target = retiredPortalPageTarget("/de/woningnet/");
    if (target) throw redirect({ href: target, statusCode: 301 });
  },
});
