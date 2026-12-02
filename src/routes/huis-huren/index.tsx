import { prefetchTypePage } from "@/lib/publicListingLoader";
import { createFileRoute } from "@tanstack/react-router";
import PropertyTypeCityPage from "@/pages/PropertyTypeCityPage";

export const Route = createFileRoute("/huis-huren/")({
  head: () => ({ meta: [
    { title: "Huis huren in Nederland: actueel aanbod | Woonaanbod NL" },
    { name: "description", content: "Bekijk huizen te huur in Nederland. Filter het actuele aanbod op plaats, huurprijs en kenmerken en reageer direct bij de aanbieder via Woonaanbod NL." },
    { property: "og:title", content: "Huis huren in Nederland | Woonaanbod NL" },
    { property: "og:description", content: "Vind beschikbare huurhuizen van verschillende aanbieders in Nederland." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "canonical", href: "https://www.woonaanbod-nl.nl/huis-huren" }] }),
  loader: ({ context }) => prefetchTypePage(context.queryClient, "huis"),
  component: () => <PropertyTypeCityPage propertyType="huis" />,
});
