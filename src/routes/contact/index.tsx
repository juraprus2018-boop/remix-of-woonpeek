import { createFileRoute } from "@tanstack/react-router";
import Contact from "@/pages/Contact";

export const Route = createFileRoute("/contact/")({
  head: () => ({
    meta: [
      { title: "Contact met Woonaanbod NL | Correcties en vragen" },
      { name: "description", content: "Neem contact op met Woonaanbod NL over een woningadvertentie, een correctie, privacy, samenwerking of de werking van de zoekhulp." },
      { property: "og:title", content: "Contact met Woonaanbod NL" },
      { property: "og:description", content: "Stel een vraag of geef een correctie door over een advertentie, je gegevens of de werking van Woonaanbod NL." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.woonaanbod-nl.nl/contact" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://www.woonaanbod-nl.nl/contact" }],
  }),
  component: Contact,
});
