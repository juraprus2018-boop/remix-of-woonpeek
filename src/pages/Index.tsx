import { useNavigate } from "@/lib/router-compat";
import { useTranslation } from "react-i18next";
import { L as Link } from "@/components/LocalizedLink";
import { Home, SlidersHorizontal, ExternalLink } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/seo/SEOHead";
import { useFeaturedProperties } from "@/hooks/useProperties";
import { Skeleton } from "@/components/ui/skeleton";
import PropertyCard from "@/components/properties/PropertyCard";
import AdSlot from "@/components/ads/AdSlot";
import HomeSearch from "@/components/home/HomeSearch";
import SectionHeader from "@/components/site/SectionHeader";
import { bandPhotoStyle } from "@/components/site/PageHeaderBand";
import { cityToSlug } from "@/lib/cities";
import { naturalSearchParams } from "@/lib/naturalSearch";
import { mergeCityCounts } from "@/lib/cityName";
import { orderProviderListings } from "@/lib/providerOrder";
import { homePopularCityTiles, HOME_POPULAR_CITY_QUERIES } from "@/lib/homePopularCities";
import { optimizeImage } from "@/lib/imageOptimization";
import { supabase } from "@/integrations/supabase/client";

/** Count and one recent listing photo per fixed homepage city. */
const useHomeCities = () =>
  useQuery({
    queryKey: ["home-popular-cities"],
    queryFn: async () =>
      Promise.all(
        HOME_POPULAR_CITY_QUERIES.map(async ({ name, cities }) => {
          const base = () => supabase.from("properties")
            .select("images", { count: "exact" })
            .eq("listing_type", "huur")
            .eq("status", "actief")
            .in("city", cities);
          const { data, count, error } = await base().order("created_at", { ascending: false }).order("id").limit(4);
          if (error) throw error;
          const image = (data ?? []).map((row) => row.images?.[0]).find(Boolean) ?? null;
          return { name, count: count ?? 0, image };
        }),
      ),
    staleTime: 5 * 60 * 1000,
  });

