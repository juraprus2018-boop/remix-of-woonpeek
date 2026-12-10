import { featuredPropertiesOptions } from "@/hooks/useProperties";
import { createFileRoute } from "@tanstack/react-router";
import Index from "@/pages/Index";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Huurwoningen in Nederland: actueel aanbod | Woonaanbod NL" },
    { name: "description", content: "Vind actuele huurwoningen in Nederland. Zoek in gewone taal met AI-hulp op plaats, woningtype, slaapkamers en budget bij Woonaanbod NL." },
    { property: "og:title", content: "Huurwoningen in Nederland | Woonaanbod NL" },
    { property: "og:description", content: "Zoek huurwoningen in gewone taal met AI-hulp. Vergelijk actueel aanbod op plaats, woningtype, slaapkamers en budget." },
    { property: "og:type", content: "website" },
    { property: "og:url", content: "https://www.woonaanbod-nl.nl" },
    { name: "robots", content: "index, follow, max-image-preview:large" },
    { name: "twitter:card", content: "summary_large_image" },
  ], links: [
    { rel: "canonical", href: "https://www.woonaanbod-nl.nl" },
    { rel: "alternate", hrefLang: "nl", href: "https://www.woonaanbod-nl.nl" },
    { rel: "alternate", hrefLang: "x-default", href: "https://www.woonaanbod-nl.nl" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(featuredPropertiesOptions()),
  component: Index,
});
