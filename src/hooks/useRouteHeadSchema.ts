import { useMatches } from "@tanstack/react-router";

/** True when a matched route's loader supplies JSON-LD that its head() already emits (city hubs and filters). */
export const useRouteHeadSchema = () =>
  useMatches({
    select: (matches) => matches.some((m) => !!(m.loaderData as { schema?: unknown } | undefined)?.schema),
  });
