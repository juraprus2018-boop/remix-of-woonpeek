import { Link } from "@/lib/router-compat";
import { Heart, Share2, ArrowRight } from "lucide-react";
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
import { roomLabel } from "@/lib/roomFacts";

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

  // The date is when the listing was added here, not when the advertiser first published it.
  const daysAgo = Math.floor((Date.now() - new Date(property.created_at).getTime()) / (24 * 60 * 60 * 1000));
  const isToday = new Date(property.created_at).toDateString() === new Date().toDateString();
  const addedLabel = isToday ? "Vandaag toegevoegd" : daysAgo <= 1 ? "Gisteren toegevoegd" : daysAgo < 7 ? `${daysAgo} dagen geleden toegevoegd` : null;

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


  const typeLabel = property.property_type ? property.property_type.charAt(0).toUpperCase() + property.property_type.slice(1) : null;
  const specs = [typeLabel, property.surface_area ? `${property.surface_area} m²` : null, roomLabel(property)].filter(Boolean) as string[];
  const street = [(property.street || "").split(",")[0]?.trim(), (property.house_number || "").trim().replace(/^-$/, "")]
    .filter((part) => part && part !== "Onbekend").join(" ");
  const notes = [
    addedLabel,
    dealLabel === "goede-deal" ? "Goede deal" : null,
    match !== null && match >= 85 ? `${match}% Woonmatch` : null,
    property.listing_type === "huur" && fitsBudget === true && Number(property.price) > 0 ? "Past binnen budget" : null,
  ].filter(Boolean) as string[];

  return (
    <Link to={propertyPath(property)} className="pc-cell group block h-full" aria-label={displayTitle}>
      <article
        className={cn(
          "relative flex h-full flex-col overflow-hidden rounded-lg bg-card shadow-card transition-shadow duration-200 hover:shadow-card-hover",
          property.status !== "actief" && "opacity-75"
        )}
      >
        {/* Image */}
        <div className="relative aspect-[3/2] w-full overflow-hidden bg-muted">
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

          {property.status !== "actief" && (
            <Badge variant="destructive" className="absolute left-3 top-3 rounded-md text-xs capitalize">{property.status}</Badge>
          )}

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
        <div className="flex flex-1 flex-col p-4">
          <p className="flex items-baseline gap-1.5 text-foreground">
            <span className="font-display text-2xl font-bold leading-none tracking-tight">{euro(Number(property.price))}</span>
            {property.listing_type === "huur" && <span className="text-xs text-muted-foreground">per maand</span>}
          </p>
          <h3 className="mt-2 line-clamp-1 font-display text-base font-semibold leading-snug text-foreground">{street || displayTitle}</h3>
          {property.city && <p className="line-clamp-1 text-sm text-muted-foreground">{property.city}</p>}
          {specs.length > 0 && <p className="mt-2 line-clamp-1 text-sm text-foreground">{specs.join(" · ")}</p>}
          {notes.length > 0 && <p className="mt-1 line-clamp-1 text-xs text-muted-foreground" suppressHydrationWarning>{notes.join(" · ")}</p>}

          <div className="mt-auto pt-4">
          <span className={cn(
            "inline-flex h-11 w-full items-center justify-center gap-2 rounded-md text-sm font-bold transition-colors",
            property.status === "actief" ? "bg-accent text-accent-foreground group-hover:bg-accent/90" : "border border-border text-foreground",
          )}>
            <span className="sr-only">{displayTitle}: </span>Bekijk woning <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
          </div>
        </div>
      </article>
    </Link>
  );
};

export default PropertyCard;
