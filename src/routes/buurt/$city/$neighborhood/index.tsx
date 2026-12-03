import { createFileRoute } from "@tanstack/react-router";
import NeighborhoodPage from "@/pages/NeighborhoodPage";
import { cityNeighborhoodsOptions, neighborhoodPropertiesOptions } from "@/lib/neighborhoodQueries";

export const Route = createFileRoute("/buurt/$city/$neighborhood/")({
  loader: async ({ context, params }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(neighborhoodPropertiesOptions(params.city, params.neighborhood)),
      context.queryClient.ensureQueryData(cityNeighborhoodsOptions(params.city, params.neighborhood)),
    ]);
    return null;
  },
  component: NeighborhoodPage,
});
