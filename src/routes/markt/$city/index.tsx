import { createFileRoute } from "@tanstack/react-router";
import HuurprijsMonitor from "@/pages/HuurprijsMonitor";
import { marketMonitorOptions } from "@/lib/cityReportQueries";

export const Route = createFileRoute("/markt/$city/")({
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData(marketMonitorOptions(params.city));
    return null;
  },
  component: HuurprijsMonitor,
});
