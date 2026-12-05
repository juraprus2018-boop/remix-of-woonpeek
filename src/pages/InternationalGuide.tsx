import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";
import { expatGuides } from "@/lib/internationalContent";
import { InternationalNavigation } from "@/components/international/InternationalNavigation";

export default function InternationalGuide({ slug }: { slug: string }) {
  const guide = expatGuides.find(item => item.slug === slug);
  if (!guide) return null;
  return <div lang="en" className="bg-background text-foreground"><Header /><main>
    <section className="border-b border-border py-8"><div className="container"><Link to="/expat-housing" className="text-sm underline underline-offset-4">Expat housing guide</Link><h1 className="mt-4 font-display text-3xl font-extrabold md:text-4xl">{guide.title}</h1><p className="mt-4 text-muted-foreground">{guide.description}</p><p className="mt-3 text-xs text-muted-foreground">Reviewed 5 December 2026. General guidance, not individual legal or tax advice.</p></div></section>
    <section className="py-10"><div className="container grid gap-x-12 gap-y-8 md:grid-cols-2">{guide.sections.map(section => <div key={section.title}><h2 className="font-display text-xl font-bold">{section.title}</h2><p className="mt-3 leading-relaxed text-muted-foreground">{section.text}</p></div>)}</div></section>
    <section className="border-y border-border bg-card py-8"><div className="container grid gap-8 md:grid-cols-2"><div><h2 className="font-display text-xl font-bold">Sources & further reading</h2><ul className="mt-4 space-y-3">{guide.sources.map(source => <li key={source.url}><a className="text-sm underline underline-offset-4" href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a></li>)}</ul></div><div><h2 className="font-display text-xl font-bold">Find a home for your move</h2><p className="my-4 text-sm text-muted-foreground">Compare current listings, then check requirements and availability with the original advertiser. Responding there may require an account or paid subscription.</p><Button asChild><Link to="/expat-housing">Explore rental cities</Link></Button></div></div></section><InternationalNavigation />
  </main><Footer /></div>;
}