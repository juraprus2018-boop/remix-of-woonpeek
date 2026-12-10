import { createFileRoute, redirect } from "@tanstack/react-router";
import { retiredPortalPageTarget } from "@/lib/retiredPortals";

export const Route = createFileRoute("/fr/wooniezie/")({
  beforeLoad: () => {
    const target = retiredPortalPageTarget("/fr/wooniezie/");
    if (target) throw redirect({ href: target, statusCode: 301 });
  },
});
