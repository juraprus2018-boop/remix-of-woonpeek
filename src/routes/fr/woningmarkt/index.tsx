import { marketStatsOptions, marketStatsExtraOptions } from "@/hooks/useMarketStats";
import { createFileRoute } from "@tanstack/react-router";
import MarketData from "@/pages/MarketData";

export const Route = createFileRoute("/fr/woningmarkt/")({
  loader: async ({ context }) => {
    // Optional market sections must not take the entire page down on a source timeout.
    await Promise.allSettled([
      context.queryClient.ensureQueryData(marketStatsOptions()),
      context.queryClient.ensureQueryData(marketStatsExtraOptions()),
    ]);
  },
  component: MarketData,
});
