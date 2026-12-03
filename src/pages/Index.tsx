import { useNavigate } from "@/lib/router-compat";
import { useTranslation } from "react-i18next";
import { L as Link } from "@/components/LocalizedLink";
import {
  ArrowRight,
  Search,
  MapPin,
  X,
} from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/seo/SEOHead";
import { useFeaturedProperties } from "@/hooks/useProperties";
import { Skeleton } from "@/components/ui/skeleton";
import PropertyCard from "@/components/properties/PropertyCard";
import AdSlot from "@/components/ads/AdSlot";
import { cityToSlug } from "@/lib/cities";
import { writeSearchBudget } from "@/lib/searchBudget";
import { matchCity, suggestCities } from "@/lib/fuzzyCity";
import { parseNaturalSearch } from "@/lib/naturalSearch";
import { useEffect, useState } from "react";
import { chooseHomeHighlight } from "@/lib/homeHighlight";
import { propertyPath } from "@/lib/propertyUrl";
import { propertyFacts } from "@/lib/propertyFacts";
import { optimizeImage } from "@/lib/imageOptimization";

const euro = (value: number) =>
  new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";


const useTopHuurCities = () =>
  useQuery({
    queryKey: ["top-huur-cities-home"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("properties")
        .select("city")
        .eq("listing_type", "huur")
        .eq("status", "actief");
      if (error) throw error;
      const counts = new Map<string, number>();
      (data ?? []).forEach((r: { city: string | null }) => {
        if (!r.city) return;
        counts.set(r.city, (counts.get(r.city) ?? 0) + 1);
      });
      return Array.from(counts.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8);
    },
    staleTime: 5 * 60 * 1000,
  });

