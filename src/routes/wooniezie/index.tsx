import { createFileRoute, redirect } from "@tanstack/react-router";
import { retiredPortalPageTarget } from "@/lib/retiredPortals";

export const Route = createFileRoute("/wooniezie/")({
  beforeLoad: () => {
    const target = retiredPortalPageTarget("/wooniezie/");
    if (target) throw redirect({ href: target, statusCode: 301 });
  },
});
