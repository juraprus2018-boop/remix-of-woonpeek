import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PropertyResponseCtaProps {
  url: string;
  onClick: () => void;
}

export default function PropertyResponseCta({ url, onClick }: PropertyResponseCtaProps) {
  return (
    <section aria-label="Reageren op deze woning" className="space-y-4">
      <h2 className="font-display text-lg font-semibold text-primary">Interesse in deze woning?</h2>
      <Button asChild variant="accent" size="lg" className="h-auto min-h-[52px] w-full gap-2 whitespace-normal py-3 text-[0.9375rem]">
        <a href={url} target="_blank" rel="sponsored noopener noreferrer" onClick={onClick}>
          Bekijk bij aanbieder <ArrowRight className="h-5 w-5 shrink-0" />
        </a>
      </Button>
      <ul className="space-y-2 text-sm text-foreground">
        {["Bekijk de volledige advertentie", "Controleer de actuele beschikbaarheid", "Bekijk de reactie- en bezichtigingsmogelijkheden"].map((text) => (
          <li key={text} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{text}</li>
        ))}
      </ul>
      <div className="rounded-sm border border-border border-l-[3px] border-l-accent bg-surface-subtle px-[15px] py-[13px] text-[0.84375rem] leading-[1.55] text-muted-foreground">
        <strong className="mb-1 block text-primary">Reageren gaat via de aanbieder</strong>
        Woonaanbod NL toont de advertentie. Een actieve vermelding is geen garantie dat de woning nog beschikbaar is; controleer de actuele status altijd bij de aanbieder voordat u reageert.
      </div>
    </section>
  );
}
