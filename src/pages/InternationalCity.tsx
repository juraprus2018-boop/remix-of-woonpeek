import { useSuspenseQuery } from "@tanstack/react-query";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { internationalRentalsOptions } from "@/lib/internationalQueries";
import { findInternationalCity, tenantSources } from "@/lib/internationalContent";
import { InternationalNavigation } from "@/components/international/InternationalNavigation";
import InternationalRentalCard from "@/components/properties/InternationalRentalCard";

export default function InternationalCity({ slug }: { slug: string }) {
  const { data } = useSuspenseQuery(internationalRentalsOptions(slug));
  const city = findInternationalCity(slug);
  if (!city) return null;
  const dutchSlug = slug === "the-hague" ? "den-haag" : slug;
  return <div lang="en" className="bg-background text-foreground"><Header /><main>
    <section className="border-b border-border py-8"><div className="container">
      <Link to="/expat-housing" className="text-sm text-muted-foreground underline underline-offset-4">Expat housing in the Netherlands</Link>
      <h1 className="mt-4 font-display text-3xl font-extrabold md:text-4xl">Apartments & houses for rent in {city.name}</h1>
      <p className="mt-3 text-muted-foreground">{city.intro}</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm">
        {data.totalCount > 0 && <p><strong>{data.totalCount.toLocaleString("en-GB")}</strong> active rental advertisements</p>}
        {data.averageRent !== null && <p>Average advertised rent: <strong>€{data.averageRent.toLocaleString("en-GB")} / month</strong> <span className="text-muted-foreground">({data.priceSample.toLocaleString("en-GB")} priced ads)</span></p>}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Source: current active rental advertisements on Woonaanbod NL, not signed tenancy prices. One home may be advertised more than once. This is not an expat-only selection.</p>
    </div></section>
    <section className="py-8"><div className="container">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4"><h2 className="font-display text-2xl font-bold">Current rentals</h2><Button asChild variant="outline"><Link to={`/en/huurwoningen/${dutchSlug}`}>All rentals & filters</Link></Button></div>
      <p className="mb-5 text-sm text-muted-foreground">View & respond opens the original advertiser. An account or paid subscription may be required. Check availability, registration and acceptance criteria there.</p>
      {data.properties.length ? <div className="property-grid">{data.properties.map((property, i) => <InternationalRentalCard key={property.id} property={property} priority={i < 3} />)}</div> : <div className="py-8"><p>No current advertisements found for this city. Compare other cities below.</p><Button asChild className="mt-4"><Link to="/en/huurwoningen">Search rentals in the Netherlands</Link></Button></div>}
    </div></section>
    <section className="border-t border-border py-10"><div className="container grid gap-8 lg:grid-cols-2">
      <div><h2 className="font-display text-2xl font-bold">Planning your move to {city.name}</h2><p className="mt-4 leading-relaxed text-muted-foreground">{city.focus}</p><p className="mt-4 leading-relaxed text-muted-foreground">Before applying, confirm the move-in date, basic rent, service charges and whether the address permits registration. A listing on this overview does not guarantee that the advertiser accepts every applicant from abroad.</p><a href={city.source} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm underline underline-offset-4">Official {city.name} municipality website</a></div>
      <div><h2 className="font-display text-2xl font-bold">Registration & rental checks</h2><p className="mt-4 leading-relaxed text-muted-foreground">Staying longer than four months? Arrange municipal registration within five days of arrival and contact the municipality in advance about appointments and documents. Ask the advertiser whether registration is possible at this address.</p><p className="mt-4 leading-relaxed text-muted-foreground">Do not assume the headline rent includes heating, electricity or furniture. Use a written inventory and keep evidence of any deposit payment.</p><a href={tenantSources.registration} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm underline underline-offset-4">Official registration guidance: NetherlandsWorldwide</a></div>
    </div></section><InternationalNavigation />
  </main><Footer /></div>;
}