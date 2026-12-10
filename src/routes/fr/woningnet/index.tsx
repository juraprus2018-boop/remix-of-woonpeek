import { createFileRoute, redirect } from "@tanstack/react-router";
import { retiredPortalPageTarget } from "@/lib/retiredPortals";

export const Route = createFileRoute("/fr/woningnet/")({
  beforeLoad: () => {
    const target = retiredPortalPageTarget("/fr/woningnet/");
    if (target) throw redirect({ href: target, statusCode: 301 });
  },
});
