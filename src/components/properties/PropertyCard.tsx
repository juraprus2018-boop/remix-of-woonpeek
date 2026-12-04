import { Link } from "@/lib/router-compat";
import {
  Heart,
  MapPin,
  Share2,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToggleFavorite } from "@/hooks/useFavorites";
import { useAuth } from "@/contexts/AuthContext";
import { propertyPath } from "@/lib/propertyUrl";
import { cn } from "@/lib/utils";
import { Database } from "@/integrations/supabase/types";
import propertyPlaceholder from "@/assets/property-placeholder.jpg";
import { optimizeImage, buildSrcSet } from "@/lib/imageOptimization";
import { getStockPropertyImage } from "@/lib/stockImages";
import { useWoonmatch, woonmatchScore } from "@/lib/woonmatch";
import { propertyFacts } from "@/lib/propertyFacts";
import { normalizeAffiliateUrl } from "@/lib/affiliateUrl";
import { trackDaisyconClick } from "@/hooks/usePageTracking";

type Property = Database["public"]["Tables"]["properties"]["Row"];

interface PropertyCardProps {
  property: Property;
  /** Average price for this property type in the same city (used for deal labels) */
  cityAvgPrice?: number;
  /** Optional: user's gross monthly income (for affordability indicator on rentals) */
  userIncome?: number;
  /** When true, the card hints the browser to fetch the image with high priority. */
  priority?: boolean;
  /** Optional overlay on the photo, e.g. a ranking position. */
  rankBadge?: React.ReactNode;
}

const euro = (value: number) =>
  new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);

