import { ArrowRight, BarChart3, Bell, Database, ExternalLink, Mail, RefreshCw, Search, ShieldCheck } from "lucide-react";
import { Link } from "@/lib/router-compat";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/seo/SEOHead";
import PageHeaderBand, { BreadcrumbBar } from "@/components/site/PageHeaderBand";
import SectionHeader from "@/components/site/SectionHeader";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import { Button } from "@/components/ui/button";

const ABOUT_FAQ = [
  {
    question: "Is Woonaanbod NL een verhuurder?",
    answer: "Nee. Woonaanbod NL brengt advertenties bij elkaar en helpt je zoeken en vergelijken. Je reageert vervolgens bij de aanbieder van de advertentie. Die partij behandelt je reactie, beschikbaarheid en bezichtiging.",
  },
  {
    question: "Waarom kan dezelfde woning meer dan één keer voorkomen?",
    answer: "Aanbieders kunnen dezelfde woning via verschillende feeds delen. Onze tellingen gaan daarom over advertenties, niet over gegarandeerd unieke woningen. Controleer bij de aanbieder welke advertentie actueel is.",
  },
  {
    question: "Wat doet de AI bij het zoeken?",
    answer: "De zoekhulp vertaalt een vrije zoekzin naar filters zoals plaats, woningtype, slaapkamers en budget. AI schrijft geen woningfeiten en vult geen ontbrekende prijzen, foto's of beschikbaarheid aan.",
  },
  {
    question: "Hoe verdient Woonaanbod NL geld?",
    answer: "Sommige verwijzingen naar aanbieders zijn partnerlinks. Als je zo'n link gebruikt, kunnen wij daarvoor een vergoeding ontvangen. Een partnerlink verandert niet de huurprijs die de aanbieder vraagt.",
  },
  {
    question: "Hoe geef ik een fout in een advertentie door?",
    answer: "Stuur de woninglink en een korte uitleg via onze contactpagina. Bij een vraag over beschikbaarheid of een bezichtiging kun je het beste ook rechtstreeks contact opnemen met de aanbieder.",
  },
];

const valueCards = [
  {
    icon: Search,
    title: "Zoeken zoals je het zou zeggen",
    description: "Typ bijvoorbeeld een plaats, twee slaapkamers en je maximale huur in één zin. Je ziet daarna welke filters zijn toegepast en kunt die zelf aanpassen.",
  },
  {
    icon: BarChart3,
    title: "Cijfers met uitleg",
    description: "Bij stadsoverzichten tonen we steekproeven, mediane vraagprijzen en het aantal gebruikte advertenties. Zo kun je zien waar een cijfer vandaan komt en wat het niet zegt.",
  },
  {
    icon: Bell,
    title: "Alternatieven en meldingen",
    description: "Als een zoekopdracht niets oplevert, kun je passend aanbod in de omgeving bekijken. Met een woonmelding hoef je niet steeds zelf opnieuw te zoeken.",
  },
  {
    icon: ExternalLink,
    title: "Reageren bij de aanbieder",
    description: "Wij nemen geen woningreacties namens verhuurders aan. De reageerknop brengt je naar de oorspronkelijke advertentie, waar je de actuele voorwaarden en contactmogelijkheden controleert.",
  },
];

