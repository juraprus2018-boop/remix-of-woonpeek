import AgencyBadge from "@/components/properties/AgencyBadge";
import { logAgencyEvent } from "@/lib/agency";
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
import { Separator } from "@/components/ui/separator";
import { useProperty, useSimilarProperties } from "@/hooks/useProperties";
import { useToggleFavorite } from "@/hooks/useFavorites";
import { useFeedLogos } from "@/hooks/useFeedLogos";
import { useAuth } from "@/contexts/AuthContext";
import { clientOnlyLazy } from "@/lib/clientOnly";
const PropertyMap = clientOnlyLazy(() => import("@/components/properties/PropertyMap"));
import SEOHead from "@/components/seo/SEOHead";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import PropertyCard from "@/components/properties/PropertyCard";
import NearbyAmenities from "@/components/properties/NearbyAmenities";
import PropertyComments from "@/components/properties/PropertyComments";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import AdSlot from "@/components/ads/AdSlot";
import PropertyStickyBar from "@/components/properties/PropertyStickyBar";
import { WhatsAppIcon, whatsappShareHref } from "@/components/properties/WhatsAppShare";

const SOURCE_SITE_META: Record<string, { label: string; color: string }> = {
  wooniezie: { label: "Wooniezie", color: "#FF6B00" },
  pararius: { label: "Pararius", color: "#00A651" },
  kamernet: { label: "Kamernet", color: "#1E88E5" },
  "huurwoningen.nl": { label: "Huurwoningen.nl", color: "#E53935" },
  directwonen: { label: "DirectWonen", color: "#7B1FA2" },
  vesteda: { label: "Vesteda", color: "#004D40" },
  huurzone: { label: "Huurzone", color: "#FF9800" },
};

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
  const { data: feedLogos } = useFeedLogos();
  const { addProperty } = useRecentlyViewed();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: "", email: "", phone: "", message: "" });
  const location = useLocation();
  const galleryRef = useRef<HTMLElement>(null);
  const [sending, setSending] = useState(false);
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

  const handleContact = async () => {
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      toast({ title: "Vul alle verplichte velden in", variant: "destructive" });
      return;
    }
    setSending(true);
    try {
      const { error } = await supabase.functions.invoke("send-contact-email", {
        body: {
          property_id: property?.id,
          sender_name: contactForm.name.trim().substring(0, 100),
          sender_email: contactForm.email.trim().substring(0, 255),
          sender_phone: contactForm.phone.trim().substring(0, 20) || null,
          message: contactForm.message.trim().substring(0, 2000),
        },
      });
      if (error) throw error;
      toast({ title: "Bericht verzonden!" });
      setContactOpen(false);
      setContactForm({ name: "", email: "", phone: "", message: "" });
    } catch {
      toast({ title: "Verzenden mislukt", variant: "destructive" });
    } finally {
      setSending(false);
    }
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
  const sourceMeta = sourceInfo.source_site
    ? SOURCE_SITE_META[sourceInfo.source_site] || { label: sourceInfo.source_site, color: "hsl(var(--primary))" }
    : null;
  const sourceLogo = feedLogos && sourceInfo.source_site
    ? feedLogos[sourceInfo.source_site.toLowerCase()]
    : undefined;

  const providerLabel = sourceMeta?.label || sourceInfo.source_site || "de aanbieder";
  const openSource = () => {
    if (!sourceInfo.source_url) return;
    trackDaisyconClick(property.id, sourceInfo.source_url, sourceInfo.source_site || null);
    if (property.agency_id) logAgencyEvent(property.agency_id, "click", property.id);
    window.open(sourceInfo.source_url, "_blank", "noopener,noreferrer");
  };

  const formatPrice = (price: number | null, listingType: string) => {
    if (price === null) return "Prijs niet opgegeven";
    const formatted = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(price);
    return listingType === "huur" ? `${formatted} per maand` : formatted;
  };

  // Teaser zoals huurportalen: na 3 foto's verwijst een vergrendelde dia naar de aanbieder.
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
  const bedroomsLabel = property.bedrooms ? `${property.bedrooms} kamers` : null;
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
    ...(property.bedrooms ? [{ label: "Slaapkamers", value: String(property.bedrooms) }] : []),
    ...(property.bathrooms ? [{ label: "Badkamers", value: String(property.bathrooms) }] : []),
    { label: "Woningtype", value: typeLabel },
    ...(property.build_year ? [{ label: "Bouwjaar", value: String(property.build_year) }] : []),
    { label: "Energielabel", value: property.energy_label || "Niet opgegeven" },
    { label: "Beschikbaarheid", value: availableFrom },
    { label: "Status", value: statusLabel },
    { label: "Publicatiedatum", value: publishedAt },
    { label: "Laatste controle", value: lastCheckedAt },
    { label: "Bron", value: sourceMeta?.label || "Woonaanbod NL" },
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
    ...(property.bedrooms ? { "numberOfRooms": property.bedrooms } : {}),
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
      ...(property.bedrooms ? { "numberOfBedrooms": property.bedrooms } : {}),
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
      "seller": { "@type": "Organization", "name": sourceMeta?.label || "Woonaanbod NL" },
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
      answer: `Deze ${propertyType} heeft ${property.bedrooms ? property.bedrooms + " slaapkamer(s)" : "een onbekend aantal slaapkamers"}${property.bathrooms ? " en " + property.bathrooms + " badkamer(s)" : ""}.${property.surface_area ? ` De woonoppervlakte is ${property.surface_area} m².` : ""}`,
    },
    {
      question: `Wat voor type woning is ${property.street} ${property.house_number}?`,
      answer: `Dit is een ${propertyType} die te ${property.listing_type} wordt aangeboden in ${property.city}.${property.energy_label ? ` Het energielabel is ${property.energy_label}.` : ""}${property.build_year ? ` Het bouwjaar is ${property.build_year}.` : ""}`,
    },
    {
      question: `Is ${property.street} ${property.house_number} in ${property.city} nog beschikbaar?`,
      answer: property.status === "actief"
        ? `Ja, deze woning is momenteel actief beschikbaar op Woonaanbod NL. ${property.created_at ? `De woning is geplaatst op ${publishedAt}.` : "De publicatiedatum is niet opgegeven."}`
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
    property.bedrooms ? { icon: Bed, label: "Slaapkamers", value: String(property.bedrooms) } : null,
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
        bedrooms={property.bedrooms}
        surfaceArea={property.surface_area}
        sourceUrl={sourceInfo.source_url}
        sourceSite={sourceInfo.source_site}
        energyLabel={property.energy_label}
        triggerRef={galleryRef}
        onContact={() => setContactOpen(true)}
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

        {/* ── Photo Gallery ── */}
        <section ref={galleryRef} className="bg-background pt-6">
          <div className="container">
            {images.length > 1 ? (
              <div className="grid gap-3 lg:grid-cols-3">
                {/* Hoofdfoto */}
                <button
                  type="button"
                  onClick={() => { setLightboxOpen(true); setCurrentImageIndex(0); }}
                  className="group relative col-span-1 overflow-hidden rounded-2xl border border-border lg:col-span-2"
                >
                  <img
                    src={optimizeImage(images[0], { width: 1600, quality: 86 })}
                    alt={`${typeLabel} ${listingLabel}: ${[property.street, property.house_number].filter(Boolean).join(" ") || property.title}${property.city ? `, ${property.city}` : ""} - hoofdfoto`}
                    width={1600}
                    height={960}
                    fetchPriority="high"
                    loading="eager"
                    decoding="async"
                    className="h-[260px] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] sm:h-[340px] lg:h-[480px]"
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
                        className="group relative overflow-hidden rounded-2xl border border-border"
                      >
                        <img
                          src={optimizeImage(img, { width: 900, quality: 82 })}
                          alt={`Foto ${idx + 1} van ${images.length} - ${[property.street, property.house_number].filter(Boolean).join(" ") || property.title}${property.city ? `, ${property.city}` : ""} (${typeLabel} ${listingLabel})`}
                          width={900}
                          height={540}
                          loading="eager"
                          decoding="async"
                          className="h-[125px] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] sm:h-[164px] lg:h-[234px]"
                          onError={(e) => { e.currentTarget.src = propertyPlaceholder; }}
                        />
                        {isLast && lockPhotos && (
                          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/60 p-2 text-center backdrop-blur-md">
                            <Lock className="h-5 w-5 text-foreground" />
                            <span className="text-xs font-bold text-foreground sm:text-sm">Nog {remaining} foto's</span>
                            <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground sm:text-sm">Bekijk bij {providerLabel}</span>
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
                  className="h-[260px] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] sm:h-[380px] lg:h-[480px]"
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
                    <p className="mt-1 text-sm text-muted-foreground">Bekijk alle foto's en reageer direct bij {providerLabel}.</p>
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
        <div className="container py-6 lg:py-10">
          {/* Breadcrumbs */}
          <Breadcrumbs items={[
            { label: "Home", href: "/" },
            { label: cityLabel, href: cityListingPath },
            { label: streetLine || property.title },
          ]} />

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

          <div className="mt-6 grid gap-8 lg:grid-cols-3 min-w-0">
            {/* ── Left Column ── */}
            <div className="space-y-8 lg:col-span-2 min-w-0 overflow-hidden">
              {/* Title + price + quick stats */}
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge variant="secondary" className="capitalize">{property.listing_type === "huur" ? "Te huur" : "Te koop"}</Badge>
                  <Badge variant="outline" className="capitalize">{typeLabel}</Badge>
                </div>
                <h1 className="font-display text-2xl font-bold leading-tight md:text-3xl lg:text-4xl">
                  {h1Title}
                </h1>
                <div className="mt-2 flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span>{fullAddress}</span>
                </div>
                <p className="mt-3 font-display text-3xl font-bold text-primary md:text-4xl">
                  {formatPrice(property.price, property.listing_type)}
                </p>

                {/* Quick stats row */}
                <div className="mt-4 flex flex-wrap gap-4 text-sm">
                  {property.surface_area && (
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Maximize className="h-4 w-4" />
                      <span className="font-medium text-foreground">{property.surface_area} m²</span>
                    </div>
                  )}
                  {property.bedrooms && (
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Bed className="h-4 w-4" />
                      <span className="font-medium text-foreground">{property.bedrooms} slaapkamers</span>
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

              {/* Mobiel: reageerknop direct onder titel en prijs. */}
              {sourceInfo.source_url && property.status === "actief" && (
                <div className="rounded-2xl border-2 border-accent/40 bg-accent/5 p-4 lg:hidden">
                  <Button variant="accent" className="h-14 w-full rounded-full text-base font-bold" size="lg" onClick={openSource}>
                    Reageer nu bij {providerLabel} <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                  <p className="mt-2 text-center text-xs text-muted-foreground">Gratis reageren en een bezichtiging aanvragen bij de aanbieder.</p>
                </div>
              )}

              {/* ── Description ── */}
              <section className="space-y-3 border-b pb-6" aria-label="Woning in het kort">
                <h2 className="font-display text-xl font-semibold">Deze woning in het kort</h2>
                <p className="leading-relaxed text-muted-foreground">{facts.summary}</p>
                <Button asChild variant="outline" className="h-auto min-h-10 whitespace-normal text-left">
                  <Link to={cityListingPath}>
                    Bekijk alle {property.listing_type === "koop" ? "koopwoningen" : "huurwoningen"} {property.city ? `in ${property.city}` : ""}<ArrowRight className="ml-2 h-4 w-4 shrink-0" />
                  </Link>
                </Button>
              </section>
              <section>
                <h2 className="font-display text-xl font-semibold mb-3">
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
                        <p className="font-display text-lg font-bold text-foreground">Er wachten meer details op je!</p>
                        <p className="mt-1 text-sm text-muted-foreground">Bekijk de volledige advertentie bij {providerLabel} en reageer direct.</p>
                        <ul className="mx-auto mt-4 w-fit space-y-2 text-left text-sm text-foreground">
                          <li className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-accent" /> Lees de volledige beschrijving</li>
                          <li className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-accent" /> Bekijk alle {images.length > 1 ? `${images.length} ` : ""}foto's</li>
                          <li className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-accent" /> Reageer als een van de eersten</li>
                        </ul>
                        <Button variant="accent" className="mt-5 h-auto min-h-11 w-full whitespace-normal rounded-full font-bold" onClick={openSource}>
                          Bekijk alle details bij {providerLabel} <ExternalLink className="ml-2 h-4 w-4 shrink-0" />
                        </Button>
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
                <div className="mb-4 flex items-center gap-3">
                  <span className="inline-block h-6 w-1.5 rounded-full bg-sun" />
                  <h2 className="font-display text-xl font-bold break-words">Kernpunten van deze woning</h2>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {kenmerken.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="group flex flex-col items-center gap-2 rounded-xl border-2 border-foreground/10 bg-card p-4 text-center transition-all hover:border-foreground hover:shadow-[4px_4px_0_hsl(var(--sun))]">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sun text-foreground ring-2 ring-foreground/90">
                        <Icon className="h-5 w-5" strokeWidth={2.5} />
                      </div>
                      <span className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</span>
                      <span className="text-sm font-bold">{value}</span>
                    </div>
                  ))}
                </div>
              </section>


              {/* ── Woninggegevens (machineleesbaar + zichtbaar) ── */}
              <section id="woninggegevens">
                <div className="mb-4 flex items-center gap-3">
                  <span className="inline-block h-6 w-1.5 rounded-full bg-sun" />
                  <h2 className="font-display text-xl font-bold break-words">Woninggegevens</h2>
                </div>
                <div className="overflow-hidden rounded-2xl border border-border">
                  <table className="w-full text-left text-sm">
                    <tbody>
                      {dataRows.map((row, i) => (
                        <tr key={row.label} className={cn("border-b border-border last:border-0", i % 2 === 1 && "bg-muted/40")}>
                          <th scope="row" className="w-1/2 px-4 py-2.5 font-medium text-muted-foreground">{row.label}</th>
                          <td className="px-4 py-2.5 font-semibold text-foreground">{row.value}</td>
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
                        <li key={a} className="rounded-full border border-border bg-card px-3 py-1 text-sm font-medium">{a}</li>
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
                  <div className="mb-4 flex items-center gap-3">
                    <span className="inline-block h-6 w-1.5 rounded-full bg-sun" />
                    <h2 className="font-display text-xl font-bold">Adres & locatie</h2>
                  </div>
                  <div className="overflow-hidden rounded-2xl border-2 border-foreground/90 shadow-[6px_6px_0_hsl(var(--sun))]">
                    <div className="flex flex-col gap-3 border-b-2 border-foreground/90 bg-sun-tint p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sun text-foreground ring-2 ring-foreground">
                          <MapPin className="h-5 w-5" strokeWidth={2.5} />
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
                        <Button variant="outline" size="sm" className="border-2 border-foreground bg-background hover:bg-sun" asChild>
                          <a
                            href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${property.latitude},${property.longitude}&heading=0&pitch=0&fov=90`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Camera className="mr-1.5 h-4 w-4" /> Street View
                          </a>
                        </Button>
                        <Button variant="outline" size="sm" className="border-2 border-foreground bg-background hover:bg-sun" asChild>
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
              {property.city && <section className="rounded-xl border bg-muted/30 p-6">
                <h2 className="font-display text-xl font-semibold mb-3">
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
                  {property.bedrooms && (
                    <Link to={`/huurwoningen/${citySlugVal}/${property.bedrooms}-slaapkamers`} className="rounded-lg border bg-card px-4 py-3 text-sm font-medium text-foreground transition-shadow hover:shadow-md hover:text-primary">
                      {property.bedrooms} kamers in {property.city}
                    </Link>
                  )}
                </div>
              </section>}

              {/* ── Over wonen in [stad] ── */}
              {property.city && <section className="rounded-xl border bg-muted/30 p-6">
                <h2 className="font-display text-xl font-semibold mb-3">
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
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-4">
                {/* Price + CTA Card */}
                <Card className="overflow-hidden shadow-lg">
                  <CardContent className="p-6 space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground capitalize">
                        {property.listing_type === "huur" ? "Maandhuur" : "Koopprijs"}
                      </p>
                      <p className="mt-1 font-display text-3xl font-bold text-primary">
                        {formatPrice(property.price, property.listing_type)}
                      </p>
                    </div>

                    <Separator />

                    {/* Quick specs */}
                    <div className="space-y-2.5">
                      {property.surface_area && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Oppervlakte</span>
                          <span className="font-medium">{property.surface_area} m²</span>
                        </div>
                      )}
                      {property.bedrooms && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Slaapkamers</span>
                          <span className="font-medium">{property.bedrooms}</span>
                        </div>
                      )}
                      {property.bathrooms && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Badkamers</span>
                          <span className="font-medium">{property.bathrooms}</span>
                        </div>
                      )}
                      {property.build_year && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Bouwjaar</span>
                          <span className="font-medium">{property.build_year}</span>
                        </div>
                      )}
                    </div>

                    <Separator />

                    {property.agency_id && <AgencyBadge agencyId={property.agency_id} propertyId={property.id} />}

                    {/* Primary CTA */}
                    {sourceInfo.source_url ? (
                      <div className="space-y-4">
                        <div>
                          <h2 className="font-display text-2xl font-bold text-primary">Reageer meteen!</h2>
                          <p className="mt-1 text-muted-foreground">En maak meteen kans op deze {typeLabel.toLowerCase()} in {property.city}.</p>
                        </div>
                      <Button variant="accent" className="h-14 w-full rounded-full text-base font-bold" size="lg" onClick={() => {
                        if (!sourceInfo.source_url) return;
                        trackDaisyconClick(property.id, sourceInfo.source_url, sourceInfo.source_site || null);
                        if (property.agency_id) logAgencyEvent(property.agency_id, "click", property.id);
                        toast({
                          title: `Je gaat naar ${sourceMeta?.label || sourceInfo.source_site || "de aanbieder"}`,
                          description: "Maak daar gratis een account aan om direct te reageren en een bezichtiging aan te vragen.",
                        });
                        window.open(sourceInfo.source_url, "_blank", "noopener,noreferrer");
                      }}>
                        Reageer nu <ArrowRight className="ml-2 h-5 w-5" />
                      </Button>
                        <ul className="space-y-3 rounded-2xl bg-primary/5 p-4 text-sm text-foreground">
                          {[
                            "Huurwoningen, appartementen, studio's en kamers in heel Nederland",
                            "Ontvang nieuw aanbod via e-mail en reageer meteen",
                            "Direct doorgestuurd naar de officiële aanbieder",
                          ].map((usp) => (
                            <li key={usp} className="flex items-start gap-3">
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10">
                                <Check className="h-3.5 w-3.5 text-primary" />
                              </span>
                              {usp}
                            </li>
                          ))}
                        </ul>
                        {property.price !== null && property.listing_type === "huur" && <ChanceEstimator price={Number(property.price)} city={property.city} />}
                      </div>
                    ) : (
                      <Dialog open={contactOpen} onOpenChange={setContactOpen}>
                        <DialogTrigger asChild>
                          <Button variant="accent" className="w-full" size="lg">
                            <Mail className="mr-2 h-4 w-4" />
                            Vraag meer informatie
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Bericht sturen</DialogTitle>
                            <DialogDescription>Stuur een bericht naar de eigenaar van deze woning.</DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="space-y-2">
                              <Label>Naam *</Label>
                              <Input value={contactForm.name} onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })} placeholder="Je naam" />
                            </div>
                            <div className="space-y-2">
                              <Label>E-mailadres *</Label>
                              <Input type="email" value={contactForm.email} onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })} placeholder="je@email.nl" />
                            </div>
                            <div className="space-y-2">
                              <Label>Telefoonnummer</Label>
                              <Input value={contactForm.phone} onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })} placeholder="Optioneel" />
                            </div>
                            <div className="space-y-2">
                              <Label>Bericht *</Label>
                              <Textarea value={contactForm.message} onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })} placeholder="Schrijf je bericht..." rows={4} />
                            </div>
                            <Button onClick={handleContact} className="w-full" disabled={sending}>
                              {sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />}
                              Versturen
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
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

                <AdSlot slotKey="property_detail" className="my-0" advertiser={property.source_site} />
                {property.listing_type === "huur" && (
                  <HuurzoneTip
                    title={`Meer huurwoningen in ${property.city}?`}
                    text={`Bij partner Huurzone vind je nog meer particuliere huurwoningen in ${property.city}. Met een gratis account reageer je direct.`}
                    buttonText={`Bekijk huurwoningen in ${property.city}`}
                  />
                )}
                {/* Source card */}
                {(sourceMeta || sourceLogo) && (
                  <Card>
                    <CardContent className="p-5">
                      <div className="flex items-center gap-3">
                        {sourceLogo ? (
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg border bg-white p-1">
                            <img
                              src={sourceLogo}
                              alt={sourceMeta?.label || sourceInfo.source_site || "Aanbieder"}
                              className="h-full w-full object-contain"
                            />
                          </div>
                        ) : sourceMeta ? (
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold text-white" style={{ backgroundColor: sourceMeta.color }}>
                            {sourceMeta.label.charAt(0).toUpperCase()}
                          </div>
                        ) : null}
                        <div>
                          <p className="font-semibold">{sourceMeta?.label || sourceInfo.source_site}</p>
                          <p className="text-xs text-muted-foreground">Externe aanbieder</p>
                        </div>
                      </div>
                      {sourceInfo.source_url && (
                        <Button variant="outline" className="mt-3 w-full" size="sm" onClick={() => {
                          if (!sourceInfo.source_url) return;
                        trackDaisyconClick(property.id, sourceInfo.source_url, sourceInfo.source_site || null);
                          window.open(sourceInfo.source_url, "_blank", "noopener,noreferrer");
                        }}>
                          <ExternalLink className="mr-2 h-3.5 w-3.5" />
                          Bekijk bij {sourceMeta?.label || sourceInfo.source_site}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Similar Properties ── */}
        {similarProperties && similarProperties.length > 0 && (
          <section className="border-y-2 border-foreground bg-sun-tint py-12 lg:py-16">
            <div className="container">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-sun px-3 py-1 text-xs font-bold uppercase tracking-wider text-foreground ring-2 ring-foreground">
                    Vergelijkbaar aanbod
                  </span>
                  <h2 className="mt-3 font-display text-2xl font-bold md:text-3xl">
                    Meer {property.listing_type === "huur" ? "huurwoningen" : "koopwoningen"} in {property.city}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Handpicked op basis van locatie, type en prijsklasse.
                  </p>
                </div>
                <Button asChild variant="outline" size="sm" className="border-2 border-foreground bg-background hover:bg-sun">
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


        {/* ── Comments Section ── */}
        <PropertyComments propertyId={property.id} />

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
            Gepubliceerd: <time dateTime={property.created_at}>{publishedAt}</time>
          </p>
        </div>
      </main>

      <div className="pb-24 md:pb-0"><Footer /></div>
    </div>
  );
};

export default PropertyDetail;
