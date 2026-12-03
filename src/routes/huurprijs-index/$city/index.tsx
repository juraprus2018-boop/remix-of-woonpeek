import { createFileRoute } from "@tanstack/react-router";
import RentIndexPage from "@/pages/RentIndexPage";
import { rentIndexLiveOptions, rentIndexSnapshotsOptions } from "@/lib/rentalReportQueries";

export const Route = createFileRoute("/huurprijs-index/$city/")({
  loader: async ({ context, params }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(rentIndexSnapshotsOptions(params.city)),
      context.queryClient.ensureQueryData(rentIndexLiveOptions(params.city)),
    ]);
    return null;
  },
  component: RentIndexPage,
});
