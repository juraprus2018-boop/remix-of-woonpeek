import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/seo/SEOHead";
import { Link } from "@/lib/router-compat";
import { ArrowRight, BarChart3, Database, Mail, RefreshCw, Search, ShieldCheck } from "lucide-react";

const Transparantie = () => (
  <div className="min-h-screen flex flex-col bg-background">
    <SEOHead
      title="Transparantie: bronnen, updates en partnerlinks | Woonaanbod NL"
      description="Lees hoe Woonaanbod NL advertenties ontvangt en bijwerkt, hoe huurcijfers worden berekend en waarom dubbele of verouderde advertenties kunnen voorkomen."
      canonical="/transparantie"
    />
    <Header />
    <main className="flex-1">
      <section className="border-b bg-primary text-primary-foreground">
        <div className="container grid gap-8 py-10 md:py-14 lg:grid-cols-2 lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">Transparantie</p>
            <h1 className="mt-3 font-display text-3xl font-extrabold md:text-5xl">Zo komt woningaanbod op Woonaanbod NL</h1>
          </div>
          <p className="text-lg leading-relaxed text-primary-foreground/80">
            Hier lees je wat wij overnemen, wat we zelf berekenen en welke controle je altijd bij de aanbieder moet doen.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container">
          <h2 className="font-display text-2xl font-bold md:text-3xl">Waar advertenties vandaan komen</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <article className="rounded-2xl border bg-card p-6">
              <Database className="h-6 w-6 text-accent" aria-hidden="true" />
              <h3 className="mt-4 font-display text-xl font-semibold">Aangesloten woningplatforms</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">Een groot deel van het aanbod komt via feeds van woningplatforms. We ontvangen daarbij advertentievelden zoals prijs, plaats, adres, woningtype, foto's en beschrijving. Welke velden beschikbaar zijn verschilt per bron.</p>
            </article>
            <article className="rounded-2xl border bg-card p-6">
              <Database className="h-6 w-6 text-accent" aria-hidden="true" />
              <h3 className="mt-4 font-display text-xl font-semibold">Rechtstreeks geplaatste advertenties</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">Een aanbieder kan ook zelf een woning plaatsen en die advertentie later bewerken of deactiveren. Voor beschikbaarheid, voorwaarden en reageren blijft de aanbieder het aanspreekpunt.</p>
            </article>
          </div>
          <p className="mt-6 leading-relaxed text-muted-foreground">Wij zijn niet de verhuurder van deze woningen en treden niet op als makelaar. Woonaanbod NL organiseert het zoeken en vergelijken, maar sluit geen huurovereenkomst af.</p>
        </div>
      </section>

      <section className="border-y bg-muted/30 py-12 md:py-16">
        <div className="container grid gap-10 lg:grid-cols-2">
          <article>
            <RefreshCw className="h-7 w-7 text-primary" aria-hidden="true" />
            <h2 className="mt-4 font-display text-2xl font-bold">Hoe updates werken</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">Aangesloten feeds worden volgens een gepland importritme uitgelezen. Nieuwe advertenties worden toegevoegd, bekende advertenties bijgewerkt en niet meer aangeboden objecten kunnen op inactief worden gezet. Een mislukte of vertraagde bronupdate kan zorgen dat een wijziging later zichtbaar wordt.</p>
            <p className="mt-4 leading-relaxed text-muted-foreground">Daarom is onze status geen garantie dat je nog kunt reageren. Controleer de oorspronkelijke advertentie voordat je tijd of persoonlijke documenten investeert in een reactie.</p>
          </article>
          <article>
            <ShieldCheck className="h-7 w-7 text-primary" aria-hidden="true" />
            <h2 className="mt-4 font-display text-2xl font-bold">Dubbele en ontbrekende gegevens</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">Dezelfde woning kan via meerdere aanbieders binnenkomen. We noemen onze aantallen daarom advertenties en niet unieke woningen. Ook kunnen servicekosten, beschikbaarheid, kamers of oppervlakte ontbreken. We vullen zulke velden niet met geschatte waarden.</p>
            <p className="mt-4 leading-relaxed text-muted-foreground">Zie je een verkeerde prijs, een onjuiste plaats of een woning die offline moet? Stuur de woninglink via de <Link to="/contact" className="text-primary underline underline-offset-4">contactpagina</Link>. Voor een bezichtiging kun je het beste ook de aanbieder benaderen.</p>
          </article>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container grid gap-10 lg:grid-cols-2">
          <article>
            <BarChart3 className="h-7 w-7 text-primary" aria-hidden="true" />
            <h2 className="mt-4 font-display text-2xl font-bold">Hoe we huurcijfers presenteren</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">Stadsrapporten gebruiken actieve huuradvertenties uit de gekozen gemeente. Prijsstatistieken gebruiken alleen advertenties met een positieve prijs. Bij een prijs per vierkante meter is ook een positieve oppervlakte nodig. De mediaan is de middelste waarde in de steekproef en wordt minder door enkele extreme prijzen beïnvloed dan een gemiddelde.</p>
            <p className="mt-4 leading-relaxed text-muted-foreground">Deze cijfers beschrijven het zichtbare vraagaanbod op ons platform. Het zijn geen gerealiseerde verhuurprijzen en geen landelijke huurprijsindex. De steekproefgrootte en eventuele beperkingen staan bij het overzicht.</p>
            <Link to="/woningmarkt" className="mt-5 inline-flex items-center font-semibold text-primary underline underline-offset-4">Bekijk de woningmarktcijfers <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </article>
          <article>
            <Search className="h-7 w-7 text-primary" aria-hidden="true" />
            <h2 className="mt-4 font-display text-2xl font-bold">Wat de zoekhulp met AI doet</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">Bij een vrije zoekopdracht probeert de zoekhulp je woorden om te zetten naar bestaande filters. Een zin over een appartement in Zwolle met twee slaapkamers en een maximale huur kan zo een concrete zoekselectie worden.</p>
            <p className="mt-4 leading-relaxed text-muted-foreground">AI genereert geen woningbeschrijvingen, beschikbaarheid of marktcijfers voor deze pagina's. Niet herkende wensen mogen niet stilletjes als filter worden toegepast. Controleer de zichtbare filters voordat je de resultaten beoordeelt.</p>
            <Link to="/woning-zoeken" className="mt-5 inline-flex items-center font-semibold text-primary underline underline-offset-4">Probeer de zoekhulp <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </article>
        </div>
      </section>

      <section className="border-y bg-muted/30 py-12 md:py-16">
        <div className="container grid gap-8 lg:grid-cols-2">
          <article>
            <h2 className="font-display text-2xl font-bold">Partnerlinks en inkomsten</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">Sommige links naar aanbieders zijn partnerlinks. Wanneer je zo'n link gebruikt, kan Woonaanbod NL een vergoeding ontvangen. We markeren deze verwijzingen in de technische linkgegevens als gesponsord. De aanbieder blijft verantwoordelijk voor zijn eigen website, prijzen, accounts en reactieprocedure.</p>
          </article>
          <article>
            <h2 className="font-display text-2xl font-bold">Privacy en correcties</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">In onze privacyverklaring lees je welke gegevens we verwerken en welke rechten je hebt. Voor inzage, verwijdering of een correctie kun je contact opnemen. Vermeld bij een advertentie altijd de volledige woninglink, zodat duidelijk is welk bericht je bedoelt.</p>
            <div className="mt-5 flex flex-wrap gap-4">
              <Link to="/privacy" className="font-semibold text-primary underline underline-offset-4">Privacyverklaring</Link>
              <Link to="/voorwaarden" className="font-semibold text-primary underline underline-offset-4">Algemene voorwaarden</Link>
            </div>
          </article>
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="container flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold">Een correctie of vraag doorgeven?</h2>
            <p className="mt-2 text-primary-foreground/80">Gebruik de contactpagina en voeg bij een woning de bijbehorende link toe.</p>
          </div>
          <Link to="/contact" className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-accent px-6 font-bold text-accent-foreground"><Mail className="mr-2 h-5 w-5" /> Contact opnemen</Link>
        </div>
      </section>
    </main>
    <Footer />
  </div>
);

export default Transparantie;
