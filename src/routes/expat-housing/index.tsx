import { createFileRoute } from "@tanstack/react-router";
import ExpatHousing from "@/pages/ExpatHousing";
import { internationalHead } from "@/lib/internationalContent";

export const Route = createFileRoute("/expat-housing/")({
  component: ExpatHousing,
  head: () => internationalHead("/expat-housing", "Expat housing in the Netherlands", "Compare rental advertisements in six Dutch cities. Practical English guides on income, furnishing, BSN registration and avoiding rental scams.", "en", true, true),
});
