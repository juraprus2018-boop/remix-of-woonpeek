import { createFileRoute } from "@tanstack/react-router";
import CityStats from "@/pages/CityStats";
import { cityStatsOptions } from "@/lib/cityReportQueries";

export const Route = createFileRoute("/cijfers/$city/")({
  loader: async ({ context, params }) => {
    // CBS outages must not break the page: the component shows its own error state.
    await context.queryClient.prefetchQuery(cityStatsOptions(params.city));
    return null;
  },
  component: CityStats,
});