const Index = () => {
  const { t } = useTranslation();
  const { data: properties, isLoading } = useFeaturedProperties();
  const { data: homeCities = [] } = useHomeCities();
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
  const gridItems = orderProviderListings(properties ?? []).slice(0, 12);
  const [alertEmail, setAlertEmail] = useState("");
  // Populaire steden op de homepage zijn vast: Amsterdam, Eindhoven, Almere en Den Bosch.
  const cityTiles = homePopularCityTiles(homeCities).map((tile) => ({
    ...tile,
    image: homeCities.find((c) => c.name === tile.name)?.image ?? null,
  }));
  const otherCities = allCities.filter((name) => !cityTiles.some((tile) => tile.name === name)).slice(0, 12);

  const highlights = [
    { Icon: Home, title: t("site.highlights.t1"), text: t("site.highlights.d1") },
    { Icon: SlidersHorizontal, title: t("site.highlights.t2"), text: t("site.highlights.d2") },
    { Icon: ExternalLink, title: t("site.highlights.t3"), text: t("site.highlights.d3") },
  ];
  const steps = [1, 2, 3].map((n) => ({ n: `0${n}`, title: t(`site.steps.t${n}`), text: t(`site.steps.d${n}`) }));
  const principles = [1, 2, 3].map((n) => ({ title: t(`site.principles.t${n}`), text: t(`site.principles.d${n}`) }));

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={t("meta.homeTitle")}
        description={t("meta.homeDesc")}
        canonical="/"
      />

      <Header />

      {/* HERO: één zoekblok op de sfeerfoto */}
      <section className="photo-band pb-16 pt-12 md:pb-24 md:pt-[76px]" style={bandPhotoStyle}>
        <div className="container">
          <div className="max-w-[780px]">
            <span className="mb-4 inline-flex items-center gap-2.5 text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-[#E2E8F3] before:inline-block before:h-[3px] before:w-[26px] before:rounded-sm before:bg-accent">
              {t("site.hero.eyebrow")}
            </span>
            <h1 className="font-display text-[1.875rem] font-semibold leading-[1.15] md:text-[2.75rem]">{t("site.hero.title")}</h1>
            <p className="mb-6 mt-4 max-w-[640px] text-base leading-relaxed text-[#D6DFEE] md:mb-[34px] md:text-lg">{t("site.hero.subtitle")}</p>
          </div>

          <HomeSearch cities={allCities} onSearch={(parsed, unsupported) => {
            if (parsed.city && !parsed.structured && unsupported.length === 0) {
              navigate(`/huurwoningen/${cityToSlug(parsed.city)}`);
              return;
            }
            const params = naturalSearchParams(parsed);
            if (unsupported.length) params.set("niet_toegepast", unsupported.join(", "));
            navigate(`/woning-zoeken?${params.toString()}`);
          }} />

          <div className="mt-[18px] flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-[#D2DCEB]">
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
              <span className="font-medium text-[#A7B6CE]">{t("site.hero.popular")}</span>
              {cityTiles.map((city) => (
                <Link
                  key={city.name}
                  to={`/huurwoningen/${cityToSlug(city.name)}`}
                  className="font-medium text-white underline decoration-white/35 underline-offset-[3px] transition-colors hover:decoration-accent"
                >
                  {city.name}
                </Link>
              ))}
            </div>
            <Link to="/woning-zoeken" className="inline-flex items-center gap-1.5 font-semibold text-white hover:underline underline-offset-[3px]">
              {t("site.hero.advanced")} <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>
      </section>

      {/* DRIE KERNPUNTEN, half over de foto */}
      <section className="relative z-10 -mt-[38px] pb-4">
        <div className="container">
          <div className="grid overflow-hidden rounded-lg border border-border border-t-[3px] border-t-accent bg-card shadow-md md:grid-cols-3">
            {highlights.map(({ Icon, title, text }) => (
              <div key={title} className="flex items-start gap-4 border-border px-6 py-5 max-md:border-t max-md:first:border-t-0 md:border-l md:px-7 md:py-6 md:first:border-l-0">
                <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-md bg-accent-soft text-primary" aria-hidden="true">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="mb-1 font-display text-[0.96875rem] font-semibold leading-snug text-primary">{title}</h2>
                  <p className="text-[0.84375rem] leading-normal text-muted-foreground">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NIEUWSTE HUURWONINGEN */}
      <section className="pb-14 pt-10 md:pb-[72px] md:pt-14">
        <div className="container">
          <SectionHeader
            eyebrow={t("site.newest.eyebrow")}
            title={t("site.newest.title")}
            text={t("site.newest.sub")}
            action={<Link to="/vandaag" className="section-link">{t("site.newest.all")} <span aria-hidden="true">&rarr;</span></Link>}
          />
          <div className="property-grid">
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="pc-skel h-[400px] rounded-lg" />)
              : gridItems.map((p, index) => (
                  <PropertyCard key={p.id} property={p} priority={index === 0} />
                ))}
          </div>
          {/* Advertentie onder het raster, zodat elke rij woningen vol blijft. */}
          <AdSlot slotKey="homepage" advertiser="Huurwoningen.nl" className="mt-8" />
        </div>
      </section>

      {/* HUURWONINGEN PER STAD */}
      <section className="border-y border-cream-border bg-surface-cream py-14 md:py-[72px]">
        <div className="container">
          <SectionHeader
            eyebrow={t("site.cities.eyebrow")}
            title={t("site.cities.title")}
            text={t("site.cities.sub")}
            action={<Link to="/woonaanbod-per-stad" className="section-link">{t("site.cities.all")} <span aria-hidden="true">&rarr;</span></Link>}
          />
          <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {cityTiles.map((city) => (
              <Link
                key={city.name}
                to={`/huurwoningen/${cityToSlug(city.name)}`}
                className="group relative flex h-[210px] flex-col justify-end overflow-hidden rounded-lg border border-primary/10 bg-primary p-5 text-white shadow-sm transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:hover:translate-y-0"
              >
                {city.image && (
                  <img
                    src={optimizeImage(city.image, { width: 480, height: 320, quality: 70 })}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    width={480}
                    height={320}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
                  />
                )}
                <span className="absolute inset-0 bg-linear-to-b from-[hsl(221_57%_10%/0.15)] from-20% to-[hsl(221_57%_10%/0.86)]" aria-hidden="true" />
                <span className="relative z-[2]">
                  <span className="mb-1 block font-display text-xl font-semibold">{city.name}</span>
                  <span className="text-[0.84375rem] font-medium text-[#E2E8F3]">
                    {city.count
                      ? city.count === 1 ? t("site.cities.countOne", { n: city.count }) : t("site.cities.count", { n: city.count.toLocaleString("nl-NL") })
                      : t("site.cities.view")}
                  </span>
                </span>
              </Link>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {otherCities.map((name) => (
              <Link
                key={name}
                to={`/huurwoningen/${cityToSlug(name)}`}
                className="group flex items-center justify-between gap-2 rounded-md border border-border bg-card px-4 py-3 text-[0.90625rem] font-medium text-primary transition-colors hover:border-primary hover:bg-surface-subtle"
              >
                <span className="min-w-0 truncate">{name}</span>
                <span className="text-[0.8125rem] text-muted-foreground transition-colors group-hover:text-accent" aria-hidden="true">&rarr;</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOE WERKT HET */}
      <section className="py-14 md:py-[72px]">
        <div className="container">
          <SectionHeader
            eyebrow={t("site.steps.eyebrow")}
            title={t("site.steps.title")}
            text={t("site.steps.sub")}
            action={<Link to="/over" className="section-link">{t("site.steps.more")} <span aria-hidden="true">&rarr;</span></Link>}
          />
          <div className="grid gap-5 md:grid-cols-3 md:gap-7">
            {steps.map((step) => (
              <article key={step.n} className="rounded-lg border border-border border-t-[3px] border-t-primary bg-card px-7 py-[30px] shadow-sm">
                <p className="mb-4 font-display text-[1.75rem] font-bold leading-none text-accent">{step.n}</p>
                <h3 className="mb-2.5 font-display text-lg font-semibold text-primary">{step.title}</h3>
                <p className="text-[0.9375rem] leading-[1.65] text-muted-foreground">{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* TRANSPARANTIE EN WOONALERT */}
      <section className="border-y border-border bg-surface-subtle py-14 md:py-[72px]">
        <div className="container">
          <SectionHeader eyebrow={t("site.principles.eyebrow")} title={t("site.principles.title")} text={t("site.principles.sub")} />
          <div className="grid gap-5 md:grid-cols-3 md:gap-8">
            {principles.map((item) => (
              <div key={item.title} className="rounded-md border border-border bg-card px-[26px] py-6">
                <div className="mb-3.5 h-[3px] w-8 rounded-sm bg-accent" aria-hidden="true" />
                <h3 className="mb-2 font-display text-[1.0625rem] font-semibold text-primary">{item.title}</h3>
                <p className="text-[0.90625rem] leading-[1.6] text-muted-foreground">{item.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid items-center gap-7 rounded-lg bg-linear-to-br from-primary to-[hsl(221_50%_22%)] p-8 text-white shadow-md md:mt-[52px] lg:grid-cols-[1.15fr_1fr] lg:gap-9 lg:px-[46px] lg:py-[42px]">
            <div className="min-w-0">
              <h2 className="mb-2.5 font-display text-[1.5625rem] font-semibold text-white">{t("site.alert.title")}</h2>
              <p className="text-[0.9375rem] leading-[1.6] text-[#CBD5E4]">{t("site.alert.sub")}</p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigate(`/woonmelding${alertEmail.trim() ? `?email=${encodeURIComponent(alertEmail.trim())}` : ""}`);
              }}
              className="flex flex-wrap gap-2.5"
            >
              <label htmlFor="home-alert-email" className="sr-only">{t("site.alert.email")}</label>
              <input
                id="home-alert-email"
                type="email"
                value={alertEmail}
                onChange={(e) => setAlertEmail(e.target.value)}
                placeholder={t("site.alert.email")}
                className="h-12 min-w-0 flex-[1_1_200px] rounded-md border border-white/30 bg-white/10 px-3.5 text-[0.9375rem] text-white placeholder:text-[#B8C5DA] focus:border-white focus:bg-white/15 focus:outline-hidden"
              />
              <button type="submit" className="h-12 shrink-0 rounded-md bg-accent px-6 text-[0.9375rem] font-semibold text-accent-foreground transition-colors hover:bg-accent-hover">
                {t("site.alert.btn")}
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
