import { createFileRoute } from "@tanstack/react-router";
import Press from "@/pages/Press";
import { pressListOptions } from "@/lib/pressQueries";

export const Route = createFileRoute("/pers/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(pressListOptions()),
  component: Press,
});
