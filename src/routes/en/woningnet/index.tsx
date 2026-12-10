import { createFileRoute, redirect } from "@tanstack/react-router";
import { retiredPortalPageTarget } from "@/lib/retiredPortals";

export const Route = createFileRoute("/en/woningnet/")({
  beforeLoad: () => {
    const target = retiredPortalPageTarget("/en/woningnet/");
    if (target) throw redirect({ href: target, statusCode: 301 });
  },
});
