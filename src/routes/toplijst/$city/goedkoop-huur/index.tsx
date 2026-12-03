import { createFileRoute } from "@tanstack/react-router";
import BestOfCityPage from "@/pages/BestOfCityPage";
import { bestOfPropertiesOptions } from "@/lib/cityReportQueries";
import { getValidCityName } from "@/lib/dutchCities";

export const Route = createFileRoute("/toplijst/$city/goedkoop-huur/")({
  loader: async ({ context, params }) => {
    const name = getValidCityName(params.city) ?? null;
    if (name) await context.queryClient.ensureQueryData(bestOfPropertiesOptions("goedkoopste-huur", name));
    return null;
  },
  component: () => <BestOfCityPage variant="goedkoopste-huur" />,
});
