import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PageBanner from "@/components/layout/PageBanner";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import SEOHead from "@/components/seo/SEOHead";
import bannerFaq from "@/assets/banner-faq.jpg";

const FAQ_ITEMS = [
  {
    question: "Wat is Woonaanbod NL?",
    answer: "Woonaanbod NL is een zoek- en vergelijkomgeving voor woningadvertenties. We brengen aanbod uit verschillende bronnen samen en voegen filters, lokale steekproeven en woonmeldingen toe. Wij zijn geen verhuurder en sluiten geen huurovereenkomst af.",
  },
  {
    question: "Heb ik een account nodig om woningen te zoeken?",
    answer: "Nee. Je kunt direct zoeken op plaats en daarna filteren op huur of koop, woningtype, prijs, slaapkamers en oppervlakte. Je kunt ook in gewone taal typen wat je zoekt en de toegepaste filters controleren.",
  },
  {
    question: "Hoe werkt zoeken met AI-hulp?",
    answer: "De zoekhulp leest een vrije zin en zet herkende wensen om naar bestaande filters. Denk aan een appartement in Zwolle met twee slaapkamers en een maximale huur. AI verzint geen woninggegevens. Een wens die niet wordt herkend, moet niet stilletjes als filter worden toegepast.",
  },
  {
    question: "Hoe vaak wordt het woningaanbod bijgewerkt?",
    answer: "Aangesloten feeds worden volgens een gepland ritme geïmporteerd. Nieuwe advertenties verschijnen na een geslaagde update en verdwenen advertenties kunnen op inactief worden gezet. Een woning kan tussendoor al verhuurd zijn, dus controleer de beschikbaarheid altijd bij de aanbieder.",
  },
  {
    question: "Hoe neem ik contact op met de verhuurder of verkoper?",
    answer: "Open de woningpagina en gebruik de reageerknop om naar de oorspronkelijke advertentie te gaan. De aanbieder behandelt je reactie, bezichtiging en verdere correspondentie. Woonaanbod NL heeft geen intern reactieformulier voor woningen.",
  },
  {
    question: "Waarom zie ik soms twee advertenties voor dezelfde woning?",
    answer: "Een woning kan via meerdere aanbieders of feeds worden gedeeld. Onze tellingen gaan daarom over advertenties en niet over gegarandeerd unieke woningen. Vergelijk de gegevens en gebruik de actuele advertentie bij de aanbieder.",
  },
  {
    question: "Wat betekenen de huurcijfers op een stadspagina?",
    answer: "De cijfers komen uit actieve huuradvertenties in die gemeente. Bij de mediaan ligt de middelste vraagprijs in de gebruikte steekproef. Advertenties zonder positieve prijs tellen niet mee voor prijsstatistieken. Het zijn geen gerealiseerde verhuurprijzen en geen landelijke index.",
  },
  {
    question: "Wat gebeurt er als mijn zoekopdracht geen resultaten heeft?",
    answer: "Je kunt filters aanpassen of passende alternatieven in de omgeving bekijken. Bij die alternatieven blijven je belangrijke eisen, zoals je budget en minimaal aantal slaapkamers, behouden. De afstand en de gebruikte selectie worden bij het overzicht uitgelegd.",
  },
  {
    question: "Hoe werkt een woonmelding?",
    answer: "Op de woonmeldingpagina kies je je zoekgebied en andere voorkeuren. Daarna ontvang je e-mail over passend nieuw aanbod volgens de aangegeven werking van die dienst. Je kunt je inschrijving ook weer stoppen.",
  },
  {
    question: "Hoe verdient Woonaanbod NL geld?",
    answer: "Sommige verwijzingen naar aanbieders zijn partnerlinks. Als je zo'n link gebruikt, kunnen wij een vergoeding ontvangen. De aanbieder blijft verantwoordelijk voor zijn eigen prijzen, accounts en reactieprocedure.",
  },
  {
    question: "Hoe geef ik een fout in een advertentie door?",
    answer: "Ga naar de contactpagina en stuur de volledige woninglink met een korte uitleg van de fout. Voor een vraag over beschikbaarheid of een bezichtiging kun je het beste ook rechtstreeks contact opnemen met de aanbieder.",
  },
];

const FAQPage = () => {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SEOHead
        title="Veelgestelde vragen over zoeken en huren | Woonaanbod NL"
        description="Antwoorden over zoeken met AI-hulp, woningfilters, woonmeldingen, dubbele advertenties, huurcijfers en reageren bij de aanbieder."
        canonical="/vragen"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main className="flex-1">
        <PageBanner image={bannerFaq} alt="Veelgestelde vragen">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Veelgestelde vragen" },
            ]}
          />
          <h1 className="mt-4 font-display text-3xl font-bold text-foreground md:text-4xl">
            Veelgestelde vragen
          </h1>
          <p className="mt-2 text-muted-foreground">
            Praktische antwoorden over zoeken, advertenties, huurcijfers en reageren bij de aanbieder
          </p>
        </PageBanner>

        <section className="container py-12">
          <div className="space-y-6">
            {FAQ_ITEMS.map((item, i) => (
              <div key={i} className="rounded-lg border bg-card p-6">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  {item.question}
                </h2>
                <p className="mt-2 leading-relaxed text-muted-foreground">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default FAQPage;
