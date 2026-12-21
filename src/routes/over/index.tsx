import { createFileRoute } from "@tanstack/react-router";
import About from "@/pages/About";

export const Route = createFileRoute("/over/")({
  head: () => ({
    meta: [
      { title: "Over Woonaanbod NL: zoeken, vergelijken en huurcijfers" },
      { name: "description", content: "Lees hoe Woonaanbod NL advertenties doorzoekbaar maakt, welke zoek- en vergelijkfuncties we toevoegen en hoe we met bronnen en partnerlinks omgaan." },
      { property: "og:title", content: "Over Woonaanbod NL" },
      { property: "og:description", content: "Ontdek hoe onze zoekhulp, filters, huurcijfers en partnerlinks werken." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.woonaanbod-nl.nl/over" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://www.woonaanbod-nl.nl/over" }],
  }),
  component: About,
});
