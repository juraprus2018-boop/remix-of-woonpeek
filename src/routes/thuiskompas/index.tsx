import { createFileRoute, redirect } from "@tanstack/react-router";
import { retiredPortalPageTarget } from "@/lib/retiredPortals";

export const Route = createFileRoute("/thuiskompas/")({
  beforeLoad: () => {
    const target = retiredPortalPageTarget("/thuiskompas/");
    if (target) throw redirect({ href: target, statusCode: 301 });
  },
});