const About = () => {
  const aboutLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "Over Woonaanbod NL",
    description: "Hoe Woonaanbod NL woningadvertenties doorzoekbaar maakt, huurgegevens presenteert en met partnerlinks omgaat.",
    url: "https://www.woonaanbod-nl.nl/over",
    mainEntity: {
      "@type": "Organization",
      name: "Woonaanbod NL",
      url: "https://www.woonaanbod-nl.nl",
    },
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: ABOUT_FAQ.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEOHead
        title="Over Woonaanbod NL: zoeken, vergelijken en huurcijfers"
        description="Lees hoe Woonaanbod NL advertenties doorzoekbaar maakt, welke zoek- en vergelijkfuncties we toevoegen en hoe we met bronnen en partnerlinks omgaan."
        canonical="/over"
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <Header />

      <main className="flex-1">
        <BreadcrumbBar action={<Link to="/woning-zoeken">Naar woningaanbod <span aria-hidden="true">&rarr;</span></Link>}>
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Hoe het werkt & Over ons" }]} />
        </BreadcrumbBar>
        <PageHeaderBand
          title="Over Woonaanbod NL"
          intro="Woonaanbod NL bundelt huuradvertenties uit verschillende bronnen op één overzichtelijke website, zodat u met dezelfde filters kunt zoeken en vergelijken. Wij zijn geen verhuurder en behandelen geen reacties namens aanbieders."
        />

        <section className="py-14 md:py-[72px]">
          <div className="container">
            <SectionHeader eyebrow="Werkwijze" title="Zo werkt het platform" text="Helder, transparant en zonder onnodige tussenstappen." />
            <div className="grid gap-5 md:grid-cols-3 md:gap-7">
              {[
                { n: "01", title: "Dagelijks bijgewerkt overzicht", text: "Huurwoningen uit heel Nederland worden overzichtelijk samengebracht en zijn direct doorzoekbaar op plaats, woningtype, huurprijs en aantal kamers." },
                { n: "02", title: "Eerlijke informatie", text: "Wij vermelden alleen de woningkenmerken die door de aanbieder zijn opgegeven en vullen zelf geen ontbrekende prijzen, oppervlaktes of beschikbaarheid aan." },
                { n: "03", title: "Rechtstreeks naar de aanbieder", text: "Reageren en bezichtigingen plannen doet u direct bij de oorspronkelijke aanbieder. Zo blijft altijd duidelijk waar een woning vandaan komt." },
              ].map((step) => (
                <article key={step.n} className="rounded-lg border border-border border-t-[3px] border-t-primary bg-card px-7 py-[30px] shadow-sm">
                  <p className="mb-4 font-display text-[1.75rem] font-bold leading-none text-accent">{step.n}</p>
                  <h3 className="mb-2.5 font-display text-lg font-semibold text-primary">{step.title}</h3>
                  <p className="text-[0.9375rem] leading-[1.65] text-muted-foreground">{step.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-border bg-surface-subtle py-14 md:py-[72px]">
          <div className="container grid gap-10 lg:grid-cols-2">
            <article>
              <h2 className="font-display text-2xl font-semibold text-primary md:text-[1.875rem]">Waarom dit overzicht bestaat</h2>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                Woningzoekers moeten vaak meerdere websites in de gaten houden. Woonaanbod NL brengt advertenties uit verschillende bronnen samen, zodat je met dezelfde plaats, prijs- en woningfilters kunt zoeken. Dat bespaart herhalend zoekwerk en maakt verschillen tussen advertenties beter zichtbaar.
              </p>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                Een overzicht is alleen nuttig als je begrijpt wat je ziet. Daarom noemen we ontbrekende gegevens niet zelf verzonnen waarden en lichten we toe dat tellingen advertenties betreffen. Een woning kan door meerdere aanbieders worden gedeeld en de beschikbaarheid kan na een import veranderen.
              </p>
            </article>
            <article className="rounded-md border border-border bg-card p-6 md:p-8">
              <h2 className="font-display text-2xl font-bold">Wat je direct kunt doen</h2>
              <ul className="mt-5 space-y-4 text-muted-foreground">
                <li><strong className="text-foreground">Gericht zoeken:</strong> gebruik plaats, woningtype, budget, slaapkamers en oppervlakte als filters.</li>
                <li><strong className="text-foreground">Vergelijken:</strong> bekijk vraagprijzen, woningtypes en lokale steekproeven naast het advertentieaanbod.</li>
                <li><strong className="text-foreground">Terugkomen zonder opnieuw te zoeken:</strong> stel een woonmelding in voor jouw zoekselectie.</li>
                <li><strong className="text-foreground">Zelf controleren:</strong> open de oorspronkelijke advertentie voordat je reageert of documenten deelt.</li>
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild><Link to="/woning-zoeken">Start met zoeken</Link></Button>
                <Button asChild variant="outline"><Link to="/woningmarkt">Bekijk woningmarktcijfers</Link></Button>
              </div>
            </article>
          </div>
        </section>

        <section className="py-14 md:py-[72px]">
          <div className="container">
            <h2 className="font-display text-2xl font-semibold text-primary md:text-[1.875rem]">Wat wij toevoegen aan de advertenties</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {valueCards.map(({ icon: Icon, title, description }) => (
                <article key={title} className="rounded-md border border-border bg-card p-6">
                  <Icon className="h-6 w-6 text-accent" aria-hidden="true" />
                  <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-cream-border bg-surface-cream py-14 md:py-[72px]">
          <div className="container grid gap-8 lg:grid-cols-3">
            <article>
              <Database className="h-7 w-7 text-primary" aria-hidden="true" />
              <h2 className="mt-4 font-display text-xl font-bold">Bronnen blijven herkenbaar</h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">Advertenties komen uit partnerfeeds of worden rechtstreeks geplaatst. Op de woningpagina ga je naar de aanbieder voor de actuele advertentie en de volgende stap.</p>
            </article>
            <article>
              <RefreshCw className="h-7 w-7 text-primary" aria-hidden="true" />
              <h2 className="mt-4 font-display text-xl font-bold">Updates zijn geen garantie</h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">Imports controleren het aangesloten aanbod volgens een gepland ritme. Een woning kan tussendoor al zijn verhuurd. Controleer daarom altijd de status bij de aanbieder.</p>
            </article>
            <article>
              <ShieldCheck className="h-7 w-7 text-primary" aria-hidden="true" />
              <h2 className="mt-4 font-display text-xl font-bold">Veilig reageren</h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">Controleer wie de aanbieder is, maak afspraken via de officiële advertentie en betaal nooit alleen op basis van een overzicht op Woonaanbod NL. Wij vragen geen borg of vooruitbetaling.</p>
            </article>
          </div>
        </section>

        <section className="bg-primary text-primary-foreground">
          <div className="container grid gap-8 py-10 md:py-12 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="font-display text-2xl font-semibold text-white md:text-[1.875rem]">Een fout gevonden?</h2>
              <p className="mt-3 leading-relaxed text-primary-foreground/80">Stuur de woninglink en beschrijf wat niet klopt. Ook voor vragen over gegevens, partnerlinks of de werking van de zoekhulp kun je contact opnemen.</p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Button asChild variant="secondary"><Link to="/contact"><Mail className="mr-2 h-4 w-4" /> Naar contact</Link></Button>
              <Button asChild variant="outline" className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"><Link to="/transparantie">Lees onze werkwijze <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
            </div>
          </div>
        </section>

        <section className="py-14 md:py-[72px]">
          <div className="container">
            <h2 className="font-display text-2xl font-semibold text-primary md:text-[1.875rem]">Veelgestelde vragen over onze werkwijze</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {ABOUT_FAQ.map((item) => (
                <article key={item.question} className="rounded-md border border-border bg-card p-6">
                  <h3 className="font-display text-lg font-semibold">{item.question}</h3>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{item.answer}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default About;