const Index = () => {
  const { t } = useTranslation();
  const { data: properties, isLoading } = useFeaturedProperties();
  const { data: popularCities = [] } = useTopHuurCities();
  const [query, setQuery] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const navigate = useNavigate();
  const [showSuggest, setShowSuggest] = useState(false);
  const { data: allCities = [] } = useQuery({
    queryKey: ["all-city-names"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_city_counts");
      if (error) throw error;
      return ((data ?? []) as { city: string }[]).map((r) => r.city).filter(Boolean);
    },
    staleTime: 30 * 60 * 1000,
  });
  const suggestions = showSuggest ? suggestCities(query, allCities) : [];

  const goSearch = (raw: string) => {
    const params = new URLSearchParams();
    const text = raw.trim();
    // Gewone taal ("appartement in Utrecht onder 1200") wordt naar bestaande filters vertaald.
    const parsed = text ? parseNaturalSearch(text, allCities) : null;
    if (parsed?.structured) {
      if (parsed.city) params.set("locatie", parsed.city);
      if (parsed.propertyType) params.set("type", parsed.propertyType);
      if (parsed.listingType) params.set("aanbod", parsed.listingType);
      if (parsed.minBedrooms) params.set("min_kamers", String(parsed.minBedrooms));
      writeSearchBudget(params, {
        minPrice: parsed.minPrice ?? (minPrice ? Number(minPrice) : undefined),
        maxPrice: parsed.maxPrice ?? (maxPrice ? Number(maxPrice) : undefined),
      });
      navigate(`/woning-zoeken?${params.toString()}`);
      return;
    }
    const city = text ? matchCity(text, allCities) : null;
    const hasBudget = !!(minPrice || maxPrice);
    if (city && !hasBudget) {
      navigate(`/huurwoningen/${cityToSlug(city)}`);
      return;
    }
    if (text) params.set("locatie", city ?? text);
    writeSearchBudget(params, { minPrice: minPrice ? Number(minPrice) : undefined, maxPrice: maxPrice ? Number(maxPrice) : undefined });
    navigate(`/zoeken${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggest(false);
    goSearch(query);
  };


  const featured = properties?.slice(0, 13) ?? [];
  const [highlightId, setHighlightId] = useState<string | null>(null);
  useEffect(() => {
    let previousId: string | null = null;
    try { previousId = sessionStorage.getItem("home-highlight"); } catch { /* Storage can be disabled. */ }
    const chosen = chooseHomeHighlight(properties?.slice(0, 13) ?? [], previousId);
    if (!chosen) return;
    setHighlightId(chosen.id);
    try { sessionStorage.setItem("home-highlight", chosen.id); } catch { /* Random selection still works without storage. */ }
  }, [properties]);
  const highlight = featured.find((p) => p.id === highlightId)
    ?? featured.find((p) => p.images?.[0] && p.status === "actief");
  const gridItems = featured.filter((p: any) => p.id !== highlight?.id).slice(0, 12);
  const [alertEmail, setAlertEmail] = useState("");
  const fallbackCities = ["Amsterdam", "Rotterdam", "Utrecht", "Den Haag", "Eindhoven", "Groningen"];
  const heroCities = (popularCities.length ? popularCities.map((c) => c.name) : fallbackCities).slice(0, 6);
  const cityTiles: { name: string; count?: number }[] = popularCities.length
    ? popularCities.slice(0, 6)
    : fallbackCities.map((name) => ({ name }));

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={t("meta.homeTitle")}
        description={t("meta.homeDesc")}
        canonical="/"
      />

      <Header />

      {/* HERO: zoeken links, uitgelichte woning rechts */}
      <section className="bg-background">
        <div className="container grid items-start gap-8 pb-0 pt-4 md:pb-4 md:pt-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-10">
          <div className="min-w-0">
            <h1 className="max-w-xl font-display text-[2rem] font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {t("home.h1")}
            </h1>
            <p className="mt-2 hidden max-w-lg text-sm text-muted-foreground sm:block md:mt-4 md:text-lg">{t("home.h1Sub")}</p>

            <form onSubmit={onSearch} className="mt-4 rounded-2xl md:mt-6 bg-card p-3 shadow-card md:p-0">
              <div className="grid gap-3 md:grid-cols-[1.5fr_1fr_1fr_auto] md:gap-0">
                <div className="relative min-w-0 md:px-5 md:py-3">
                  <label htmlFor="home-locatie" className="block text-xs font-bold text-foreground">{t("home.location")}</label>
                  <div className="relative">
                    <input
                      id="home-locatie"
                      value={query}
                      onChange={(e) => { setQuery(e.target.value); setShowSuggest(true); }}
                      onFocus={() => setShowSuggest(true)}
                      onBlur={() => setTimeout(() => setShowSuggest(false), 150)}
                      autoComplete="off"
                      placeholder={t("home.locationPlaceholder")}
                      className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 pr-9 text-sm text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-ring md:mt-0 md:h-7 md:rounded-none md:border-0 md:bg-transparent md:px-0 md:focus:ring-0"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        aria-label={t("home.clear")}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground md:right-0"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                    {suggestions.length > 0 && (
                      <ul className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-border bg-card text-left shadow-lg">
                        {suggestions.map((c) => (
                          <li key={c}>
                            <button
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => { setQuery(c); setShowSuggest(false); goSearch(c); }}
                              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-secondary"
                            >
                              <MapPin className="h-4 w-4 text-muted-foreground" />
                              <span>{c}</span>
                              <span className="ml-auto text-xs text-muted-foreground">plaats</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="hidden md:contents">
                  <div className="min-w-0 md:border-l md:border-border md:px-5 md:py-3">
                    <label htmlFor="home-min" className="block text-xs font-bold text-foreground">{t("home.minPrice")}</label>
                    <select
                      id="home-min"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-2 text-sm text-muted-foreground md:mt-0 md:h-7 md:border-0 md:bg-transparent md:px-0"
                    >
                      <option value="">{t("home.noMinimum")}</option>
                      <option value="500">€ 500</option>
                      <option value="750">€ 750</option>
                      <option value="1000">€ 1.000</option>
                      <option value="1250">€ 1.250</option>
                      <option value="1500">€ 1.500</option>
                    </select>
                  </div>
                  <div className="min-w-0 md:border-l md:border-border md:px-5 md:py-3">
                    <label htmlFor="home-max" className="block text-xs font-bold text-foreground">{t("home.maxPrice")}</label>
                    <select
                      id="home-max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-2 text-sm text-muted-foreground md:mt-0 md:h-7 md:border-0 md:bg-transparent md:px-0"
                    >
                      <option value="">{t("home.noMaximum")}</option>
                      <option value="750">€ 750</option>
                      <option value="1000">€ 1.000</option>
                      <option value="1500">€ 1.500</option>
                      <option value="2000">€ 2.000</option>
                      <option value="3000">€ 3.000</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-accent px-8 text-base font-bold text-accent-foreground transition-colors hover:bg-accent/90 md:h-auto md:rounded-l-none md:rounded-r-2xl"
                >
                  {t("home.searchBtn")}
                  <Search className="h-4 w-4 md:hidden" />
                </button>
              </div>
            </form>

            <div className="-mx-4 mt-3 flex items-center gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:mt-4 md:flex-wrap md:overflow-visible md:px-0">
              <span className="shrink-0 text-sm font-semibold text-muted-foreground">{t("hero.popular")}</span>
              {heroCities.map((name) => (
                <Link
                  key={name}
                  to={`/huurwoningen/${cityToSlug(name)}`}
                  className="shrink-0 rounded-full border border-border bg-card px-3.5 py-1 text-sm font-semibold text-foreground transition-colors hover:border-foreground"
                >
                  {name}
                </Link>
              ))}
            </div>
          </div>

          {/* Uitgelichte woning */}
          {highlight ? (
            <Link to={propertyPath(highlight)} className="group hidden overflow-hidden rounded-3xl bg-primary text-primary-foreground shadow-card lg:block">
              <div className="relative aspect-[16/7] overflow-hidden">
                <img
                  src={optimizeImage(highlight.images?.[0] ?? "", { width: 800, height: 350, quality: 74 })}
                  alt={propertyFacts(highlight).listingTitle}
                  width={800}
                  height={350}
                  fetchPriority="high"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span className="absolute left-4 top-4 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
                  {new Date(highlight.created_at).toDateString() === new Date().toDateString() ? "Vandaag geplaatst" : "Nieuw"}
                </span>
              </div>
              <div className="p-6">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">Uitgelicht</p>
                <p className="mt-2 flex items-baseline gap-2">
                  <span className="font-display text-4xl font-extrabold tracking-tight">{euro(Number(highlight.price))}</span>
                  <span className="text-sm text-primary-foreground/75">per maand</span>
                </p>
                <p className="mt-2 line-clamp-1 font-display text-xl font-bold">{propertyFacts(highlight).listingTitle}</p>
                <p className="mt-1 text-sm text-primary-foreground/70">
                  {[highlight.city, highlight.bedrooms ? `${highlight.bedrooms} ${highlight.bedrooms === 1 ? "slaapkamer" : "slaapkamers"}` : null].filter(Boolean).join(" · ")}
                </p>
                {highlight.source_url ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      window.open(highlight.source_url as string, "_blank", "noopener,noreferrer");
                    }}
                    className="mt-5 h-12 w-full rounded-xl bg-success text-base font-bold text-success-foreground transition-colors hover:bg-success/90"
                  >
                    Direct reageren
                  </button>
                ) : null}
              </div>
            </Link>
          ) : (
            <div className="hidden aspect-[4/3] rounded-3xl bg-primary/90 lg:block" aria-hidden />
          )}
        </div>
      </section>

      {/* NIEUW AANBOD */}
      <section className="pb-14 pt-6 md:pb-16 md:pt-10">
        <div className="container">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-display text-xl font-extrabold tracking-tight text-foreground md:text-3xl">{t("home.newestTitle")}</h2>
              <p className="mt-1 hidden text-sm text-muted-foreground sm:block">{t("home.newestSub")}</p>
            </div>
            <Link to="/vandaag" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-foreground hover:text-accent">
              <span className="hidden sm:inline">{t("home.allNew")}</span>
              <span className="sm:hidden">Alles</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="property-grid">
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="pc-skel h-[420px] rounded-2xl" />)
              : gridItems.map((p: any, index: number) => (
                  <PropertyCard key={p.id} property={p} priority={index === 0} />
                ))}
          </div>
          {/* Advertentie onder het raster, zodat elke rij woningen vol blijft. */}
          <AdSlot slotKey="homepage" advertiser="Huurwoningen.nl" className="mt-6" />
        </div>
      </section>

      {/* ZO WERKT HET */}
      <section className="pb-14 md:pb-16">
        <div className="container">
          <div className="grid overflow-hidden rounded-3xl bg-card shadow-card md:grid-cols-[minmax(0,0.8fr)_repeat(3,minmax(0,1fr))]">
            <div className="bg-primary p-7 text-primary-foreground md:p-9">
              <p className="text-sm font-bold text-accent">{t("home.stepsBadge")}</p>
              <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight md:text-3xl">{t("home.stepsTitle")}</h2>
            </div>
            {[
              { n: "01", t: t("home.step1Title"), d: t("home.step1Desc") },
              { n: "02", t: t("home.step2Title"), d: t("home.step2Desc") },
              { n: "03", t: t("home.step3Title"), d: t("home.step3Desc") },
            ].map((s) => (
              <div key={s.n} className="border-t border-border p-7 md:border-l md:border-t-0 md:p-9">
                <p className="text-sm font-bold text-accent">{s.n}</p>
                <h3 className="mt-2 font-display text-xl font-bold text-foreground">{s.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* POPULAIRE STEDEN */}
      <section className="pb-14 md:pb-16">
        <div className="container">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground md:text-3xl">{t("home.citiesTitle")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t("home.citiesSub")}</p>
            </div>
            <Link to="/woonaanbod-per-stad" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-foreground hover:text-accent">
              {t("home.allCities")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {cityTiles.map((c) => (
              <Link
                key={c.name}
                to={`/huurwoningen/${cityToSlug(c.name)}`}
                className="group flex min-h-32 flex-col justify-between rounded-2xl bg-card p-5 shadow-card transition-shadow hover:shadow-card-hover"
              >
                <div>
                  <h3 className="font-display text-lg font-bold text-foreground">{c.name}</h3>
                  {c.count ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {c.count === 1 ? t("home.rentalCount", { n: c.count }) : t("home.rentalsCount", { n: c.count })}
                    </p>
                  ) : null}
                </div>
                <span className="mt-6 text-sm font-bold text-accent">Bekijk woningen →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* PROMOBLOKKEN */}
      <section className="pb-14 md:pb-16">
        <div className="container grid gap-4 lg:grid-cols-2">
          <div className="grid grid-cols-1 items-center gap-4 rounded-2xl bg-card p-6 shadow-card sm:grid-cols-[minmax(0,1fr)_auto] md:p-8">
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-foreground">Makelaar of verhuurder?</h2>
              <p className="mt-1 text-sm text-muted-foreground">Plaats je volledige woningaanbod gratis en bereik extra woningzoekers.</p>
            </div>
            <Link to="/voor-makelaars" className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-accent px-5 text-sm font-bold text-accent-foreground transition-colors hover:bg-accent/90">
              Plaats je aanbod gratis
            </Link>
          </div>
          <div className="grid grid-cols-1 items-center gap-4 rounded-2xl bg-accent/15 p-6 sm:grid-cols-[minmax(0,1fr)_auto] md:p-8">
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-foreground">Verhuizen? Pak je welkomstcadeau bij energie</h2>
              <p className="mt-1 text-sm text-muted-foreground">Vergelijk gas en stroom en zie welke overstap bij je past.</p>
            </div>
            <Link to="/energie" className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90">
              Naar vergelijker
            </Link>
          </div>
        </div>
      </section>

      {/* GRATIS ALERT */}
      <section className="pb-16 md:pb-20">
        <div className="container">
          <div className="grid items-center gap-6 rounded-3xl bg-primary p-7 text-primary-foreground md:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
            <div className="min-w-0">
              <span className="inline-flex rounded-full bg-primary-foreground/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em]">
                {t("home.alertBadge")}
              </span>
              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight md:text-4xl">{t("home.alertTitle")}</h2>
              <p className="mt-2 max-w-xl text-sm text-primary-foreground/75">{t("home.alertSub")}</p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigate(`/woonmelding${alertEmail.trim() ? `?email=${encodeURIComponent(alertEmail.trim())}` : ""}`);
              }}
              className="flex flex-col gap-2 rounded-2xl bg-card p-2 sm:flex-row"
            >
              <label htmlFor="home-alert-email" className="sr-only">Je e-mailadres</label>
              <input
                id="home-alert-email"
                type="email"
                value={alertEmail}
                onChange={(e) => setAlertEmail(e.target.value)}
                placeholder="Je e-mailadres"
                className="h-12 min-w-0 flex-1 rounded-xl bg-transparent px-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-hidden"
              />
              <button type="submit" className="h-12 shrink-0 rounded-xl bg-accent px-6 text-base font-bold text-accent-foreground transition-colors hover:bg-accent/90">
                {t("home.alertBtn")}
              </button>
            </form>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
