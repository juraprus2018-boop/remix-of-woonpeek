import { createFileRoute, redirect } from "@tanstack/react-router";
import { retiredPortalPageTarget } from "@/lib/retiredPortals";

export const Route = createFileRoute("/fr/thuiskompas/")({
  beforeLoad: () => {
    const target = retiredPortalPageTarget("/fr/thuiskompas/");
    if (target) throw redirect({ href: target, statusCode: 301 });
  },
});
