import { createFileRoute, redirect } from "@tanstack/react-router";
import { retiredPortalPageTarget } from "@/lib/retiredPortals";

export const Route = createFileRoute("/en/thuiskompas/")({
  beforeLoad: () => {
    const target = retiredPortalPageTarget("/en/thuiskompas/");
    if (target) throw redirect({ href: target, statusCode: 301 });
  },
});
