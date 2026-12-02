import { createFileRoute } from "@tanstack/react-router";
import Index from "@/pages/Index";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Huurwoningen in Nederland: actueel aanbod | Woonaanbod NL" },
    { name: "description", content: "Vind actuele huurwoningen in Nederland. Vergelijk woningen van verschillende aanbieders en zoek op plaats, woningtype en huurprijs bij Woonaanbod NL." },
    { property: "og:title", content: "Huurwoningen in Nederland | Woonaanbod NL" },
    { property: "og:description", content: "Zoek actuele huurwoningen van verschillende aanbieders in heel Nederland." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});