const PropertyCard = ({ property, cityAvgPrice, userIncome, priority = false, rankBadge }: PropertyCardProps) => {
  const { user } = useAuth();
  const { toggle, isFavorite, isLoading } = useToggleFavorite();
  const woonmatch = useWoonmatch();
  const isPropertyFavorite = isFavorite(property.id);
  const displayTitle = propertyFacts(property).listingTitle;

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (user) toggle(property.id);
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}${propertyPath(property)}`;
    if (navigator.share) {
      navigator.share({ title: displayTitle, url });
    } else {
      navigator.clipboard.writeText(url);
    }
  };

  const hoursAgo = (Date.now() - new Date(property.created_at).getTime()) / (1000 * 60 * 60);
  const isToday = new Date(property.created_at).toDateString() === new Date().toDateString();
  const isNew = hoursAgo < 7 * 24;


  const dealLabel = (() => {
    if (!cityAvgPrice || cityAvgPrice <= 0) return null;
    const diff = (Number(property.price) - cityAvgPrice) / cityAvgPrice;
    if (diff <= -0.15) return "goede-deal";
    if (diff >= 0.15) return "te-duur";
    return null;
  })();

  const match = property.listing_type === "huur" && property.status === "actief"
    ? woonmatchScore(woonmatch, {
        price: Number(property.price),
        bedrooms: property.bedrooms,
        property_type: property.property_type,
        city: property.city,
      })
    : null;

  const requiredIncome = Number(property.price) * 3;
  const fitsBudget =
    property.listing_type === "huur" && userIncome && userIncome > 0
      ? userIncome >= requiredIncome
      : null;

  const heroSrc = property.images?.[0] ?? getStockPropertyImage(property.id);
  const hasOwn = !!property.images?.[0];


  const chips = [
    property.surface_area ? `${property.surface_area} m²` : null,
    property.bedrooms ? `${property.bedrooms} ${property.bedrooms === 1 ? "slaapkamer" : "slaapkamers"}` : null,
  ].filter(Boolean) as string[];
  if (chips.length === 0 && property.property_type) chips.push(property.property_type.charAt(0).toUpperCase() + property.property_type.slice(1));
  const place = [property.street, property.city].filter(Boolean).join(", ");

  return (
    <Link to={propertyPath(property)} className="pc-cell group block h-full" aria-label={displayTitle}>
      <article
        className={cn(
          "relative flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-card transition-shadow duration-200 hover:shadow-card-hover",
          property.status !== "actief" && "opacity-75"
        )}
      >
        {/* Image */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
          <picture>
            {hasOwn && buildSrcSet(heroSrc, [320, 480, 640], 400, 74, "webp") && (
              <source
                type="image/webp"
                srcSet={buildSrcSet(heroSrc, [320, 480, 640], 400, 74, "webp")}
                sizes="(max-width: 640px) 100vw, 400px"
              />
            )}
            <img
              src={hasOwn ? optimizeImage(heroSrc, { width: 640, height: 400, quality: 74 }) : heroSrc}
              alt={`${property.property_type ? property.property_type.charAt(0).toUpperCase() + property.property_type.slice(1) : "Woning"} ${property.listing_type === "koop" ? "te koop" : "te huur"} aan ${[property.street, property.house_number].filter(Boolean).join(" ")}${property.city ? ` in ${property.city}` : ""} - Woonaanbod NL`}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              decoding="async"
              width={640}
              height={400}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              onError={(e) => {
                e.currentTarget.src = propertyPlaceholder;
                e.currentTarget.srcset = "";
              }}
            />
          </picture>

          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {property.status !== "actief" && (
              <Badge variant="destructive" className="rounded-full text-xs capitalize">{property.status}</Badge>
            )}
            {isToday && property.status === "actief" && (
              <Badge className="rounded-full border-0 bg-accent text-xs font-bold text-accent-foreground">Vandaag geplaatst</Badge>
            )}
            {!isToday && isNew && property.status === "actief" && (
              <Badge className="rounded-full border-0 bg-accent text-xs font-bold text-accent-foreground">Nieuw</Badge>
            )}
            {dealLabel === "goede-deal" && (
              <Badge className="rounded-full border-0 bg-success text-xs font-semibold text-success-foreground">Goede deal</Badge>
            )}
            {match !== null && match >= 85 && (
              <Badge className="rounded-full border-0 bg-primary text-xs font-semibold text-primary-foreground">{match}% Woonmatch</Badge>
            )}
          </div>

          {rankBadge && (
            <div className="absolute bottom-3 left-3 z-10">{rankBadge}</div>
          )}

          <div className="absolute right-3 top-3 flex gap-1.5">
            <Button
              size="icon"
              variant="secondary"
              className={cn("h-8 w-8 rounded-full bg-card/95 shadow-sm", isPropertyFavorite && "text-destructive")}
              onClick={user ? handleFavoriteClick : handleShareClick}
              disabled={isLoading}
              aria-label={user ? "Bewaar woning" : "Deel woning"}
            >
              {user ? <Heart className={cn("h-4 w-4", isPropertyFavorite && "fill-current")} /> : <Share2 className="h-4 w-4" />}
            </Button>
          </div>

        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <p className="flex items-baseline gap-2 text-foreground">
            <span className="font-display text-[1.75rem] font-extrabold leading-none tracking-tight">{euro(Number(property.price))}</span>
            {property.listing_type === "huur" && <span className="text-xs text-muted-foreground">per maand</span>}
          </p>
          <h3 className="mt-2 line-clamp-2 font-display text-base font-bold leading-snug text-foreground">{displayTitle}</h3>
          {place && (
            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="line-clamp-1">{place}</span>
            </p>
          )}
          {chips.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {chips.map((c) => (
                <span key={c} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">{c}</span>
              ))}
              {property.listing_type === "huur" && fitsBudget === true && Number(property.price) > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-semibold text-success">
                  <CheckCircle2 className="h-3 w-3" /> Past binnen budget
                </span>
              )}
            </div>
          )}

          <div className="mt-auto pt-4">
            {property.status === "actief" && property.source_url ? (
              <Button
                type="button"
                className="h-12 w-full rounded-xl bg-success text-base font-bold text-success-foreground hover:bg-success/90"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const url = normalizeAffiliateUrl(property.source_url);
                  if (!url) return;
                  void trackDaisyconClick(property.id, url, property.source_site || null).catch(() => {});
                  window.open(url, "_blank", "noopener,noreferrer");
                }}
              >
                Direct reageren
              </Button>
            ) : null}
            <span className="mt-3 block text-center text-sm font-semibold text-foreground underline underline-offset-4 transition-colors group-hover:text-accent">Meer info</span>
          </div>
        </div>
      </article>
    </Link>
  );
};

export default PropertyCard;
