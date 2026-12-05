import { Link } from "@/lib/router-compat";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { ArrowRight, MapPin } from "lucide-react";
import { internationalCities, tenantSources } from "@/lib/internationalContent";
import { InternationalNavigation } from "@/components/international/InternationalNavigation";

export default function ExpatHousing() {
  return <div lang="en" className="bg-background text-foreground"><Header /><main>
    <section className="border-b border-border py-8"><div className="container">
      <h1 className="font-display text-3xl font-extrabold md:text-4xl">Expat housing in the Netherlands</h1>
      <p className="mt-4 text-muted-foreground">Find current rental advertisements and prepare your move with practical English guides. Compare cities, check the full costs and contact the original advertiser about availability and viewings.</p>
      <p className="mt-3 text-xs text-muted-foreground">Guidance reviewed 5 December 2026. Listing availability changes independently.</p>
    </div></section>
    <section className="py-8"><div className="container"><h2 className="font-display text-2xl font-bold">Choose your rental city</h2>
      <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{internationalCities.map(city => <div key={city.slug} className="rounded-lg border border-border bg-card p-5">
        <h3 className="flex items-center gap-2 font-display text-xl font-bold"><MapPin className="h-5 w-5 text-accent" />{city.name}</h3><p className="my-4 text-sm leading-relaxed text-muted-foreground">{city.intro}</p>
        <Button asChild variant="outline" className="w-full"><Link to={`/expat-housing/${city.slug}`}>Rentals in {city.name}<ArrowRight className="h-4 w-4" /></Link></Button>
      </div>)}</div>
    </div></section>
    <section className="border-t border-border py-10"><div className="container grid gap-8 md:grid-cols-2">
      <div><h2 className="font-display text-2xl font-bold">Before you apply</h2><p className="mt-4 leading-relaxed text-muted-foreground">Ask what income documents the advertiser accepts, whether you can register at the address and what the basic rent excludes. If you are searching from abroad, arrange a viewing through someone you trust and verify the advertiser before paying.</p><p className="mt-4 leading-relaxed text-muted-foreground">Listings are not automatically suitable for every expat or student. Acceptance, contract terms and viewing options must be checked on the original advertisement. Responding there may require an account or paid subscription.</p></div>
      <div><h2 className="font-display text-2xl font-bold">Arrival & registration</h2><p className="mt-4 leading-relaxed text-muted-foreground">Planning to live in the Netherlands longer than four months? Register with your municipality within five days of arrival. Contact it in advance about appointments and required documents. You receive a BSN after registration if you do not already have one.</p><a className="mt-4 inline-block text-sm underline underline-offset-4" href={tenantSources.registration}>Official registration guidance: NetherlandsWorldwide</a><div className="mt-5"><Button asChild><Link to="/en/woonmelding">Set up a rental alert</Link></Button></div></div>
    </div></section><InternationalNavigation />
  </main><Footer /></div>;
}
