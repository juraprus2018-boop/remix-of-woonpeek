import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { ArrowRight, Bed, Maximize, ExternalLink, Zap } from "lucide-react";
import { WhatsAppIcon, whatsappShareHref } from "@/components/properties/WhatsAppShare";
import { cn } from "@/lib/utils";
import { trackDaisyconClick } from "@/hooks/usePageTracking";
import { normalizeAffiliateUrl } from "@/lib/affiliateUrl";

interface PropertyStickyBarProps {
  propertyId: string;
  shareUrl?: string;
  title: string;
  city: string;
  price: number;
  listingType: string;
  /** Ready-made label such as "3 kamers"; never a guessed bedroom count. */
  roomText?: string | null;
  surfaceArea?: number | null;
  sourceUrl?: string | null;
  sourceSite?: string | null;
  energyLabel?: string | null;
  /** Kept for callers; the bar is always shown. */
  triggerRef?: React.RefObject<HTMLElement | null>;
}

const PropertyStickyBar = ({
  propertyId,
  shareUrl,
  title,
  city,
  price,
  listingType,
  roomText,
  surfaceArea,
  sourceUrl,
  sourceSite,
  energyLabel,
}: PropertyStickyBarProps) => {
  const showEnergyBadge = !!energyLabel && ["D", "E", "F", "G"].includes(energyLabel.toUpperCase());

  const formattedPrice = new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);

  const normalizedSourceUrl = normalizeAffiliateUrl(sourceUrl);

  const handleReact = () => {
    if (normalizedSourceUrl) {
      void trackDaisyconClick(propertyId, normalizedSourceUrl, sourceSite || null).catch(() => {});
    }
  };

  if (!normalizedSourceUrl) return null;

  return (
    <>
    {/* Mobile: always visible at the bottom */}
    <div className="fixed inset-x-0 bottom-0 z-[55] border-t border-border bg-background shadow-[0_-4px_20px_-8px_hsl(var(--foreground)/0.25)] md:hidden">
      <div className="flex items-center gap-3 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="shrink-0">
          <p className="font-display text-xl font-bold leading-none text-primary">{formattedPrice}</p>
          <p className="mt-1 text-xs text-muted-foreground">{listingType === "huur" ? "per maand" : "koopprijs"}</p>
        </div>
        <Button asChild variant="accent" size="lg" className="min-h-12 h-auto min-w-0 flex-1 gap-2 whitespace-normal rounded-lg px-3 text-sm font-bold">
            <a href={normalizedSourceUrl} target="_blank" rel="sponsored noopener noreferrer" onClick={handleReact}>
              Bekijk bij aanbieder <ArrowRight className="h-5 w-5 shrink-0" />
            </a>
        </Button>
      </div>
    </div>
    <div
      className={cn(
        // Always present on desktop too, so the provider button is in view without scrolling.
        "fixed inset-x-0 bottom-0 z-[55] hidden border-t border-border bg-background md:block",
      )}
    >
      <div className="container flex items-center justify-between gap-3 py-2.5 sm:py-3">
        {/* Info: price + features */}
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="truncate font-display text-base font-bold text-foreground sm:text-lg">
              {formattedPrice}
              {listingType === "huur" && (
                <span className="text-xs font-medium text-muted-foreground sm:text-sm"> per maand</span>
              )}
            </span>
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground sm:gap-3 sm:text-sm">
            <span className="truncate font-medium text-foreground/80">{city}</span>
            {roomText && (
              <span className="hidden items-center gap-1 sm:flex">
                <Bed className="h-3.5 w-3.5" />
                {roomText}
              </span>
            )}
            {surfaceArea ? (
              <span className="hidden items-center gap-1 sm:flex">
                <Maximize className="h-3.5 w-3.5" />
                {surfaceArea} m²
              </span>
            ) : null}
          </div>
        </div>

        {/* CTA group */}
        <div className="flex flex-shrink-0 items-center gap-2">
          {showEnergyBadge && (
            <Button
              asChild
              size="sm"
              variant="outline"
              className="hidden gap-1.5 border-amber-500/50 text-amber-700 hover:bg-amber-500/10 md:flex"
              title={`Energielabel ${energyLabel}, bespaar via vergelijker`}
            >
              <Link to="/energie">
                <Zap className="h-3.5 w-3.5" />
                Label {energyLabel} – bespaar
              </Link>
            </Button>
          )}
          <Button
            asChild
            size="sm"
            variant="outline"
            className="gap-1.5 border-[#25D366]/60 text-[#25D366] hover:bg-[#25D366]/10 hover:text-[#25D366]"
            title="Deel deze woning via WhatsApp"
          >
            <a href={whatsappShareHref(title, shareUrl)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Deel</span>
            </a>
          </Button>
          <Button
            asChild
            variant="accent"
            size="sm"
            className="gap-1.5 whitespace-nowrap"
          >
              <a href={normalizedSourceUrl} target="_blank" rel="sponsored noopener noreferrer" onClick={handleReact}>
                <ExternalLink className="h-4 w-4" />
                Bekijk bij aanbieder
              </a>
          </Button>
        </div>
      </div>
    </div>
    </>
  );
};


export default PropertyStickyBar;