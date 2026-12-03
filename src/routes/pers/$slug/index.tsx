import { createFileRoute, notFound } from "@tanstack/react-router";
import PressRelease from "@/pages/PressRelease";
import { pressReleaseOptions } from "@/lib/pressQueries";

export const Route = createFileRoute("/pers/$slug/")({
  loader: async ({ context, params }) => {
    const release = await context.queryClient.ensureQueryData(pressReleaseOptions(params.slug));
    if (!release) throw notFound();
    return null;
  },
  component: PressRelease,
});
