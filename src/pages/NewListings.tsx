import { fetchProviderPage } from "@/lib/providerPage";
import { PROPERTY_LIST_COLUMNS, restoreListingImages } from "@/lib/propertyProjection";
import { useMemo, useState } from "react";
import { propertyUrl } from "@/lib/propertyUrl";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PropertyCard from "@/components/properties/PropertyCard";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import SEOHead from "@/components/seo/SEOHead";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { CalendarDays } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { useEffect } from "react";
import type { Database } from "@/integrations/supabase/types";
import { useTranslation } from "react-i18next";

type Property = Database["public"]["Tables"]["properties"]["Row"];

const PropertyCardSkeleton = () => (
  <div className="pc-skel overflow-hidden rounded-lg border bg-card">
    <Skeleton className="aspect-[4/3] w-full" />
    <div className="space-y-3 p-4">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <div className="flex gap-4">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-16" />
      </div>
      <Skeleton className="h-6 w-1/3" />
    </div>
  </div>
);

const NewListings = () => {
  const { t, i18n } = useTranslation();
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 24;
  const [cityInput, setCityInput] = useState("");
  const [city, setCity] = useState("");
  const [type, setType] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [listing, setListing] = useState("huur");
  useEffect(() => {
    const id = setTimeout(() => { setCity(cityInput.trim()); setCurrentPage(1); }, 400);
    return () => clearTimeout(id);
  }, [cityInput]);
  const hasFilters = Boolean(city || type || maxPrice || listing !== "huur");
  const reset = () => { setCityInput(""); setCity(""); setType(""); setMaxPrice(""); setListing("huur"); setCurrentPage(1); };
  const selectCls = "h-11 rounded-lg border border-input bg-background px-3 text-sm";

  const localeTag = i18n.language === "en" ? "en-GB" : i18n.language === "de" ? "de-DE" : i18n.language === "fr" ? "fr-FR" : "nl-NL";

  const { startIso, endIso, dateLabel } = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    return {
      startIso: start.toISOString(),
      endIso: end.toISOString(),
      dateLabel: new Intl.DateTimeFormat(localeTag, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(start),
    };
  }, [localeTag]);

  const { data, isLoading } = useQuery({
    queryKey: ["new-listings", startIso, endIso, currentPage, city, type, maxPrice, listing],
    placeholderData: (prev) => prev,
    queryFn: async () => {
      const result = await fetchProviderPage((head) => {
        let q = supabase.from("properties")
          .select(head ? "id" : PROPERTY_LIST_COLUMNS, { count: "exact", head })
          .eq("status", "actief").gte("created_at", startIso).lt("created_at", endIso);
        if (listing) q = q.eq("listing_type", listing as "huur" | "koop");
        if (city) q = q.ilike("city", `%${city.replace(/[%_,()]/g, "")}%`);
        if (type) q = q.eq("property_type", type as "appartement");
        if (maxPrice) q = q.lte("price", Number(maxPrice));
        return q;
      },
        (currentPage - 1) * pageSize, pageSize);
      return { properties: result.properties.map(restoreListingImages), totalCount: result.totalCount };
    },
    staleTime: 5 * 60 * 1000,
  });

  const properties = data?.properties ?? [];
  const latest = properties.reduce<string | null>((m, p) => (p.created_at && (!m || p.created_at > m) ? p.created_at : m), null);
  const lastUpdated = latest
    ? new Intl.DateTimeFormat(localeTag, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(latest))
    : null;
  const totalCount = data?.totalCount ?? 0;
  const totalPages = Math.max(Math.ceil(totalCount / pageSize), 1);

  const title = totalCount > 0 ? t("meta.newTodayTitle", { count: totalCount }) : "Nieuwe huurwoningen van vandaag | Woonaanbod NL";
  const description = t("meta.newTodayDesc", { count: totalCount, date: dateLabel });
  const canonical = "/vandaag";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: title,
    description,
    numberOfItems: totalCount,
    itemListElement: properties.slice(0, 10).map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: propertyUrl(p),
    })),
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SEOHead title={title} description={description} canonical={canonical} />
      <Header />
      <main className="flex-1">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <section className="border-b bg-[#F7F4EF]">
          <div className="container py-5">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Nieuw aanbod" }]} />
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h1 className="font-display text-2xl font-bold md:text-3xl">Nieuwe huurwoningen van vandaag</h1>
              <p className="text-sm text-muted-foreground">
                Laatst bijgewerkt: {lastUpdated ?? dateLabel}
              </p>
            </div>
            <p className="mt-2 max-w-none text-sm leading-relaxed text-muted-foreground md:text-base">
              {isLoading ? "Nieuw aanbod laden..." : `Vandaag zijn er ${totalCount} nieuwe woningen bijgekomen.`}{" "}
              Hier zie je alleen woningen die vandaag online zijn gezet, zodat je als een van de eersten kunt reageren. Zoek op plaats of filter op type en prijs.
            </p>
            <div className="mt-4 grid gap-2 rounded-xl border bg-card p-2 shadow-sm sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto_auto]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={cityInput} onChange={(e) => setCityInput(e.target.value)} placeholder="Zoek op plaats, bijv. Utrecht" className="h-11 pl-9" aria-label="Plaats" />
              </div>
              <select aria-label="Huur of koop" className={selectCls} value={listing} onChange={(e) => { setListing(e.target.value); setCurrentPage(1); }}>
                <option value="huur">Huur</option>
                <option value="koop">Koop</option>
                <option value="">Huur en koop</option>
              </select>
              <select aria-label="Woningtype" className={selectCls} value={type} onChange={(e) => { setType(e.target.value); setCurrentPage(1); }}>
                <option value="">Alle types</option>
                <option value="appartement">Appartement</option>
                <option value="huis">Huis</option>
                <option value="studio">Studio</option>
                <option value="kamer">Kamer</option>
              </select>
              <select aria-label="Maximale prijs" className={selectCls} value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value); setCurrentPage(1); }}>
                <option value="">Geen maximum</option>
                {[750, 1000, 1250, 1500, 2000, 2500, 3000].map((v) => <option key={v} value={v}>Tot € {v.toLocaleString("nl-NL")}</option>)}
              </select>
              <Button variant="ghost" className="h-11" onClick={reset} disabled={!hasFilters}>
                <X className="mr-1 h-4 w-4" /> Wissen
              </Button>
            </div>
          </div>
        </section>

        <section className="container py-8">
          {isLoading ? (
            <div className="property-grid">
              {Array.from({ length: 6 }).map((_, i) => (
                <PropertyCardSkeleton key={i} />
              ))}
            </div>
          ) : properties.length > 0 ? (
            <>
              <div className="property-grid">
                {properties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    Vorige
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Pagina {currentPage} van {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Volgende
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="py-12 text-center">
              <h2 className="font-display text-xl font-semibold">{hasFilters ? "Geen nieuwe woningen met deze filters" : "Nog geen nieuw aanbod vandaag"}</h2>
              <p className="mt-2 text-muted-foreground">
                Er zijn vandaag nog geen nieuwe actieve woningen geplaatst. Kom later nog eens terug.
              </p>
              {hasFilters && <Button className="mt-4" variant="outline" onClick={reset}>Filters wissen</Button>}
            </div>
          )}
        </section>

        <section className="border-t bg-muted/30 py-12">
          <div className="container">
            <h2 className="mb-4 font-display text-2xl font-bold">Nieuw woningaanbod per dag</h2>
            <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
              <p>
                Op deze pagina vind je uitsluitend het nieuwe actieve woningaanbod dat vandaag is toegevoegd 
                op Woonaanbod NL. Zo zie je direct welke huurwoningen en koopwoningen als eerste online zijn 
                gekomen en kun je snel reageren.
              </p>
              <p>
                Woonaanbod NL scant dagelijks meerdere woningplatforms en makelaarswebsites in heel Nederland. 
                Nieuwe woningen worden automatisch verwerkt en verschijnen op deze pagina zodra ze 
                beschikbaar zijn. Het aanbod wordt doorlopend ververst gedurende de dag.
              </p>
              <p>
                Wil je geen dag missen? Stel een gratis dagelijkse alert in en ontvang elke dag een 
                e-mail met een samenvatting van het nieuwe aanbod. Of gebruik de zoekpagina om verder 
                te filteren op stad, prijs, woningtype en meer. Bekijk ook onze interactieve kaart 
                op de verkenningspagina om woningen in jouw directe omgeving te ontdekken.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default NewListings;
