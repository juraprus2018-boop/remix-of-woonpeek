import { scopeFromPath } from "@/lib/propertyLookup";
import { useParams, Link, useLocation, Navigate } from "@/lib/router-compat";
import propertyPlaceholder from "@/assets/property-placeholder.jpg";
import { getStockPropertyImage } from "@/lib/stockImages";
import { optimizeImage } from "@/lib/imageOptimization";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useProperty, useSimilarProperties } from "@/hooks/useProperties";
import { useToggleFavorite } from "@/hooks/useFavorites";
import { useAuth } from "@/contexts/AuthContext";
import { clientOnlyLazy } from "@/lib/clientOnly";
const PropertyMap = clientOnlyLazy(() => import("@/components/properties/PropertyMap"));
import SEOHead from "@/components/seo/SEOHead";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import { BreadcrumbBar } from "@/components/site/PageHeaderBand";
import PropertyCard from "@/components/properties/PropertyCard";
import NearbyAmenities from "@/components/properties/NearbyAmenities";
import PriceHistory from "@/components/properties/PriceHistory";
import CompetitionMeter from "@/components/properties/CompetitionMeter";
import {
  Heart,
  Share2,
  MapPin,
  Bed,
  Bath,
  Maximize,
  Calendar,
  Zap,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Mail,
  ExternalLink,
  Home,
  Copy,
  Camera,
  Search,

  ArrowRight,
  Check,
  Building2,
  Ruler,
  Tag,
  X,
  Lock,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { roomFact, roomLabel } from "@/lib/roomFacts";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";
import { trackDaisyconClick } from "@/hooks/usePageTracking";
import MortgageCalculator from "@/components/properties/MortgageCalculator";
import ChanceEstimator from "@/components/properties/ChanceEstimator";
import AffordabilityWidget from "@/components/properties/AffordabilityWidget";
import NibudBudgetBreakdown from "@/components/properties/NibudBudgetBreakdown";
import EnergyLabelCost from "@/components/properties/EnergyLabelCost";
import TotalMonthlyCosts from "@/components/properties/TotalMonthlyCosts";
import EnergyCompareTeaser from "@/components/energy/EnergyCompareTeaser";
import { cn } from "@/lib/utils";
import HuurzoneTip from "@/components/ads/HuurzoneTip";
import { cityPath } from "@/lib/cities";
import { propertyFacts } from "@/lib/propertyFacts";
import { normalizePropertyDetail } from "@/lib/propertyDetailData";
import { propertySeo } from "@/lib/propertySeo";
import { propertyPath, formatAddress, accommodationType, extractAmenities } from "@/lib/propertyUrl";
import { normalizeAffiliateUrl } from "@/lib/affiliateUrl";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import AdSlot from "@/components/ads/AdSlot";
import PropertyResponseCta from "@/components/properties/PropertyResponseCta";
import PropertyStickyBar from "@/components/properties/PropertyStickyBar";
import { WhatsAppIcon, whatsappShareHref } from "@/components/properties/WhatsAppShare";

const PropertyDetail = () => {
  const { slug, city: cityParam } = useParams<{ slug: string; city?: string }>();
  const { pathname: lookupPath } = useLocation();
  const { data: rawProperty, isLoading } = useProperty(slug || "", scopeFromPath(lookupPath, cityParam));
  const property = rawProperty ? normalizePropertyDetail(rawProperty) : undefined;
  const { data: similarProperties } = useSimilarProperties(
    property?.id || "",
    property?.city || "",
    property?.listing_type || ""
  );
  const { user } = useAuth();
  const { toggle, isFavorite, isLoading: favoriteLoading } = useToggleFavorite();
  const { addProperty } = useRecentlyViewed();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const location = useLocation();
  const galleryRef = useRef<HTMLElement>(null);
  // Pas na laden in de browser bepalen, zodat server- en browserweergave gelijk zijn.
  const [canNativeShare, setCanNativeShare] = useState(false);
  useEffect(() => setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function"), []);

  // Track recently viewed
  useEffect(() => {
    if (property && property.price !== null) {
      addProperty({
        id: property.id,
        slug: property.slug,
        address_slug: (property as any).address_slug,
        title: property.title,
        city: property.city,
        price: property.price,
        listing_type: property.listing_type,
        property_type: property.property_type ?? "",
        image: property.images?.[0] || undefined,
      });
    }
  }, [property?.id]);

  const handleShare = async () => {
    const url = window.location.href;
    const title = property?.title || "Woning op Woonaanbod NL";
    if (navigator.share) {
      try { await navigator.share({ title, url }); } catch {}
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ title: "Link gekopieerd!" });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex flex-1 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
          <Home className="h-12 w-12 text-muted-foreground/40" />
          <h1 className="font-display text-2xl font-bold">Woning niet gevonden</h1>
          <p className="text-muted-foreground">Deze woning bestaat niet of is niet meer beschikbaar.</p>
          <Button asChild><Link to="/woning-zoeken">Terug naar zoeken</Link></Button>
        </main>
        <Footer />
      </div>
    );
  }

  const images = property.images?.length ? property.images : [getStockPropertyImage(property.id)];
  const isPropertyFavorite = isFavorite(property.id);
  const sourceInfo = { source_url: normalizeAffiliateUrl(property.source_url), source_site: property.source_site };
  const trackSource = () => {
    if (!sourceInfo.source_url) return;
    void trackDaisyconClick(property.id, sourceInfo.source_url, sourceInfo.source_site || null).catch(() => {});
  };
  const openSource = () => {
    if (!sourceInfo.source_url) return;
    trackSource();
    window.open(sourceInfo.source_url, "_blank", "noopener,noreferrer");
  };

  const formatPrice = (price: number | null, listingType: string) => {
    if (price === null) return "Prijs niet opgegeven";
    const formatted = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(price);
    return listingType === "huur" ? `${formatted} per maand` : formatted;
  };

  // Teaser zoals huurportalen: na 2 foto's verwijst een vergrendelde dia naar de aanbieder.
  const FREE_PHOTOS = 2;
  const lockPhotos = Boolean(sourceInfo.source_url) && property.status === "actief" && images.length > FREE_PHOTOS;
  const slideCount = lockPhotos ? FREE_PHOTOS + 1 : images.length;
  const isLockSlide = lockPhotos && currentImageIndex >= FREE_PHOTOS;
  const nextImage = () => setCurrentImageIndex((prev) => (prev + 1) % slideCount);
  const prevImage = () => setCurrentImageIndex((prev) => (prev - 1 + slideCount) % slideCount);
  const lockDescription = Boolean(sourceInfo.source_url) && property.status === "actief" && (property.description?.length ?? 0) > 200;

  const citySlugVal = property.city.toLowerCase().replace(/\s+/g, "-");
  const cityLabel = property.city || "Onbekende plaats";
  const cityListingPath = property.city ? `/${property.listing_type === "koop" ? "koopwoningen" : "huurwoningen"}/${citySlugVal}` : "/woning-zoeken";
  const facts = propertyFacts(property);
  const { propertyType, typeLabel } = facts;
  const listingLabel = property.listing_type === "huur" ? "te huur" : "te koop";
  const rooms = roomFact(property);
  const roomText = roomLabel(property);
  const roomHeading = rooms?.kind === "bedrooms" ? "Slaapkamers" : "Kamers";
  // Only for the link to a bedroom filter page: a room total minus the living room.
  const bedroomFilter = rooms ? (rooms.kind === "bedrooms" ? rooms.count : rooms.count - 1) : 0;
  const bedroomsLabel = roomText;
  const surfaceLabel = property.surface_area ? `${property.surface_area} m²` : null;
  const priceFormatted = property.price === null ? "Prijs niet opgegeven" : new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(property.price);

  // Adres (straat + huisnummer) staat voorop: veel mensen zoeken op het exacte adres.
  const streetLine = facts.address;
  const placeLabel = streetLine ? `${streetLine}${property.city ? `, ${property.city}` : ""}` : cityLabel;
  const priceShort = `${priceFormatted}${property.price !== null && property.listing_type === "huur" ? " per maand" : ""}`;

  // Titel en omschrijving komen uit dezelfde regel als de server-head.
  const { title: seoTitle, description: seoDescription } = propertySeo(property as never);

  // H1 en kaarttitel gebruiken dezelfde gegevens, nooit een afwijkende feedtitel.
  const h1Title = facts.listingTitle;

  const canonicalPath = propertyPath(property);
  const canonicalUrl = `https://www.woonaanbod-nl.nl${canonicalPath}`;
  const fullAddress = formatAddress(property);
  const amenities = extractAmenities(property.description);
  const formatDate = (date?: string) => date ? new Date(date).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" }) : "Niet opgegeven";
  const publishedAt = formatDate(property.created_at);
  const lastCheckedAt = formatDate(property.last_checked_at || property.updated_at || property.created_at);
  const availableFrom = facts.availability;
  const statusLabel = property.status === "actief" ? "Beschikbaar" : property.status === "inactief" ? "Verlopen" : property.status;
  const dataRows: Array<{ label: string; value: string }> = [
    { label: "Adres", value: [(property.street || "").split(",")[0].trim(), (property.house_number || "").trim() === "-" ? "" : (property.house_number || "").trim()].filter(Boolean).join(" ") || property.title },
    { label: "Stad", value: cityLabel },
    { label: "Postcode", value: property.postal_code || "Onbekend" },
    ...(property.neighborhood ? [{ label: "Buurt", value: property.neighborhood }] : []),
    { label: "Huur of koop", value: property.listing_type === "huur" ? "Te huur" : "Te koop" },
    { label: property.listing_type === "huur" ? "Huurprijs" : "Vraagprijs", value: formatPrice(property.price, property.listing_type) },
    ...(property.surface_area ? [{ label: "Woonoppervlak", value: `${property.surface_area} m²` }] : []),
    ...(property.surface_area && property.price !== null ? [{ label: "Prijs per m²", value: `€${Math.round(Number(property.price) / property.surface_area).toLocaleString("nl-NL")}` }] : []),
    ...(rooms ? [{ label: roomHeading, value: String(rooms.count) }] : []),
    ...(property.bathrooms ? [{ label: "Badkamers", value: String(property.bathrooms) }] : []),
    { label: "Woningtype", value: typeLabel },
    ...(property.build_year ? [{ label: "Bouwjaar", value: String(property.build_year) }] : []),
    { label: "Energielabel", value: property.energy_label || "Niet opgegeven" },
    { label: "Beschikbaarheid", value: availableFrom },
    { label: "Status", value: statusLabel },
    { label: "Toegevoegd op Woonaanbod NL", value: publishedAt },
    { label: "Laatste controle", value: lastCheckedAt },
    { label: "Aantal foto's", value: String(images.length) },
  ];

  // Geen Product-schema: een woning is geen webshop-product. Google vraagt bij
  // Product/Offer om shippingDetails, hasMerchantReturnPolicy en priceValidUntil.
  // Voor vastgoed gebruiken we uitsluitend RealEstateListing hieronder.


  // ── RealEstateListing schema (Google/Bing rich result voor vastgoed) ──
  const realEstateJsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    "identifier": property.id,
    "inLanguage": "nl-NL",
    "name": h1Title,
    "headline": h1Title,
    "description": property.description || seoDescription,
    "url": canonicalUrl,
    "datePosted": property.created_at,
    "dateModified": (property as any).updated_at || property.created_at,
    "image": property.images?.length ? property.images.slice(0, 10) : undefined,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": streetLine,
      "postalCode": property.postal_code,
      "addressLocality": property.city,
      "addressRegion": property.neighborhood || property.city,
      "addressCountry": "NL",
    },
    ...(property.latitude && property.longitude ? {
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": Number(property.latitude),
        "longitude": Number(property.longitude),
      },
    } : {}),
    ...(property.surface_area ? {
      "floorSize": {
        "@type": "QuantitativeValue",
        "value": property.surface_area,
        "unitCode": "MTK",
      },
    } : {}),
    ...(rooms?.kind === "rooms" ? { "numberOfRooms": rooms.count } : property.rooms ? { "numberOfRooms": property.rooms } : {}),
    "about": {
      "@type": accommodationType(property.property_type),
      "name": fullAddress || property.title,
      "address": {
        "@type": "PostalAddress",
        "streetAddress": [(property.street || "").split(",")[0].trim(), (property.house_number || "").trim() === "-" ? "" : (property.house_number || "").trim()].filter(Boolean).join(" "),
        "postalCode": property.postal_code,
        "addressLocality": property.city,
        "addressCountry": "NL",
      },
      ...(property.surface_area ? { "floorSize": { "@type": "QuantitativeValue", "value": property.surface_area, "unitCode": "MTK" } } : {}),
      ...(rooms?.kind === "bedrooms" ? { "numberOfBedrooms": rooms.count } : {}),
      ...(property.bathrooms ? { "numberOfBathroomsTotal": property.bathrooms } : {}),
      ...(property.build_year ? { "yearBuilt": property.build_year } : {}),
      ...(property.energy_label ? {
        "additionalProperty": [{ "@type": "PropertyValue", "name": "Energielabel", "value": property.energy_label }],
      } : {}),
      ...(amenities.length ? {
        "amenityFeature": amenities.map((a) => ({ "@type": "LocationFeatureSpecification", "name": a, "value": true })),
      } : {}),
    },
    ...(property.bathrooms ? { "numberOfBathroomsTotal": property.bathrooms } : {}),
    ...(property.build_year ? { "yearBuilt": property.build_year } : {}),
    ...(property.price !== null ? { "offers": {
      "@type": "Offer",
      "price": property.price,
      "priceCurrency": "EUR",
      "availability": property.status === "actief"
        ? "https://schema.org/InStock"
        : "https://schema.org/SoldOut",
      "url": canonicalUrl,
      "validFrom": property.created_at,
      "businessFunction": property.listing_type === "huur"
        ? "http://purl.org/goodrelations/v1#LeaseOut"
        : "http://purl.org/goodrelations/v1#Sell",
      "seller": { "@type": "Organization", "name": "Woonaanbod NL" },
      ...((property as any).available_from ? { "availabilityStarts": (property as any).available_from } : {}),
    } } : {}),
  };


  // ── FAQ schema (Google-supported rich result) ──
  const priceLabel = property.listing_type === "huur" ? "huur" : "koop";
  const faqItems = [
    {
      question: `Wat is de ${priceLabel}prijs van ${property.street} ${property.house_number} in ${property.city}?`,
      answer: `De ${priceLabel}prijs van deze ${propertyType} aan ${property.street} ${property.house_number}, ${property.postal_code} ${property.city} is ${formatPrice(property.price, property.listing_type)}.${property.surface_area ? ` De prijs per m² komt neer op €${Math.round(Number(property.price) / property.surface_area).toLocaleString("nl-NL")}.` : ""}`,
    },
    {
      question: `Hoeveel kamers heeft ${property.street} ${property.house_number} in ${property.city}?`,
      answer: `Deze ${propertyType} heeft volgens de advertentie ${roomText ?? "een onbekend aantal kamers"}${property.bathrooms ? " en " + property.bathrooms + " badkamer(s)" : ""}.${property.surface_area ? ` De woonoppervlakte is ${property.surface_area} m².` : ""}`,
    },
    {
      question: `Wat voor type woning is ${property.street} ${property.house_number}?`,
      answer: `Dit is een ${propertyType} die te ${property.listing_type} wordt aangeboden in ${property.city}.${property.energy_label ? ` Het energielabel is ${property.energy_label}.` : ""}${property.build_year ? ` Het bouwjaar is ${property.build_year}.` : ""}`,
    },
    {
      question: `Is ${property.street} ${property.house_number} in ${property.city} nog beschikbaar?`,
      answer: property.status === "actief"
        ? `Ja, deze woning is momenteel actief beschikbaar op Woonaanbod NL. ${property.created_at ? `De advertentie is op ${publishedAt} toegevoegd aan Woonaanbod NL en voor het laatst gecontroleerd op ${lastCheckedAt}.` : ""} Controleer de actuele beschikbaarheid bij de aanbieder.`
        : `Nee, deze woning is momenteel ${property.status}. Bekijk vergelijkbare woningen in ${property.city} op Woonaanbod NL.`,
    },
  ];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqItems.map((faq) => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer,
      },
    })),
  };

  const kenmerken = [
    { icon: Building2, label: "Type", value: typeLabel },
    { icon: Tag, label: "Aanbod", value: `Te ${property.listing_type}` },
    property.surface_area ? { icon: Maximize, label: "Oppervlakte", value: `${property.surface_area} m²` } : null,
    rooms ? { icon: Bed, label: roomHeading, value: String(rooms.count) } : null,
    property.bathrooms ? { icon: Bath, label: "Badkamers", value: String(property.bathrooms) } : null,
    property.build_year ? { icon: Calendar, label: "Bouwjaar", value: String(property.build_year) } : null,
    property.energy_label ? { icon: Zap, label: "Energielabel", value: property.energy_label } : null,
    property.neighborhood ? { icon: MapPin, label: "Buurt", value: property.neighborhood } : null,
  ].filter(Boolean) as { icon: typeof Home; label: string; value: string }[];

  // Oude URL's (/aanbod/[slug]) doorsturen naar de canonieke adres-URL
  // Alleen doorsturen als we nog op een woningadres staan. Tijdens het wegnavigeren
  // (bijv. klik op logo) verandert de locatie al voordat deze pagina sluit; zonder
  // deze check stuurt de pagina de bezoeker direct terug.
  const onPropertyPath = /^\/(?:(?:en|de|fr)\/)?(?:aanbod|huurwoning|koopwoning)\//.test(location.pathname);
  if (onPropertyPath && location.pathname !== canonicalPath) {
    return <Navigate to={`${canonicalPath}${location.search}`} replace />;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        canonical={canonicalPath}
        ogImage={property.images?.length ? property.images[0] : undefined}
        ogType="website"
        geoPlacename={property.city || undefined}
        geoPosition={property.latitude && property.longitude ? { lat: Number(property.latitude), lng: Number(property.longitude) } : undefined}
      />
      
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(realEstateJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <Header />

      {property.price !== null && <PropertyStickyBar
        propertyId={property.id}
        shareUrl={`https://www.woonaanbod-nl.nl${canonicalPath}`}
        title={property.title}
        city={property.city}
        price={Number(property.price)}
        listingType={property.listing_type}
        roomText={roomText}
        surfaceArea={property.surface_area}
        sourceUrl={sourceInfo.source_url}
        sourceSite={sourceInfo.source_site}
        energyLabel={property.energy_label}
        triggerRef={galleryRef}
      />}

      <main className="flex-1">
        {/* ── Inactive Banner ── */}
        {property.status !== "actief" && (
          <div className="bg-destructive/10 border-b border-destructive/20">
            <div className="mx-auto max-w-screen-xl px-4 py-3 text-center">
              <p className="text-sm font-medium text-destructive">
                {property.status === "verhuurd" && "⚠️ Deze woning is verhuurd en niet meer beschikbaar."}
                {property.status === "verkocht" && "⚠️ Deze woning is verkocht en niet meer beschikbaar."}
                {property.status === "inactief" && "⚠️ Deze woning is niet meer beschikbaar. Mogelijk is deze al verhuurd of van de markt gehaald."}
              </p>
              <Link to="/woning-zoeken" className="mt-1 inline-block text-sm font-semibold text-primary underline underline-offset-2 hover:text-primary/80">
                Bekijk vergelijkbare woningen →
              </Link>
            </div>
          </div>
        )}

        <BreadcrumbBar action={
          <Link
            to={cityListingPath}
            onClick={(event) => {
              // Terug in de geschiedenis behoudt de gekozen filters en de scrollpositie van het overzicht.
              const index = Number((window.history.state as { __TSR_index?: number } | null)?.__TSR_index ?? 0);
              if (index > 0) { event.preventDefault(); window.history.back(); }
            }}
          >
            <span aria-hidden="true">&larr;</span> Terug naar zoekresultaten
          </Link>
        }>
          <Breadcrumbs items={[
            { label: "Home", href: "/" },
            { label: cityLabel, href: cityListingPath },
            { label: streetLine || property.title },
          ]} />
        </BreadcrumbBar>

        {/* ── Photo Gallery ── */}
        <section ref={galleryRef} className="border-b border-cream-border bg-surface-cream py-6 md:py-7">
          <div className="container">
            {images.length > 1 ? (
              <div className="grid gap-3 lg:grid-cols-3">
                {/* Hoofdfoto */}
                <button
                  type="button"
                  onClick={() => { setLightboxOpen(true); setCurrentImageIndex(0); }}
                  className="group relative col-span-1 overflow-hidden rounded-lg border border-primary/10 bg-muted shadow-md lg:col-span-2"
                >
                  <span className="absolute left-[18px] top-[18px] z-[1] rounded-sm bg-primary/90 px-3.5 py-1.5 text-[0.8125rem] font-semibold capitalize text-primary-foreground">{typeLabel}</span>
                  <span className="absolute bottom-4 right-[18px] z-[1] rounded-sm bg-night/80 px-3 py-1.5 text-[0.78rem] font-medium text-white">Foto via oorspronkelijke aanbieder</span>
                  <img
                    src={optimizeImage(images[0], { width: 1600, quality: 86 })}
                    alt={`${typeLabel} ${listingLabel}: ${[property.street, property.house_number].filter(Boolean).join(" ") || property.title}${property.city ? `, ${property.city}` : ""} - hoofdfoto`}
                    width={1600}
                    height={960}
                    fetchPriority="high"
                    loading="eager"
                    decoding="async"
                    className="h-[260px] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] sm:h-[340px] lg:h-[400px]"
                    onError={(e) => { e.currentTarget.src = propertyPlaceholder; }}
                  />
                </button>

                {/* Twee thumbnails rechts */}
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
                  {[1, 2].map((idx) => {
                    const img = images[idx] ?? images[0];
                    const isLast = idx === 2;
                    const remaining = lockPhotos ? images.length - FREE_PHOTOS : images.length - 3;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => { if (isLast && lockPhotos) { openSource(); return; } setLightboxOpen(true); setCurrentImageIndex(images[idx] ? idx : 0); }}
                        className="group relative overflow-hidden rounded-lg border border-primary/10 bg-muted shadow-sm"
                      >
                        <img
                          src={optimizeImage(img, { width: 900, quality: 82 })}
                          alt={`Foto ${idx + 1} van ${images.length} - ${[property.street, property.house_number].filter(Boolean).join(" ") || property.title}${property.city ? `, ${property.city}` : ""} (${typeLabel} ${listingLabel})`}
                          width={900}
                          height={540}
                          loading="eager"
                          decoding="async"
                          className="h-[125px] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] sm:h-[164px] lg:h-[194px]"
                          onError={(e) => { e.currentTarget.src = propertyPlaceholder; }}
                        />
                        {isLast && lockPhotos && (
                          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/60 p-2 text-center backdrop-blur-md">
                            <Lock className="h-5 w-5 text-foreground" />
                            <span className="text-xs font-bold text-foreground sm:text-sm">Nog {remaining} foto's</span>
                            <span className="rounded-md bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground sm:text-sm">Alle foto's & reageren</span>
                          </span>
                        )}
                        {isLast && remaining > 0 && !lockPhotos && (
                          <span className="absolute inset-0 flex items-center justify-center gap-2 bg-foreground/55 text-lg font-bold text-background backdrop-blur-[1px]">
                            <Search className="h-5 w-5" />
                            +{remaining}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => { setLightboxOpen(true); setCurrentImageIndex(0); }}
                className="group relative block w-full overflow-hidden rounded-2xl border border-border"
              >
                <img
                  src={optimizeImage(images[0], { width: 1920, quality: 88 })}
                  alt={`${typeLabel} ${listingLabel}: ${[property.street, property.house_number].filter(Boolean).join(" ") || property.title}${property.city ? `, ${property.city}` : ""}`}
                  width={1920}
                  height={1080}
                  fetchPriority="high"
                  loading="eager"
                  decoding="async"
                  className="h-[260px] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] sm:h-[380px] lg:h-[400px]"
                  onError={(e) => { e.currentTarget.src = propertyPlaceholder; }}
                />
              </button>
            )}
          </div>
        </section>


        {/* Lightbox */}
        <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
          <DialogContent className="max-w-5xl border-0 bg-black/95 p-0 [&>button:last-child]:hidden">
            {/* Explicit close button – always visible on dark bg */}
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute right-3 top-3 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-colors hover:bg-white/40"
              aria-label="Sluiten"
            >
              <X className="h-5 w-5" />
            </button>
            <DialogHeader className="sr-only">
              <DialogTitle>Foto's van {property.title}</DialogTitle>
              <DialogDescription>Bekijk alle foto's</DialogDescription>
            </DialogHeader>
            <div className="relative flex items-center justify-center" style={{ minHeight: "70vh" }}>
              {isLockSlide ? (
                <div className="relative flex h-[70vh] w-full items-center justify-center overflow-hidden">
                  <img src={images[FREE_PHOTOS]} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl" />
                  <div className="relative mx-4 max-w-sm rounded-2xl bg-background p-6 text-center shadow-xl">
                    <Lock className="mx-auto mb-3 h-6 w-6 text-foreground" />
                    <p className="font-display text-lg font-bold text-foreground">Nog {images.length - FREE_PHOTOS} foto's van deze woning</p>
                    <p className="mt-1 text-sm text-muted-foreground">Bekijk de originele advertentie met alle foto's en reactiemogelijkheden.</p>
                    <Button variant="accent" className="mt-4 h-auto min-h-11 w-full whitespace-normal rounded-full font-bold" onClick={openSource}>
                      Bekijk alle foto's <ExternalLink className="ml-2 h-4 w-4 shrink-0" />
                    </Button>
                  </div>
                </div>
              ) : (
              <img
                src={images[currentImageIndex]}
                alt={`Foto ${currentImageIndex + 1} van ${images.length} - ${[property.street, property.house_number].filter(Boolean).join(" ") || property.title}${property.city ? `, ${property.city}` : ""}`}
                className="max-h-[80vh] max-w-full object-contain"
                onError={(e) => { e.currentTarget.src = propertyPlaceholder; }}
              />
              )}
              {images.length > 1 && (
                <>
                  <Button variant="secondary" size="icon" className="absolute left-4 top-1/2 -translate-y-1/2" onClick={(e) => { e.stopPropagation(); prevImage(); }}>
                    <ChevronLeft className="h-5 w-5" />
                  </Button>
                  <Button variant="secondary" size="icon" className="absolute right-4 top-1/2 -translate-y-1/2" onClick={(e) => { e.stopPropagation(); nextImage(); }}>
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-background/80 px-4 py-1.5 text-sm font-medium text-foreground">
                    {Math.min(currentImageIndex + 1, images.length)} / {images.length}
                  </div>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-1 overflow-x-auto bg-black p-2">
                {(lockPhotos ? images.slice(0, FREE_PHOTOS + 1) : images).map((img, i) => (
                  <button key={i} onClick={() => setCurrentImageIndex(i)} className={cn("relative h-16 w-20 shrink-0 overflow-hidden rounded transition-all", i === currentImageIndex ? "ring-2 ring-primary" : "opacity-50 hover:opacity-80")}>
                    <img src={img} alt={`Miniatuur foto ${i + 1} - ${[property.street, property.house_number].filter(Boolean).join(" ") || property.title}${property.city ? `, ${property.city}` : ""}`} loading="lazy" width={80} height={64} className={cn("h-full w-full object-cover", lockPhotos && i >= FREE_PHOTOS && "blur-sm")} onError={(e) => { e.currentTarget.src = propertyPlaceholder; }} />
                    {lockPhotos && i >= FREE_PHOTOS && <Lock className="absolute inset-0 m-auto h-5 w-5 text-white" />}
                  </button>
                ))}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* ── Main Content ── */}
        <div className="container pb-14 pt-8 lg:pb-[68px] lg:pt-10">
          {/* Status banners */}
          {property.status === "inactief" && (
            <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950/30">
              <p className="text-sm font-medium text-amber-800 dark:text-amber-200">⚠️ Deze woning is verlopen. Het aanbod is niet meer beschikbaar.</p>
              <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                Verlopen sinds {formatDate(property.updated_at)}
              </p>
            </div>
          )}
          {(property.status === "verkocht" || property.status === "verhuurd") && (
            <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950/30">
              <p className="text-sm font-medium text-amber-800 dark:text-amber-200">⚠️ Deze woning is {property.status}.</p>
            </div>
          )}

          <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1fr)_375px] lg:gap-10">
            {/* ── Left Column ── */}
            <div className="min-w-0 space-y-9 overflow-hidden">
              {/* Title + price + quick stats */}
              <div className="border-b border-border pb-6">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge variant="secondary" className="capitalize">{property.listing_type === "huur" ? "Te huur" : "Te koop"}</Badge>
                  <Badge variant="outline" className="capitalize">{typeLabel}</Badge>
                </div>
                <h1 className="font-display text-2xl font-semibold leading-tight text-primary md:text-[2rem]">
                  {h1Title}
                </h1>
                <div className="mt-2 flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span>{fullAddress}</span>
                </div>
                <p className="mt-3 font-display text-[1.75rem] font-semibold text-primary lg:hidden">
                  {formatPrice(property.price, property.listing_type)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{availableFrom} · Laatst gecontroleerd op {lastCheckedAt}</p>

                {/* Quick stats row */}
                <div className="mt-4 flex flex-wrap gap-4 text-sm">
                  {property.surface_area && (
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Maximize className="h-4 w-4" />
                      <span className="font-medium text-foreground">{property.surface_area} m²</span>
                    </div>
                  )}
                  {roomText && (
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Bed className="h-4 w-4" />
                      <span className="font-medium text-foreground">{roomText}</span>
                    </div>
                  )}
                  {property.bathrooms && (
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Bath className="h-4 w-4" />
                      <span className="font-medium text-foreground">{property.bathrooms} badkamers</span>
                    </div>
                  )}
                  {property.energy_label && (
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Zap className="h-4 w-4" />
                      <span className="font-medium text-foreground">Label {property.energy_label}</span>
                    </div>
                  )}
                </div>
              </div>

              {sourceInfo.source_url && property.status === "actief" && (
                <div className="rounded-lg border border-input bg-card p-5 shadow-sm lg:hidden">
                  <PropertyResponseCta url={sourceInfo.source_url} onClick={trackSource} />
                </div>
              )}

              {/* Action row */}
              <div className="flex flex-wrap gap-2 border-y py-3">
                {user && (
                  <Button variant="ghost" size="sm" className={cn(isPropertyFavorite && "text-red-500")} onClick={() => toggle(property.id)} disabled={favoriteLoading}>
                    <Heart className={cn("mr-1.5 h-4 w-4", isPropertyFavorite && "fill-current")} />
                    {isPropertyFavorite ? "Opgeslagen" : "Opslaan"}
                  </Button>
                )}
                <Button variant="ghost" size="sm" className="text-[#25D366] hover:bg-[#25D366]/10" asChild>
                  <a href={whatsappShareHref(property.title, `https://www.woonaanbod-nl.nl${canonicalPath}`)} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon className="mr-1.5 h-4 w-4" /> WhatsApp
                  </a>
                </Button>
                {canNativeShare ? (
                  <Button variant="ghost" size="sm" onClick={handleShare}>
                    <Share2 className="mr-1.5 h-4 w-4" /> Delen
                  </Button>
                ) : (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="ghost" size="sm"><Share2 className="mr-1.5 h-4 w-4" /> Delen</Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-48 p-2">
                      <div className="flex flex-col gap-1">
                        <Button variant="ghost" size="sm" className="justify-start" onClick={copyLink}><Copy className="mr-2 h-4 w-4" /> Link kopiëren</Button>
                        <Button variant="ghost" size="sm" className="justify-start" asChild>
                          <a href={`mailto:?subject=${encodeURIComponent(property.title)}&body=${encodeURIComponent(`https://www.woonaanbod-nl.nl${canonicalPath}`)}`}><Mail className="mr-2 h-4 w-4" /> E-mail</a>
                        </Button>
                      </div>
                    </PopoverContent>
                  </Popover>
                )}
              </div>

              {/* ── Description ── */}
              <section aria-label="Woning in het kort">
                <h2 className="detail-h2">Deze woning in het kort</h2>
                <p className="leading-relaxed text-muted-foreground">{facts.summary}</p>

              </section>
              <section>
                <h2 className="detail-h2">
                  Beschrijving
                </h2>
                {property.description ? (
                  <div>
                    {/* Volledige tekst blijft in de HTML voor zoekmachines; bezoekers zien een ingekorte versie. */}
                    <div className={cn("relative whitespace-pre-wrap leading-relaxed text-muted-foreground", lockDescription && "max-h-24 overflow-hidden")}>
                      {property.description.replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;/gi, "'")}
                      {lockDescription && (
                        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-background to-transparent" />
                      )}
                    </div>
                    {lockDescription && (
                      <div className="relative z-10 mx-auto -mt-4 max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-lg">
                        <p className="font-display text-lg font-bold text-foreground">Past deze woning bij jou?</p>
                        <p className="mt-1 text-sm text-muted-foreground">Bekijk alle details en ontdek hoe je op deze woning kunt reageren.</p>
                        <ul className="mx-auto mt-4 w-fit space-y-2 text-left text-sm text-foreground">
                          <li className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-accent" /> Lees de volledige beschrijving</li>
                          <li className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-accent" /> Bekijk alle {images.length > 1 ? `${images.length} ` : ""}foto's</li>
                          <li className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-accent" /> Bekijk hoe je een bezichtiging aanvraagt</li>
                        </ul>
                        <Button asChild variant="accent" className="mt-5 h-auto min-h-11 w-full whitespace-normal rounded-lg font-bold">
                          <a href={sourceInfo.source_url || undefined} target="_blank" rel="sponsored noopener noreferrer" onClick={trackSource}>
                            Alle details & reageren <ExternalLink className="ml-2 h-4 w-4 shrink-0" />
                          </a>
                        </Button>
                        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Je reageert via de originele advertentie. Bekijk daar de reactiemogelijkheden en voorwaarden.</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed p-6 text-center">
                    <Home className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" />
                    <p className="text-sm font-medium text-muted-foreground">
                      Er is nog geen beschrijving beschikbaar voor deze woning.
                    </p>
                    {sourceInfo.source_url && (
                      <p className="mt-2 text-xs text-muted-foreground/70">
                        Bekijk de originele advertentie voor meer informatie.
                      </p>
                    )}
                  </div>
                )}
              </section>

              {/* ── Kenmerken ── */}
              <section>
                <h2 className="detail-h2">Kernpunten van deze woning</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {kenmerken.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex flex-col items-center gap-2 rounded-md border border-border bg-card p-4 text-center">
                      <div className="flex h-[42px] w-[42px] items-center justify-center rounded-md bg-accent-soft text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</span>
                      <span className="text-sm font-semibold text-primary">{value}</span>
                    </div>
                  ))}
                </div>
              </section>


              {/* ── Woninggegevens (machineleesbaar + zichtbaar) ── */}
              <section id="woninggegevens">
                <h2 className="detail-h2">Woninggegevens</h2>
                <div className="overflow-hidden rounded-md border border-border">
                  <table className="w-full text-left text-[0.9375rem]">
                    <tbody>
                      {dataRows.map((row, i) => (
                        <tr key={row.label} className={cn("border-b border-border last:border-0", i % 2 === 0 && "bg-surface-subtle")}>
                          <th scope="row" className="w-[42%] px-4 py-[13px] font-medium text-muted-foreground">{row.label}</th>
                          <td className="px-4 py-[13px] font-semibold text-primary">{row.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {amenities.length > 0 && (
                  <div className="mt-4">
                    <h3 className="mb-2 font-display text-base font-bold">Voorzieningen</h3>
                    <ul className="flex flex-wrap gap-2">
                      {amenities.map((a) => (
                        <li key={a} className="rounded-sm border border-border bg-card px-3 py-1 text-sm font-medium">{a}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>

              {/* Alleen de werkelijk geregistreerde totale weergaven. */}
              <CompetitionMeter viewsCount={property.views_count || 0} />
              <PriceHistory propertyId={property.id} perMonth={property.listing_type === "huur"} />

              {/* ── Map + Address ── */}
              {property.latitude && property.longitude && (
                <section>
                  <h2 className="detail-h2">Adres & locatie</h2>
                  <div className="overflow-hidden rounded-md border border-cream-border">
                    <div className="flex flex-col gap-3 border-b border-cream-border bg-surface-cream p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-accent-soft text-primary">
                          <MapPin className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-display text-base font-bold leading-tight">
                            {property.street} {property.house_number}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {property.postal_code} {property.city}
                            {property.neighborhood ? ` • ${property.neighborhood}` : ""}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" className="bg-card" asChild>
                          <a
                            href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${property.latitude},${property.longitude}&heading=0&pitch=0&fov=90`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Camera className="mr-1.5 h-4 w-4" /> Street View
                          </a>
                        </Button>
                        <Button variant="outline" size="sm" className="bg-card" asChild>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${property.latitude},${property.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <MapPin className="mr-1.5 h-4 w-4" /> Routebeschrijving
                          </a>
                        </Button>
                      </div>
                    </div>
                    <div className="h-[350px]">
                      <PropertyMap
                        latitude={Number(property.latitude)}
                        longitude={Number(property.longitude)}
                        title={property.title}
                      />
                    </div>
                  </div>
                </section>
              )}

              {/* ── Nearby Amenities ── */}
              {property.latitude && property.longitude && (
                <NearbyAmenities
                  latitude={Number(property.latitude)}
                  longitude={Number(property.longitude)}
                  city={property.city}
                />
              )}


              {/* ── Meer woningen in [stad] ── */}
              {property.city && <section className="rounded-md border border-border bg-surface-subtle p-6">
                <h2 className="detail-h2">
                  Meer woningen in {property.city}
                </h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Bekijk alle beschikbare huurwoningen en koopwoningen in {property.city} en omgeving.
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Link to={cityPath(property.city)} className="rounded-lg border bg-card px-4 py-3 text-sm font-medium text-foreground transition-shadow hover:shadow-md hover:text-primary">
                    Alle woningen in {property.city}
                  </Link>
                  <Link to={`/huurwoningen/${citySlugVal}`} className="rounded-lg border bg-card px-4 py-3 text-sm font-medium text-foreground transition-shadow hover:shadow-md hover:text-primary">
                    Huurwoningen in {property.city}
                  </Link>
                  <Link to={`/koopwoningen/${citySlugVal}`} className="rounded-lg border bg-card px-4 py-3 text-sm font-medium text-foreground transition-shadow hover:shadow-md hover:text-primary">
                    Koopwoningen in {property.city}
                  </Link>
                  <Link to={`/huurwoningen/${citySlugVal}/appartement`} className="rounded-lg border bg-card px-4 py-3 text-sm font-medium text-foreground transition-shadow hover:shadow-md hover:text-primary">
                    Appartementen in {property.city}
                  </Link>
                  <Link to={`/huurwoningen/${citySlugVal}/onder-1000`} className="rounded-lg border bg-card px-4 py-3 text-sm font-medium text-foreground transition-shadow hover:shadow-md hover:text-primary">
                    Woningen onder €1.000
                  </Link>
                  {bedroomFilter >= 1 && bedroomFilter <= 3 && (
                    <Link to={`/huurwoningen/${citySlugVal}/${bedroomFilter}-slaapkamers`} className="rounded-lg border bg-card px-4 py-3 text-sm font-medium text-foreground transition-shadow hover:shadow-md hover:text-primary">
                      Vanaf {bedroomFilter} {bedroomFilter === 1 ? "slaapkamer" : "slaapkamers"} in {property.city}
                    </Link>
                  )}
                </div>
              </section>}

              {/* ── Over wonen in [stad] ── */}
              {property.city && <section className="rounded-md border border-border bg-surface-subtle p-6">
                <h2 className="detail-h2">
                  Over wonen in {property.city}
                </h2>
                <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                  <p>
                    {property.city} biedt een divers woningaanbod, van appartementen en studio's tot ruime eengezinswoningen. 
                    Of je nu op zoek bent naar een huurwoning of koopwoning in {property.city}, Woonaanbod NL helpt je om het 
                    actuele aanbod overzichtelijk te vergelijken.
                  </p>
                  <p>
                    Bekijk alle beschikbare woningen in {property.city} en ontdek welke buurt het beste bij jou past. 
                    Stel een dagelijkse alert in om als eerste op de hoogte te zijn van nieuwe woningen.
                  </p>
                </div>
              </section>}
            </div>

            {/* ── Sidebar ── */}
            <div className="min-w-0">
              <div className="sticky top-24 space-y-4">
                {/* Price + CTA Card */}
                <Card className="overflow-hidden rounded-lg border border-input shadow-md">
                  <div className="bg-primary px-[26px] py-[22px] text-primary-foreground">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-[0.06em] text-[#B4C2D8]">
                      {property.listing_type === "huur" ? "Huurprijs" : "Koopprijs"}
                    </p>
                    <p className="font-display text-[1.875rem] font-semibold leading-[1.15] text-white">
                      {formatPrice(property.price, property.listing_type)}
                    </p>
                  </div>
                  <CardContent className="space-y-5 px-[26px] pb-[26px] pt-[22px]">
                    {/* Kerngegevens: alleen wat de aanbieder heeft opgegeven */}
                    {(() => {
                      const specs = [
                        property.surface_area ? { value: `${property.surface_area} m²`, label: "Oppervlakte" } : null,
                        rooms ? { value: String(rooms.count), label: roomHeading } : null,
                        typeLabel ? { value: typeLabel, label: "Type" } : null,
                        property.bathrooms ? { value: String(property.bathrooms), label: "Badkamers" } : null,
                        property.build_year ? { value: String(property.build_year), label: "Bouwjaar" } : null,
                      ].filter((item): item is { value: string; label: string } => item !== null).slice(0, 3);
                      return specs.length > 0 ? (
                        <dl className="grid gap-2.5 border-b border-border pb-[18px] text-center" style={{ gridTemplateColumns: `repeat(${specs.length}, minmax(0, 1fr))` }}>
                          {specs.map((item) => (
                            <div key={item.label} className="min-w-0">
                              <dd className="truncate text-[0.9375rem] font-semibold capitalize text-primary">{item.value}</dd>
                              <dt className="mt-0.5 text-xs text-muted-foreground">{item.label}</dt>
                            </div>
                          ))}
                        </dl>
                      ) : null;
                    })()}

                    {/* Primary CTA */}
                    {sourceInfo.source_url && (
                      <PropertyResponseCta url={sourceInfo.source_url} onClick={trackSource} />
                    )}

                    {/* WhatsApp share */}
                    <Button
                      asChild
                      variant="outline"
                      size="lg"
                      className="w-full gap-2 border-[#25D366]/60 text-[#25D366] hover:bg-[#25D366]/10 hover:text-[#25D366]"
                    >
                      <a href={whatsappShareHref(property.title, `https://www.woonaanbod-nl.nl${canonicalPath}`)} target="_blank" rel="noopener noreferrer">
                        <WhatsAppIcon className="h-5 w-5" />
                        Deel met vrienden
                      </a>
                    </Button>

                  </CardContent>
                </Card>

                {sourceInfo.source_url && property.price !== null && property.listing_type === "huur" && (
                  <ChanceEstimator price={Number(property.price)} city={property.city} />
                )}
                <AdSlot slotKey="property_detail" className="my-0" advertiser={property.source_site} />
                {property.listing_type === "huur" && (
                  <HuurzoneTip
                    title={`Meer huurwoningen in ${property.city}?`}
                    text={`Bij partner Huurzone vind je nog meer particuliere huurwoningen in ${property.city}. Met een gratis account reageer je direct.`}
                    buttonText={`Bekijk huurwoningen in ${property.city}`}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Similar Properties ── */}
        {similarProperties && similarProperties.length > 0 && (
          <section className="border-y border-border bg-surface-subtle py-12 lg:py-[72px]">
            <div className="container">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="section-eyebrow mb-2">Meer aanbod</span>
                  <h2 className="font-display text-2xl font-semibold text-primary md:text-[1.875rem]">
                    Meer {property.listing_type === "huur" ? "huurwoningen" : "koopwoningen"} in {property.city}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Andere actuele woningen in dezelfde plaats.
                  </p>
                </div>
                <Button asChild variant="outline" size="sm" className="bg-card">
                  <Link to={cityPath(property.city)}>
                    Bekijk alles
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="property-grid">
                {similarProperties.map((p) => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── Mortgage Calculator for koop ── */}
        {property.price !== null && property.listing_type === "koop" && (
          <section className="border-t py-12">
            <div className="container grid gap-6 lg:grid-cols-2">
              <AffordabilityWidget price={property.price} listingType="koop" />
              <MortgageCalculator propertyPrice={property.price} />
            </div>
            <div className="container mt-6">
              <NibudBudgetBreakdown
                monthlyHousingCost={Math.round((property.price * 0.045) / 12 + 250)}
                listingType="koop"
                city={property.city}
              />
            </div>
          </section>
        )}

        {/* ── Budget-indicatie voor huur ── */}
        {property.price !== null && property.listing_type === "huur" && (
          <section className="border-t py-12">
            <div className="container">
              <NibudBudgetBreakdown
                monthlyHousingCost={property.price}
                listingType="huur"
                city={property.city}
              />
            </div>
          </section>
        )}


        {/* ── Totale maandlasten calculator ── */}
        {property.price !== null && <section className="border-t py-10">
          <div className="container">
            <TotalMonthlyCosts
              basePrice={property.price}
              listingType={property.listing_type}
              energyLabel={property.energy_label}
              surfaceArea={property.surface_area}
              bedrooms={property.bedrooms}
              city={property.city}
              propertyId={property.id}
            />
          </div>
        </section>}

        {/* ── Energie vergelijken ── */}
        <section className="border-t py-10">
          <div className="container space-y-6">
            <EnergyLabelCost
              energyLabel={property.energy_label}
              surfaceArea={property.surface_area}
              city={property.city}
            />
            <EnergyCompareTeaser variant="property" context={property.city} />
          </div>
        </section>



        {/* ── FAQ Section ── */}
        <section className="border-t bg-muted/30 py-12 lg:py-16">
          <div className="container">
            <h2 className="font-display text-2xl font-bold mb-6">
              Veelgestelde vragen over {property.street} {property.house_number}
            </h2>
            <div className="space-y-4">
              {faqItems.map((faq, i) => (
                <details key={i} className="group rounded-xl border bg-card">
                  <summary className="cursor-pointer px-6 py-4 text-sm font-semibold text-foreground list-none flex items-center justify-between gap-4">
                    {faq.question}
                    <ChevronRight className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90" />
                  </summary>
                  <div className="px-6 pb-5 text-sm leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Bottom CTA ── */}
        <section className="border-t py-12 lg:py-16">
          <div className="container text-center">
            <h2 className="font-display text-2xl font-bold mb-3">Op zoek naar een woning?</h2>
            <p className="mx-auto max-w-lg text-muted-foreground mb-6">
              Ontdek duizenden huurwoningen en koopwoningen door heel Nederland op Woonaanbod NL.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild size="lg">
                <Link to="/woning-zoeken">Bekijk het aanbod</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/woonmelding">Ontvang dagelijkse alerts</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* ── Publicatiedatum ── */}
        <div className="container pb-8">
          <p className="text-center text-[11px] text-muted-foreground/70">
            Toegevoegd op Woonaanbod NL: <time dateTime={property.created_at}>{publishedAt}</time>
          </p>
        </div>
      </main>

      <div className="pb-24"><Footer /></div>
    </div>
  );
};

export default PropertyDetail;
