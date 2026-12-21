import { createFileRoute } from "@tanstack/react-router";
import Transparantie from "@/pages/Transparantie";

export const Route = createFileRoute("/transparantie/")({
  head: () => ({
    meta: [
      { title: "Transparantie: bronnen, updates en partnerlinks | Woonaanbod NL" },
      { name: "description", content: "Lees hoe Woonaanbod NL advertenties ontvangt en bijwerkt, hoe huurcijfers worden berekend en waarom dubbele of verouderde advertenties kunnen voorkomen." },
      { property: "og:title", content: "Zo werkt Woonaanbod NL" },
      { property: "og:description", content: "Lees meer over advertentiebronnen, updates, steekproeven, AI-zoeken en partnerlinks." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.woonaanbod-nl.nl/transparantie" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://www.woonaanbod-nl.nl/transparantie" }],
  }),
  component: Transparantie,
});
