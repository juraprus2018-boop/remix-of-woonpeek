import { useState, useEffect, useMemo, useCallback, useRef, useDeferredValue } from "react";
import { useSearchParams } from "@/lib/router-compat";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PropertyCard from "@/components/properties/PropertyCard";
import SEOHead from "@/components/seo/SEOHead";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import PageHeaderBand, { BreadcrumbBar } from "@/components/site/PageHeaderBand";
import { Button } from "@/components/ui/button";
import NaturalSearchInput from "@/components/search/NaturalSearchInput";
import { naturalSearchParams } from "@/lib/naturalSearch";
import { naturalSearchCopy } from "@/lib/naturalSearchCopy";
import { Skeleton } from "@/components/ui/skeleton";
import { infinitePropertiesOptions, searchCityNamesOptions, useFilterFacets, useMapProperties, useSearchAlternatives } from "@/hooks/useProperties";
import { L as LocalizedLink } from "@/components/LocalizedLink";
import { Search, SlidersHorizontal, List, Map as MapIcon, Loader2, Share2, Check, X } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { clientOnlyLazy } from "@/lib/clientOnly";
const ExploreMap = clientOnlyLazy(() => import("@/components/explore/ExploreMap"));
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import SearchFilters, { type SearchFilterValues } from "@/components/search/SearchFilters";
import IncomeBanner from "@/components/search/IncomeBanner";
import CommuteFilter, { type CommuteValue } from "@/components/search/CommuteFilter";
import { useCommuteFilter } from "@/hooks/useCommuteFilter";
import { toast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { writeSearchBudget } from "@/lib/searchBudget";
import { readSearchFilters, searchPropertyFilters } from "@/lib/searchFilters";
import { matchCity } from "@/lib/fuzzyCity";
import { useSuspenseQuery, useSuspenseInfiniteQuery } from "@tanstack/react-query";

const EMPTY_FILTERS: SearchFilterValues = {
  city: "",
  propertyType: "",
  listingType: "",
  maxPrice: undefined,
  minBedrooms: undefined,
  minSurface: undefined,
  includeInactive: false,
  grossIncome: undefined,
};

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [shareCopied, setShareCopied] = useState(false);
  const [commute, setCommute] = useState<CommuteValue | null>(null);
  const [sort, setSort] = useState<"newest" | "price_asc" | "price_desc">("newest");

  const [filters, setFilters] = useState<SearchFilterValues>(() => readSearchFilters(searchParams));

  // Debounced city value for the actual query
  const [debouncedCity, setDebouncedCity] = useState(filters.city);
  const { data: allCities } = useSuspenseQuery(searchCityNamesOptions());
  // Typfout in plaatsnaam (bv. "zouterwoude") wordt de juiste plaats; onbekende tekst blijft vrij zoeken.
  const searchCity = (debouncedCity && matchCity(debouncedCity, allCities)) || debouncedCity;
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    debounceRef.current = setTimeout(() => {
      setDebouncedCity(filters.city);
    }, 400);
    return () => clearTimeout(debounceRef.current);
  }, [filters.city]);

  // Sync URL params when filters change (use debounced city)
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedCity) params.set("locatie", debouncedCity);
    if (filters.propertyType) params.set("type", filters.propertyType);
    if (filters.listingType) params.set("aanbod", filters.listingType);
    writeSearchBudget(params, filters);
    if (filters.minBedrooms) params.set("min_kamers", String(filters.minBedrooms));
    if (filters.grossIncome) params.set("inkomen", String(filters.grossIncome));
    setSearchParams(previous => {
      const ignored = previous.get("niet_toegepast");
      if (ignored) params.set("niet_toegepast", ignored);
      return params;
    }, { replace: true });
  }, [debouncedCity, filters.propertyType, filters.listingType, filters.minPrice, filters.maxPrice, filters.minBedrooms, filters.grossIncome, setSearchParams]);

  // Log search queries for analytics
  const lastLoggedRef = useRef("");
  useEffect(() => {
    const hasFilters = debouncedCity || filters.propertyType || filters.listingType || filters.maxPrice || filters.minBedrooms;
    if (!hasFilters) return;
    const key = `${debouncedCity}|${filters.listingType}|${filters.propertyType}|${filters.maxPrice}|${filters.minBedrooms}`;
    if (key === lastLoggedRef.current) return;
    lastLoggedRef.current = key;
    const timeout = setTimeout(() => {
      import("@/integrations/supabase/client").then(({ supabase }) => {
        supabase.rpc("log_search_query", {
          _query: debouncedCity || null as never,
          _city: debouncedCity || null as never,
          _listing_type: filters.listingType || null as never,
          _property_type: filters.propertyType || null as never,
          _max_price: filters.maxPrice || null as never,
          _min_bedrooms: filters.minBedrooms || null as never,
        }).then(() => {});
      });
    }, 2000);
    return () => clearTimeout(timeout);
  }, [debouncedCity, filters.propertyType, filters.listingType, filters.maxPrice, filters.minBedrooms]);

  // Effective max price: combine user max with income-based cap (huur only)
  const incomeMaxRent = filters.grossIncome ? Math.floor(filters.grossIncome / 3) : undefined;
  const applyIncomeCap = incomeMaxRent && filters.listingType !== "koop";
  const effectiveMaxPrice = applyIncomeCap
    ? Math.min(filters.maxPrice ?? Infinity, incomeMaxRent)
    : filters.maxPrice;

  const { data: facets } = useFilterFacets({
    city: searchCity || undefined,
    propertyType: filters.propertyType || undefined,
    listingType: filters.listingType || undefined,
    maxPrice: effectiveMaxPrice,
    minPrice: filters.minPrice,
    minBedrooms: filters.minBedrooms,
    includeInactive: filters.includeInactive,
  });

  // Filterwijzigingen renderen eerst met de vorige resultaten; zo schorst de pagina niet naar een volledige spinner.
  const queryKey = JSON.stringify({ ...searchPropertyFilters(filters, searchCity), ...(sort !== "newest" ? { sortBy: sort } : {}) });
  const deferredQueryKey = useDeferredValue(queryKey);
  const deferredQueryFilters = useMemo(() => JSON.parse(deferredQueryKey), [deferredQueryKey]);
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useSuspenseInfiniteQuery(
    infinitePropertiesOptions(deferredQueryFilters),
  );
  const isRefreshing = deferredQueryKey !== queryKey;
  const properties = data?.pages.flatMap(p => p.properties) || [];
  const totalCount = data?.pages[0]?.totalCount || 0;

  // Infinite scroll observer
  const loadMoreRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!loadMoreRef.current || !hasNextPage) return;
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting && !isFetchingNextPage) fetchNextPage(); },
      { rootMargin: "400px" }
    );
    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Separate query for map view: all properties with coordinates
  const { data: mapProperties, isLoading: isMapLoading } = useMapProperties({
    city: searchCity || undefined,
    propertyType: filters.propertyType || undefined,
    listingType: applyIncomeCap && !filters.listingType ? "huur" : (filters.listingType || undefined),
    maxPrice: effectiveMaxPrice,
    minPrice: filters.minPrice,
    minBedrooms: filters.minBedrooms,
    minSurface: filters.minSurface,
  }, viewMode === "map" || !!commute);

  // Apply commute filter to the appropriate dataset
  const commuteSourceList: any[] = commute ? (mapProperties || []) : properties;
  const { filtered: commuteFiltered, loading: commuteLoading, active: commuteActive, matchCount } = useCommuteFilter(
    commuteSourceList,
    commute,
  );
  // Dedupe properties that share the same address + price (different affiliate links pointing to the same home)
  const dedupeProperties = useCallback(<T extends { id: string; street?: string | null; house_number?: string | null; postal_code?: string | null; city?: string | null; price?: number | null; title?: string | null }>(list: T[]): T[] => {
    const seen = new Set<string>();
    const result: T[] = [];
    for (const p of list) {
      const norm = (v: unknown) => String(v ?? "").trim().toLowerCase().replace(/\s+/g, "");
      const addr = `${norm(p.postal_code)}|${norm(p.street)}|${norm(p.house_number)}|${norm(p.city)}`;
      // Fallback to title+city when address is too sparse (e.g. house_number == "-")
      const hasUsefulNumber = norm(p.house_number) && norm(p.house_number) !== "-";
      const key = hasUsefulNumber && norm(p.street) && norm(p.postal_code)
        ? `${addr}|${p.price ?? ""}`
        : `${norm(p.title)}|${norm(p.city)}|${norm(p.street)}|${p.price ?? ""}`;
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(p);
    }
    return result;
  }, []);

  const visibleListProperties = dedupeProperties((commuteActive ? commuteFiltered : properties) as typeof properties);
  const visibleMapProperties = dedupeProperties((commuteActive ? commuteFiltered : (mapProperties || [])) as any[]);

  const alternativesEnabled = !isRefreshing && !isLoading && visibleListProperties.length === 0 && !commuteActive;
  const { data: alternatives, isLoading: alternativesLoading, isError: alternativesError } = useSearchAlternatives(
    searchCity, searchPropertyFilters(filters, ""), alternativesEnabled,
  );

  const handleFilterChange = useCallback((newFilters: SearchFilterValues) => {
    setFilters(newFilters);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(EMPTY_FILTERS);
    setDebouncedCity("");
    setSearchParams(new URLSearchParams());
  }, [setSearchParams]);

  const hasActiveFilters = filters.city || filters.propertyType || filters.listingType || filters.minPrice !== undefined || filters.maxPrice !== undefined;

  const { t, i18n } = useTranslation();
  const copy = naturalSearchCopy[i18n.language.slice(0, 2) as keyof typeof naturalSearchCopy] ?? naturalSearchCopy.nl;
  const ignoredWishes = searchParams.get("niet_toegepast");
  // Every active filter is listed once and can be removed on its own.
  const appliedWishes: { label: string; remove: () => void }[] = [
    filters.city ? { label: filters.city, remove: () => { setFilters({ ...filters, city: "" }); setDebouncedCity(""); } } : null,
    filters.propertyType ? { label: filters.propertyType.charAt(0).toUpperCase() + filters.propertyType.slice(1), remove: () => setFilters({ ...filters, propertyType: "" }) } : null,
    filters.listingType ? { label: filters.listingType === "koop" ? copy.sale : copy.rent, remove: () => setFilters({ ...filters, listingType: "" }) } : null,
    filters.minBedrooms ? { label: `${filters.minBedrooms}+ ${copy.bedrooms}`, remove: () => setFilters({ ...filters, minBedrooms: undefined }) } : null,
    filters.minPrice !== undefined ? { label: `${copy.min} € ${filters.minPrice.toLocaleString("nl-NL")}`, remove: () => { const { minPrice: _min, ...rest } = filters; setFilters(rest); } } : null,
    filters.maxPrice !== undefined ? { label: `${copy.max} € ${filters.maxPrice.toLocaleString("nl-NL")}`, remove: () => setFilters({ ...filters, maxPrice: undefined }) } : null,
  ].filter((wish): wish is { label: string; remove: () => void } => wish !== null);

  const seoTitle = useMemo(() => {
    const locPart = debouncedCity ? ` in ${debouncedCity}` : "";
    const key =
      filters.listingType === "huur" ? "meta.searchTitleHuur"
      : filters.listingType === "koop" ? "meta.searchTitleKoop"
      : "meta.searchTitleAll";
    return t(key, { loc: locPart });
  }, [debouncedCity, filters.listingType, t]);

  const seoDescription = useMemo(() => {
    const typeKey =
      filters.listingType === "huur" ? "meta.searchTitleHuur"
      : filters.listingType === "koop" ? "meta.searchTitleKoop"
      : "meta.searchTitleAll";
    // Extract bare noun (strip " | Woonaanbod NL" and any "{{loc}}")
    const typeWord = t(typeKey, { loc: "" }).replace(/\s*\|\s*Woonaanbod NL\s*$/i, "").trim().toLowerCase();
    const locPart = debouncedCity ? ` in ${debouncedCity}` : "";
    return t("meta.searchDesc", { total: totalCount, typeWord, loc: locPart });
  }, [debouncedCity, filters.listingType, totalCount, t]);

  return (
    <div className="flex min-h-screen flex-col">
      <SEOHead title={seoTitle} description={seoDescription} canonical="/woning-zoeken" noindex={searchParams.size > 0} />
      <Header />
      <main className="flex-1">
        <BreadcrumbBar action={<LocalizedLink to="/woonmelding">Woonalert instellen <span aria-hidden="true">&rarr;</span></LocalizedLink>}>
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Woningaanbod" }]} />
        </BreadcrumbBar>
        <PageHeaderBand
          title={seoTitle.replace(/\s*\|\s*Woonaanbod NL\s*$/i, "")}
          intro="Filter het landelijke huuraanbod op plaats, huurprijs, woningtype, aantal kamers en woonoppervlakte. Klik op een woning voor de volledige woningpagina."
        >
          <div className="mt-6 rounded-lg border border-white/25 bg-card p-4 text-foreground shadow-lg sm:p-5">
              <NaturalSearchInput cities={allCities} initialValue={filters.city} onSearch={(parsed, unsupported) => {
                const params = naturalSearchParams(parsed);
                if (unsupported.length) params.set("niet_toegepast", unsupported.join(", "));
                const next = readSearchFilters(params);
                setFilters(next);
                setDebouncedCity(next.city);
                setSearchParams(params, { replace: true });
              }} />
          </div>
        </PageHeaderBand>

        <div className="container pb-14 pt-8 md:pb-[68px] md:pt-11">
            {appliedWishes.length > 0 && <ul aria-label="Toegepaste zoekfilters" className="mb-5 flex flex-wrap items-center gap-2">
              {appliedWishes.map(wish => (
                <li key={wish.label}>
                  <button type="button" onClick={wish.remove} aria-label={`Filter ${wish.label} verwijderen`}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:border-foreground">
                    {wish.label}<X aria-hidden="true" className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                </li>
              ))}
              {appliedWishes.length > 1 && <li><button type="button" onClick={clearFilters} className="min-h-9 px-1 text-sm font-medium text-primary underline underline-offset-4">Alles wissen</button></li>}
            </ul>}
            {ignoredWishes && <p role="status" className="mb-5 text-sm text-muted-foreground">{copy.unsupported}: {ignoredWishes}</p>}
          <div className="flex gap-8">
            {/* Desktop filters sidebar */}
            <aside className="hidden w-[292px] shrink-0 lg:block" aria-label="Uitgebreide filters">
              <div className="sticky top-24 rounded-lg border border-border border-t-[3px] border-t-primary bg-card p-[22px] shadow-sm">
                <h2 className="mb-[18px] border-b border-border pb-3.5 font-display text-base font-semibold text-primary">Filters</h2>
                <SearchFilters filters={filters} onChange={handleFilterChange} onClear={clearFilters} facets={facets} preserveSelection hideLocation />
                <div className="mt-6">
                  <CommuteFilter value={commute} onChange={setCommute} />
                </div>
              </div>
            </aside>

            {/* Results */}
            <div className="min-w-0 flex-1">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-border pb-[18px]">
              <p className="min-w-0 text-sm font-semibold text-muted-foreground" aria-live="polite">
                {isLoading
                  ? "Aanbod laden..."
                  : totalCount > 0 ? `${totalCount} ${totalCount === 1 ? "woning" : "woningen"}${debouncedCity ? ` in ${debouncedCity}` : " gevonden"}` : "Geen exacte matches voor je zoekwensen"}
              </p>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="lg:hidden">
                      <SlidersHorizontal className="mr-2 h-4 w-4" />
                      Filters
                      {hasActiveFilters && (
                        <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                          !
                        </span>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left">
                    <SheetHeader>
                      <SheetTitle>Filters</SheetTitle>
                      <SheetDescription>Verfijn je zoekopdracht</SheetDescription>
                    </SheetHeader>
                    <div className="mt-6">
                      <SearchFilters filters={filters} onChange={handleFilterChange} onClear={clearFilters} facets={facets} preserveSelection hideLocation />
                      <div className="mt-6">
                        <CommuteFilter value={commute} onChange={setCommute} />
                      </div>
                    </div>
                  </SheetContent>
                </Sheet>
                {viewMode === "list" && (
                  <Select value={sort} onValueChange={(value) => setSort(value as typeof sort)}>
                    <SelectTrigger aria-label="Sorteren" className="h-10 w-[11.5rem] bg-background"><SelectValue>{sort === "price_asc" ? "Prijs oplopend" : sort === "price_desc" ? "Prijs aflopend" : "Nieuwste eerst"}</SelectValue></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">Nieuwste eerst</SelectItem>
                      <SelectItem value="price_asc">Prijs oplopend</SelectItem>
                      <SelectItem value="price_desc">Prijs aflopend</SelectItem>
                    </SelectContent>
                  </Select>
                )}
                <div className="flex overflow-hidden rounded-sm border border-input">
                  <Button
                    variant={viewMode === "list" ? "navy" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("list")}
                    className="rounded-none"
                    aria-label="Toon als lijst"
                    aria-pressed={viewMode === "list"}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "map" ? "navy" : "ghost"}
                    size="sm"
                    aria-label="Toon op kaart"
                    aria-pressed={viewMode === "map"}
                    onClick={() => setViewMode("map")}
                    className="rounded-none"
                  >
                    <MapIcon className="h-4 w-4" />
                  </Button>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    const url = window.location.href;
                    const title = `Woningen zoeken${debouncedCity ? ` in ${debouncedCity}` : ""}`;
                    if (navigator.share) {
                      try {
                        await navigator.share({ title, text: "Bekijk deze zoekopdracht op Woonaanbod NL", url });
                        return;
                      } catch {
                        // user cancelled - fall through to clipboard
                      }
                    }
                    try {
                      await navigator.clipboard.writeText(url);
                      setShareCopied(true);
                      toast({ title: "Link gekopieerd", description: "Deel hem met wie je wilt." });
                      setTimeout(() => setShareCopied(false), 2500);
                    } catch {
                      toast({ title: "Kopiëren mislukt", variant: "destructive" });
                    }
                  }}
                >
                  {shareCopied ? <Check className="mr-2 h-4 w-4" /> : <Share2 className="mr-2 h-4 w-4" />}
                  {shareCopied ? "Gekopieerd" : "Delen"}
                </Button>
                </div>
              </div>

              <IncomeBanner
                grossIncome={filters.grossIncome}
                listingType={filters.listingType}
                onClear={() => setFilters({ ...filters, grossIncome: undefined })}
              />
              {commuteActive && (
                <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm">
                  <div>
                    {commuteLoading ? (
                      <span className="text-muted-foreground">Reistijden berekenen…</span>
                    ) : (
                      <>
                        <strong>{matchCount ?? 0}</strong> woningen binnen{" "}
                        <strong>{commute?.maxMinutes} min</strong> {commute?.mode === "driving" ? "auto" : "fiets"} van{" "}
                        <strong>{commute?.address}</strong>
                      </>
                    )}
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => setCommute(null)}>
                    Wis
                  </Button>
                </div>
              )}
              <div aria-busy={isRefreshing} className={isRefreshing ? "opacity-60 transition-opacity" : "transition-opacity"}>
              {isLoading ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="rounded-lg border bg-card overflow-hidden">
                      <Skeleton className="aspect-[4/3] w-full" />
                      <div className="p-4 space-y-3">
                        <Skeleton className="h-5 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                        <div className="flex gap-4">
                          <Skeleton className="h-4 w-16" />
                          <Skeleton className="h-4 w-16" />
                        </div>
                        <Skeleton className="h-6 w-1/3" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : visibleListProperties && visibleListProperties.length > 0 ? (
              viewMode === "list" ? (
                  <>
                    <div className="property-grid">
                      {visibleListProperties.map((property) => (
                        <div key={property.id} className="contents">
                          <PropertyCard
                            property={property}
                            userIncome={filters.grossIncome}
                          />
                        </div>
                      ))}
                    </div>
                    {/* Infinite scroll trigger */}
                    <div ref={loadMoreRef} className="flex justify-center py-8">
                      {isFetchingNextPage && <Loader2 className="h-6 w-6 animate-spin text-primary" />}
                      {!hasNextPage && !commuteActive && properties.length > 12 && (
                        <p className="text-sm text-muted-foreground">Alle {totalCount} woningen geladen</p>
                      )}
                    </div>
                  </>
                ) : (
                  <div>
                  <div className="h-[500px] rounded-lg border overflow-hidden">
                    {isMapLoading ? (
                      <div className="flex items-center justify-center h-full">
                        <Skeleton className="h-full w-full" />
                      </div>
                    ) : (
                      <ExploreMap
                        properties={visibleMapProperties as any}
                        commute={commute ? { address: commute.address, lat: commute.lat, lng: commute.lng, mode: commute.mode } : null}
                      />
                    )}
                  </div>
                  {!isMapLoading && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      {commuteActive
                        ? `${visibleMapProperties.length} woningen op de kaart.`
                        : `${visibleMapProperties.length} van de ${totalCount} woningen hebben een bekende locatie en staan op de kaart.`}
                    </p>
                  )}
                  </div>
                )
              ) : (
                <div>
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Search className="mb-4 h-12 w-12 text-muted-foreground" />
                  <h3 className="font-display text-lg font-semibold">Geen woningen gevonden</h3>
                  <p className="text-muted-foreground">Er is nu geen aanbod dat aan al je zoekwensen voldoet.</p>
                  {hasActiveFilters && (
                    <Button variant="outline" className="mt-4" onClick={clearFilters}>
                      Filters wissen
                    </Button>
                  )}
                  <Button asChild variant="ghost" className="mt-2"><LocalizedLink to="/woonmelding">Ontvang een woonmelding</LocalizedLink></Button>
                </div>
                {alternativesEnabled && searchCity && <section aria-label="Alternatieven in de buurt" aria-busy={alternativesLoading}>
                  <h2 className="mb-2 font-display text-lg font-semibold">Alternatieven in de buurt van {searchCity}</h2>
                  <p className="mb-4 text-sm text-muted-foreground">Binnen ongeveer 30 km, met dezelfde prijsgrenzen en overige zoekfilters.</p>
                  {alternativesLoading ? <div className="flex items-center gap-2 py-6" role="status"><Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" />Woningen in de buurt zoeken...</div>
                    : alternativesError ? <p role="status" className="text-sm text-muted-foreground">Het aanbod in de buurt kon niet worden geladen. Probeer het later opnieuw.</p>
                    : alternatives && alternatives.length > 0 ? viewMode === "map" ? <div className="h-[500px] overflow-hidden rounded-lg border"><ExploreMap properties={alternatives} commute={null} /></div>
                    : <div className="property-grid">{dedupeProperties(alternatives).map(property => <PropertyCard key={property.id} property={property} userIncome={filters.grossIncome} />)}</div>
                    : <p className="text-sm text-muted-foreground">Ook in de buurt is nu geen passend aanbod gevonden. Je zoekwensen blijven behouden; pas eventueel zelf een filter aan.</p>}
                </section>}
                </div>
              )}
              </div>

              {/* Pagination removed - using infinite scroll */}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default SearchPage;
