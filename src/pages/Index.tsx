import { useNavigate } from "@/lib/router-compat";
import { useTranslation } from "react-i18next";
import { L as Link } from "@/components/LocalizedLink";
import {
  ArrowRight,
  Home,
  Building2,
  BedDouble,
} from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/seo/SEOHead";
import { useFeaturedProperties } from "@/hooks/useProperties";
import { Skeleton } from "@/components/ui/skeleton";
import PropertyCard from "@/components/properties/PropertyCard";
import AdSlot from "@/components/ads/AdSlot";
import { cityToSlug } from "@/lib/cities";
import { naturalSearchParams } from "@/lib/naturalSearch";
import HomeSearch from "@/components/home/HomeSearch";
import { roomLabel } from "@/lib/roomFacts";
import { mergeCityCounts } from "@/lib/cityName";
import { useEffect, useState } from "react";
import { chooseHomeHighlight } from "@/lib/homeHighlight";
import { orderProviderListings } from "@/lib/providerOrder";
import { homePopularCityTiles, HOME_POPULAR_CITY_QUERIES } from "@/lib/homePopularCities";
import { propertyPath } from "@/lib/propertyUrl";
import { propertyFacts } from "@/lib/propertyFacts";
import { optimizeImage } from "@/lib/imageOptimization";

const euro = (value: number) =>
  new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";


const useHomeCityCounts = () =>
  useQuery({
    queryKey: ["home-popular-city-counts"],
    queryFn: async () => {
      const results = await Promise.all(
        HOME_POPULAR_CITY_QUERIES.map(async ({ name, cities }) => {
          const { count, error } = await supabase
            .from("properties")
            .select("city", { count: "exact", head: true })
            .eq("listing_type", "huur")
            .eq("status", "actief")
            .in("city", cities);
          if (error) throw error;
          return { name, count: count ?? 0 };
        }),
      );
      return results;
    },
    staleTime: 5 * 60 * 1000,
  });

