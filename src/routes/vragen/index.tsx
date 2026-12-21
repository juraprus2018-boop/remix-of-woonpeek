import { createFileRoute } from "@tanstack/react-router";
import FAQ from "@/pages/FAQ";

export const Route = createFileRoute("/vragen/")({
  head: () => ({
    meta: [
      { title: "Veelgestelde vragen over zoeken en huren | Woonaanbod NL" },
      { name: "description", content: "Antwoorden over zoeken met AI-hulp, woningfilters, woonmeldingen, dubbele advertenties, huurcijfers en reageren bij de aanbieder." },
      { property: "og:title", content: "Veelgestelde vragen | Woonaanbod NL" },
      { property: "og:description", content: "Praktische antwoorden over onze zoekhulp, advertenties, huurcijfers en woonmeldingen." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.woonaanbod-nl.nl/vragen" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://www.woonaanbod-nl.nl/vragen" }],
  }),
  component: FAQ,
});
