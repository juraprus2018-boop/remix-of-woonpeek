import { ArrowRight, Home, Mail, ShieldCheck } from "lucide-react";
import { Link } from "@/lib/router-compat";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/seo/SEOHead";
import Breadcrumbs from "@/components/seo/Breadcrumbs";

const contactTopics = [
  {
    icon: Home,
    title: "Een advertentie corrigeren",
    description: "Vermeld de volledige woninglink en beschrijf welk gegeven niet klopt. Voeg bij een verwijderverzoek aan wie de advertentie beheert en waarom deze offline moet.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy of persoonsgegevens",
    description: "Geef duidelijk aan om welk verzoek het gaat. Gebruik bij een verzoek over je account bij voorkeur het e-mailadres dat bij dat account hoort.",
  },
  {
    icon: Mail,
    title: "Zoeken, partners of feedback",
    description: "Beschrijf bij een technische vraag welke pagina je gebruikte en wat je deed. Voor een samenwerking is een korte uitleg van je organisatie en voorstel voldoende.",
  },
];

const Contact = () => (
  <div className="flex min-h-screen flex-col bg-background">
    <SEOHead
      title="Contact met Woonaanbod NL | Correcties en vragen"
      description="Neem contact op met Woonaanbod NL over een woningadvertentie, een correctie, privacy, samenwerking of de werking van de zoekhulp."
      canonical="/contact"
    />
    <Header />
    <main className="flex-1">
      <section className="border-b bg-primary text-primary-foreground">
        <div className="container grid gap-8 py-10 md:py-14 lg:grid-cols-2 lg:items-end">
          <div>
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
            <h1 className="mt-5 font-display text-3xl font-extrabold md:text-5xl">Contact met Woonaanbod NL</h1>
            <p className="mt-4 text-lg leading-relaxed text-primary-foreground/80">Voor een correctie, een vraag over je gegevens of feedback over de website kun je ons rechtstreeks e-mailen.</p>
          </div>
          <div className="rounded-2xl bg-primary-foreground/10 p-6">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">Ons e-mailadres</p>
            <a href="mailto:info@woonaanbod-nl.nl" className="mt-3 inline-flex items-center gap-3 break-all font-display text-xl font-bold text-primary-foreground underline underline-offset-4 md:text-2xl">
              <Mail className="h-6 w-6 shrink-0" aria-hidden="true" /> info@woonaanbod-nl.nl
            </a>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container">
          <h2 className="font-display text-2xl font-bold md:text-3xl">Waar kunnen we je mee helpen?</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {contactTopics.map(({ icon: Icon, title, description }) => (
              <article key={title} className="rounded-2xl border bg-card p-6">
                <Icon className="h-6 w-6 text-accent" aria-hidden="true" />
                <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{description}</p>
              </article>
            ))}
          </div>
          <a href="mailto:info@woonaanbod-nl.nl?subject=Vraag%20via%20Woonaanbod%20NL" className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 font-bold text-accent-foreground transition-colors hover:bg-accent/90">
            Stuur een e-mail <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="border-y bg-muted/30 py-12 md:py-16">
        <div className="container grid gap-10 lg:grid-cols-2">
          <article>
            <h2 className="font-display text-2xl font-bold">Contact over een woning of bezichtiging</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">Woonaanbod NL is geen verhuurder en behandelt geen woningreacties. Voor beschikbaarheid, een bezichtiging, huurvoorwaarden of je reactie op een advertentie neem je contact op met de aanbieder via de reageerknop op de woningpagina.</p>
            <p className="mt-4 leading-relaxed text-muted-foreground">Klopt een gegeven op Woonaanbod NL niet of moet een advertentie worden gedeactiveerd? Mail ons dan de woninglink. Een algemene plaatsnaam alleen is niet voldoende om de juiste advertentie te vinden.</p>
          </article>
          <article>
            <h2 className="font-display text-2xl font-bold">Deel gevoelige gegevens bewust</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">Stuur geen kopie van je identiteitsbewijs, bankgegevens, huurcontract of andere documenten die niet nodig zijn voor je vraag. Voor een eerste correctie of technische melding zijn de paginalink en een korte omschrijving meestal voldoende.</p>
            <div className="mt-5 flex flex-wrap gap-4">
              <Link to="/privacy" className="font-semibold text-primary underline underline-offset-4">Lees de privacyverklaring</Link>
              <Link to="/transparantie" className="font-semibold text-primary underline underline-offset-4">Lees hoe wij werken</Link>
            </div>
          </article>
        </div>
      </section>

      <section className="py-12">
        <div className="container flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold">Eerst zelf verder zoeken?</h2>
            <p className="mt-2 text-muted-foreground">Bekijk actuele advertenties, lees de veelgestelde vragen of ontdek hoe onze cijfers worden gemaakt.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/woning-zoeken" className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground">Woningen zoeken</Link>
            <Link to="/vragen" className="inline-flex h-11 items-center rounded-full border px-5 text-sm font-bold">Veelgestelde vragen</Link>
          </div>
        </div>
      </section>
    </main>
    <Footer />
  </div>
);

export default Contact;