const Index = () => {
  const { t } = useTranslation();
  const { data: properties, isLoading } = useFeaturedProperties();
  const { data: homeCityCounts = [] } = useHomeCityCounts();
  const navigate = useNavigate();
  const { data: allCities = [] } = useQuery({
    queryKey: ["all-city-names"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_city_counts");
      if (error) throw error;
      return mergeCityCounts((data ?? []) as { city: string; count: number }[]).map((r) => r.city);
    },
    staleTime: 30 * 60 * 1000,
  });
  const { data: rentalTotal } = useQuery({
    queryKey: ["home-rental-total"],
    queryFn: async () => {
      const { count, error } = await supabase.from("properties").select("id", { count: "exact", head: true })
        .eq("status", "actief").eq("listing_type", "huur");
      if (error) throw error;
      return count ?? 0;
    },
    staleTime: 10 * 60 * 1000,
  });
  const featured = properties?.slice(0, 14) ?? [];
  const [highlightId, setHighlightId] = useState<string | null>(null);
  useEffect(() => {
    let previousId: string | null = null;
    try { previousId = sessionStorage.getItem("home-highlight"); } catch { /* Storage can be disabled. */ }
    const chosen = chooseHomeHighlight(properties?.slice(0, 14) ?? [], previousId);
    if (!chosen) return;
    setHighlightId(chosen.id);
    try { sessionStorage.setItem("home-highlight", chosen.id); } catch { /* Random selection still works without storage. */ }
  }, [properties]);
  const highlight = featured.find((p) => p.id === highlightId)
    ?? featured.find((p) => p.images?.[0] && p.status === "actief");
  const gridItems = orderProviderListings(featured.filter((p) => p.id !== highlight?.id)).slice(0, 12);
  const [alertEmail, setAlertEmail] = useState("");
  // Populaire steden op de homepage zijn vast: Amsterdam, Eindhoven, Almere en Den Bosch.
  const cityTiles = homePopularCityTiles(homeCityCounts);
  const heroCities = cityTiles.map((c) => c.name);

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
            <h1 className="max-w-xl font-display text-[1.75rem] font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              {t("home.h1")}
            </h1>
            <p className="mt-2 min-h-6 max-w-lg text-sm text-muted-foreground md:mt-3 md:text-base">
              {rentalTotal ? t("home.rentalsNow", { n: rentalTotal.toLocaleString("nl-NL") }) : t("home.h1Sub")}
            </p>

            <div className="mt-4 md:mt-6">
              <HomeSearch cities={allCities} onSearch={(parsed, unsupported) => {
                if (parsed.city && !parsed.structured && unsupported.length === 0) {
                  navigate(`/huurwoningen/${cityToSlug(parsed.city)}`);
                  return;
                }
                const params = naturalSearchParams(parsed);
                if (unsupported.length) params.set("niet_toegepast", unsupported.join(", "));
                navigate(`/woning-zoeken?${params.toString()}`);
              }} />
            </div>

            {/* Drie snelblokken onder de zoekbalk */}
            <div className="mt-3 grid grid-cols-3 gap-2 md:mt-4 md:gap-3">
              {([
                { to: "/huurwoningen", label: t("nav.categories.rentals"), desc: t("nav.categories.rentalsDesc"), Icon: Home },
                { to: "/appartement-huren", label: t("nav.categories.apartments"), desc: t("nav.categories.apartmentsDesc"), Icon: Building2 },
                { to: "/kamer-huren", label: t("nav.categories.rooms"), desc: t("nav.categories.roomsDesc"), Icon: BedDouble },
              ] as const).map(({ to, label, desc, Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="group flex min-h-14 flex-col justify-center gap-0.5 rounded-lg bg-card px-1 py-2 text-center shadow-card transition-shadow hover:shadow-card-hover sm:px-4 sm:py-3 sm:text-left"
                >
                  <span className="flex items-center justify-center gap-1.5 text-[0.8125rem] font-bold text-foreground sm:justify-start sm:text-sm md:text-base">
                    <Icon className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" />
                    {label}
                  </span>
                  <span className="hidden text-xs text-muted-foreground sm:block">{desc}</span>
                </Link>
              ))}
            </div>

            <div className="-mx-4 mt-3 flex items-center gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:mt-4 md:flex-wrap md:overflow-visible md:px-0">
              <span className="shrink-0 text-sm font-semibold text-muted-foreground">{t("hero.popular")}</span>
              {heroCities.map((name) => (
                <Link
                  key={name}
                  to={`/huurwoningen/${cityToSlug(name)}`}
                  className="shrink-0 text-sm font-semibold text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
                >
                  {name}
                </Link>
              ))}
            </div>
          </div>

          {/* Uitgelichte woning: zelfde rustige kaartstijl als het raster, alleen op breed scherm */}
          {highlight ? (
            <Link to={propertyPath(highlight)} className="group hidden overflow-hidden rounded-lg bg-card shadow-card transition-shadow hover:shadow-card-hover lg:block">
              <div className="aspect-[16/9] overflow-hidden bg-muted">
                <img
                  src={optimizeImage(highlight.images?.[0] ?? "", { width: 800, height: 450, quality: 74 })}
                  alt={propertyFacts(highlight).listingTitle}
                  width={800}
                  height={450}
                  fetchPriority="high"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 p-5">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("home.highlightLabel")}</p>
                  <p className="mt-1 flex items-baseline gap-1.5">
                    <span className="font-display text-2xl font-bold tracking-tight text-foreground">{euro(Number(highlight.price))}</span>
                    <span className="text-xs text-muted-foreground">per maand</span>
                  </p>
                  <p className="mt-1 truncate font-display text-base font-semibold text-foreground">{propertyFacts(highlight).listingTitle}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {[highlight.surface_area ? `${highlight.surface_area} m²` : null, roomLabel(highlight)].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <span className="inline-flex h-11 shrink-0 items-center gap-2 rounded-md bg-accent px-4 text-sm font-bold text-accent-foreground group-hover:bg-accent/90">
                  Bekijk woning <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ) : (
            <div className="hidden aspect-[4/3] rounded-lg bg-muted lg:block" aria-hidden />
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
              ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="pc-skel h-[400px] rounded-lg" />)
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
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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

      {/* EIGEN WERKWIJZE */}
      <section className="border-y bg-muted/30 py-10 md:py-14">
        <div className="container">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">Onze werkwijze</p>
              <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-foreground md:text-3xl">Niet alleen meer aanbod, ook meer duidelijkheid</h2>
              <p className="mt-4 leading-relaxed text-muted-foreground">Woonaanbod NL helpt je advertenties uit verschillende bronnen met dezelfde filters te doorzoeken. Daarnaast zie je bij lokale cijfers welke steekproef is gebruikt en welke beperkingen daarbij horen.</p>
              <div className="mt-5 flex flex-wrap gap-4 text-sm font-bold">
                <Link to="/transparantie" className="text-primary underline underline-offset-4">Zo werken wij</Link>
                <Link to="/over" className="text-primary underline underline-offset-4">Over Woonaanbod NL</Link>
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-3">
              <article className="rounded-2xl border bg-card p-5">
                <h3 className="font-display text-lg font-bold">Advertenties, geen beloftes</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Een actieve advertentie is geen garantie dat de woning nog beschikbaar is. Controleer de actuele status bij de aanbieder voordat je reageert.</p>
              </article>
              <article className="rounded-2xl border bg-card p-5">
                <h3 className="font-display text-lg font-bold">Cijfers met context</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Een mediaan is de middelste vraagprijs in de steekproef. Dubbele advertenties en ontbrekende gegevens kunnen het beeld beïnvloeden.</p>
              </article>
              <article className="rounded-2xl border bg-card p-5">
                <h3 className="font-display text-lg font-bold">AI alleen als zoekhulp</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">De zoekhulp zet je woorden om naar filters. AI vult geen prijzen, foto's, beschikbaarheid of andere woningfeiten aan.</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* PROMOBLOKKEN */}
      <section className="py-14 md:py-16">
        <div className="container grid gap-4">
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
