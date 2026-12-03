import { createFileRoute } from "@tanstack/react-router";
import BestOfCityPage from "@/pages/BestOfCityPage";
import { bestOfNeighborhoodsOptions } from "@/lib/cityReportQueries";
import { getValidCityName } from "@/lib/dutchCities";

export const Route = createFileRoute("/toplijst/$city/buurten/")({
  loader: async ({ context, params }) => {
    const name = getValidCityName(params.city) ?? null;
    if (name) await context.queryClient.ensureQueryData(bestOfNeighborhoodsOptions(name));
    return null;
  },
  component: () => <BestOfCityPage variant="beste-buurten" />,
});
