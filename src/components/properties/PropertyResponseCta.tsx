import { ArrowRight, Check, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PropertyResponseCtaProps {
  url: string;
  onClick: () => void;
}

export default function PropertyResponseCta({ url, onClick }: PropertyResponseCtaProps) {
  return (
    <section aria-label="Reageren op deze woning" className="space-y-3">
      <p className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
        <ExternalLink className="h-3.5 w-3.5" /> Naar de originele advertentie
      </p>
      <h2 className="font-display text-xl font-bold text-foreground">Interesse in deze woning?</h2>
      <p className="text-sm text-muted-foreground">Bekijk hoe je kunt reageren of een bezichtiging kunt aanvragen.</p>
      <Button asChild variant="accent" size="lg" className="min-h-14 h-auto w-full gap-2 whitespace-normal rounded-lg py-3 text-base font-bold">
        <a href={url} target="_blank" rel="sponsored noopener noreferrer" onClick={onClick}>
          Reageer direct <ArrowRight className="h-5 w-5 shrink-0" />
        </a>
      </Button>
      <ul className="space-y-2 text-sm text-foreground">
        {["Bekijk de volledige advertentie", "Controleer de actuele beschikbaarheid", "Bekijk de reactie- en bezichtigingsmogelijkheden"].map((text) => (
          <li key={text} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{text}</li>
        ))}
      </ul>
      <p className="text-xs leading-relaxed text-muted-foreground">Je reageert via de originele advertentie. Bekijk daar de reactiemogelijkheden en voorwaarden. Woonaanbod NL kan een vergoeding ontvangen als je doorklikt; de huurprijs blijft voor jou gelijk. <a href="/transparantie" className="underline underline-offset-2">Zo werkt het</a></p>
    </section>
  );
}