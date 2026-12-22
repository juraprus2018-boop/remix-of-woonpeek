import { roomFact } from "@/lib/roomFacts";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";
import { propertyPath } from "@/lib/propertyUrl";
import { propertyFacts } from "@/lib/propertyFacts";
import { normalizeAffiliateUrl } from "@/lib/affiliateUrl";
import { trackDaisyconClick } from "@/hooks/usePageTracking";
import { optimizeImage } from "@/lib/imageOptimization";
import placeholder from "@/assets/property-placeholder.jpg";

type Property = Database["public"]["Tables"]["properties"]["Row"];

export default function InternationalRentalCard({ property, priority = false }: { property: Property; priority?: boolean }) {
  const title = propertyFacts(property).listingTitle;
  const source = property.source_url ? normalizeAffiliateUrl(property.source_url) : null;
  const photo = property.images?.[0];
  return <article className="pc-cell flex h-full flex-col overflow-hidden rounded-lg bg-card shadow-card">
    <Link to={propertyPath(property)} aria-label={title} className="block aspect-[16/10] overflow-hidden bg-muted">
      <img src={photo ? optimizeImage(photo, { width: 640, height: 400, quality: 74 }) : placeholder}
        alt={`${title}, ${property.city}`} width={640} height={400} loading={priority ? "eager" : "lazy"}
        className="h-full w-full object-cover" onError={event => { event.currentTarget.src = placeholder; }} />
    </Link>
    <div className="flex flex-1 flex-col p-5">
      <p><strong className="font-display text-2xl">{Number(property.price) > 0 ? new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(Number(property.price)) : "Price not supplied"}</strong> {Number(property.price) > 0 && <span className="text-xs text-muted-foreground">/ month</span>}</p>
      <h3 className="mt-2 font-display text-base font-bold"><Link to={propertyPath(property)}>{title}</Link></h3>
      <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-4 w-4" />{property.city}</p>
      <div className="my-4 flex flex-wrap gap-3 text-sm text-muted-foreground">
        {property.surface_area && <span>{property.surface_area} m²</span>}
        {roomFact(property) && <span>{roomFact(property)!.count} {roomFact(property)!.kind === "bedrooms" ? (roomFact(property)!.count === 1 ? "bedroom" : "bedrooms") : (roomFact(property)!.count === 1 ? "room" : "rooms")}</span>}
      </div>
      {source ? <Button asChild className="mt-auto w-full bg-success text-success-foreground hover:bg-success/90">
        <a href={source} target="_blank" rel="sponsored noopener noreferrer" onClick={() => { void trackDaisyconClick(property.id, source, property.source_site).catch(() => {}); }}>View & respond <ArrowUpRight className="h-4 w-4" /></a>
      </Button> : <Button asChild className="mt-auto"><Link to={propertyPath(property)}>View details</Link></Button>}
      <Link to={propertyPath(property)} className="mt-3 text-center text-sm text-muted-foreground underline underline-offset-4">Property details</Link>
    </div>
  </article>;
}