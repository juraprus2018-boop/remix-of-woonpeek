import { useRouter } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import SEOHead from "@/components/seo/SEOHead";

export default function SearchPageError() {
  const router = useRouter();
  return (
    <main className="container py-12">
      <SEOHead title="Woningen zoeken tijdelijk niet beschikbaar | Woonaanbod NL" description="Het woningaanbod kon niet worden geladen. Probeer het opnieuw." noindex />
      <h1 className="font-display text-2xl font-bold">Het woningaanbod kon niet worden geladen</h1>
      <p role="alert" className="my-4 text-muted-foreground">Probeer het over enkele ogenblikken opnieuw.</p>
      <Button onClick={() => router.invalidate()}><RefreshCw className="mr-2 h-4 w-4" />Opnieuw proberen</Button>
    </main>
  );
}