import { createFileRoute } from "@tanstack/react-router";
import ExpatHousing from "@/pages/ExpatHousing";

export const Route = createFileRoute("/en/expat-housing/")({
  component: ExpatHousing,
  head: () => {
    const url = "https://www.woonaanbod-nl.nl/expat-housing";
    const title = "Expat housing in the Netherlands: 2026 guide | Woonaanbod NL";
    const description = "Moving to the Netherlands? Practical English guide to renting from abroad, BSN, 30% ruling, deposits and the best expat cities, with current rentals.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "robots", content: "noindex, follow" },
        { name: "twitter:card", content: "summary" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:type", content: "article" },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
});
