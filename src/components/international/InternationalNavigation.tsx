import { Link } from "@/lib/router-compat";
import { internationalCities, expatGuides } from "@/lib/internationalContent";

export function InternationalNavigation() {
  return <section className="border-t border-border bg-muted/40 py-10"><div className="container grid gap-8 md:grid-cols-2">
    <div><h2 className="font-display text-xl font-bold">Explore rental cities</h2><div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">{internationalCities.map(city => <Link className="text-sm font-semibold underline underline-offset-4" key={city.slug} to={`/expat-housing/${city.slug}`}>{city.name}</Link>)}</div></div>
    <div><h2 className="font-display text-xl font-bold">Before you rent</h2><ul className="mt-4 space-y-3">{expatGuides.map(guide => <li key={guide.slug}><Link className="text-sm underline underline-offset-4" to={`/expat-guide/${guide.slug}`}>{guide.title}</Link></li>)}<li><Link to="/wohnen-niederlande" lang="de" className="text-sm underline underline-offset-4">Wohnung oder WG-Zimmer mieten (Deutsch)</Link></li></ul></div>
  </div></section>;
}