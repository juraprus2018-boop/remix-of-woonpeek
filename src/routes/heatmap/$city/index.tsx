import { createFileRoute } from "@tanstack/react-router";
import RentHeatmapPage from "@/pages/RentHeatmapPage";
import { heatmapPropertiesOptions } from "@/lib/rentalReportQueries";

export const Route = createFileRoute("/heatmap/$city/")({
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData(heatmapPropertiesOptions(params.city));
    return null;
  },
  component: RentHeatmapPage,
});
