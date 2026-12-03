import { useNavigate, useLocation } from "@/lib/router-compat";
import { useTranslation } from "react-i18next";
import { L as Link } from "@/components/LocalizedLink";
import { Button } from "@/components/ui/button";
import {
  Search, Heart, PlusCircle, User, Menu, LogOut, Shield, Map, Bell,
  MapPin, CalendarDays, Home, Building2, DoorOpen, BedDouble,
  ChevronRight, Handshake, MessageCircle, Calculator, Sparkles,
  TrendingUp, BookOpen, HelpCircle, Mail, X
} from "lucide-react";
import Logo from "@/components/brand/Logo";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useAdmin";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cityToSlug } from "@/lib/cities";
import { LOCALE_LABELS, SUPPORTED_LOCALES } from "@/lib/brand";
import { getLocaleFromPath, stripLocale, withLocale } from "@/lib/locale";

const topCities = [
  "Amsterdam", "Rotterdam", "Utrecht", "Den Haag", "Eindhoven",
  "Groningen", "Leiden", "Breda", "Tilburg", "Nijmegen",
  "Arnhem", "Haarlem",
];

const Header = () => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const { user, signOut } = useAuth();
  const { data: isAdmin } = useIsAdmin();
  const navigate = useNavigate();
  const location = useLocation();
  const currentLocale = getLocaleFromPath(location.pathname);
  // Lock body scroll while overlay is open
  useEffect(() => {
    if (isOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = prev; };
    }
  }, [isOpen]);

  useEffect(() => { setIsOpen(false); }, [location.pathname]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setIsOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  
  const closeNav = () => setIsOpen(false);

  const quickLinks = [
    { to: "/woning-zoeken", label: "Huurwoning zoeken" },
    { to: "/huurwoningen", label: "Huurwoningen" },
    { to: "/appartement-huren", label: "Appartementen" },
    { to: "/kamer-huren", label: "Kamers" },
    { to: "/studio-huren", label: "Studio's" },
    { to: "/woonaanbod-per-stad", label: "Alle steden" },
    { to: "/vandaag", label: "Nieuw aanbod" },
    { to: "/plaatsen-start", label: "Verhuur je woning" },
  ];
  const popularLinks = [
    { to: "/huurwoningen/amsterdam/appartement", label: "Appartementen Amsterdam" },
    { to: "/huurwoningen/rotterdam", label: "Huurwoningen Rotterdam" },
    { to: "/huurwoningen/utrecht/appartement", label: "Appartementen Utrecht" },
    { to: "/huurwoningen/eindhoven/kamer", label: "Kamers Eindhoven" },
    { to: "/huurwoningen/den-haag/onder-1000", label: "Den Haag < €1.000" },
    { to: "/huurwoningen/groningen", label: "Huurwoningen Groningen" },
    { to: "/woonmelding", label: "Wekelijkse alert" },
  ];
  const toolLinks = [
    { to: "/woningmarkt", label: "Woningmarktcijfers" },
    { to: "/pers", label: "Pers en onderzoek" },
    { to: "/energie", label: "Energie vergelijken" },
    { to: "/internet", label: "Internet & TV vergelijken" },
    { to: "/verhuisservice", label: "Verhuisservice" },
    { to: "/woz-waarde", label: "WOZ-waarde opzoeken" },
    { to: "/hypotheek-berekenen", label: "Hypotheek berekenen" },
    { to: "/budgetcheck", label: "Budgetcheck" },
    { to: "/expat-housing", label: "Expat housing (English)" },
    { to: "/huurprijs-check", label: "Huurprijs check" },
    { to: "/borg-terugvorderen", label: "Borg terugvorderen" },
    { to: "/woningmarkt", label: "Huurprijsmonitor" },
    { to: "/verhuischecklist", label: "Verhuischecklist" },
  ];
  const supportA = [
    { to: "/vragen", label: "Veelgestelde vragen" },
    { to: "/voorwaarden", label: "Algemene voorwaarden" },
    { to: "/privacy", label: "Privacybeleid" },
    { to: "/disclaimer", label: "Disclaimer" },
    { to: "/over", label: "Over ons" },
    { to: "/voor-makelaars", label: "Gratis plaatsen voor makelaars" },
    { to: "/samenwerken", label: "Samenwerking" },
    { to: "/budgetcheck", label: "Budget tool" },
    { to: "/transparantie", label: "Transparantie" },
  ];
  const supportB = [
    { to: "/woordenboek", label: "Woordenboek" },
    { to: "/particulier-huren", label: "Particulier huren" },
    { to: "/tijdelijke-woonruimte", label: "Tijdelijke woonruimte" },
    { to: "/urgentie-aanvragen", label: "Urgentie aanvragen" },
    { to: "/scheiden-geen-woning", label: "Scheiden en woning zoeken" },
    { to: "/blog", label: "Blog" },
    { to: "/reacties", label: "Reacties" },
  ];
  const menuCities = [
    "Amsterdam", "Rotterdam", "Utrecht", "Den Haag", "Eindhoven", "Groningen",
    "Tilburg", "Almere", "Breda", "Nijmegen", "Arnhem", "Haarlem", "Leiden",
    "Maastricht", "Delft", "Zwolle", "Apeldoorn", "Amersfoort",
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };
  const getInitials = (email: string) => email.substring(0, 2).toUpperCase();

  const groupTitle = "mb-2 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-accent md:mb-4 md:text-[0.78rem]";
  const linkCls = "block text-[0.8rem] leading-snug text-primary transition-colors hover:text-accent md:text-[0.95rem] md:leading-[1.75]";

  const LinkList = ({ items }: { items: { to: string; label: string }[] }) => (
    <ul>
      {items.map((it) => (
        <li key={it.label}>
          <Link to={it.to} onClick={closeNav} className={linkCls}>{it.label}</Link>
        </li>
      ))}
    </ul>
  );
  const extraSupport = (
    <>
      <li><a href="https://kppotnzwhxkflceiscto.supabase.co/functions/v1/rss-feed" className={linkCls}>RSS feed</a></li>
      <li><a href="mailto:info@woonaanbod-nl.nl" className={linkCls}>Contact</a></li>
    </>
  );
  const cityChips = (
    <div className="flex flex-wrap gap-2">
      {menuCities.map((city) => (
        <Link
          key={city}
          to={`/huurwoningen/${cityToSlug(city)}`}
          onClick={closeNav}
          className="rounded-full border border-border bg-secondary px-3 py-1.5 text-[0.82rem] font-semibold text-primary transition-colors hover:border-accent hover:text-accent md:px-3.5 md:text-[0.88rem]"
        >
          {city}
        </Link>
      ))}
      <Link
        to="/woonaanbod-per-stad"
        onClick={closeNav}
        className="rounded-full border border-border bg-card px-3 py-1.5 text-[0.82rem] font-semibold text-primary transition-colors hover:border-accent hover:text-accent md:px-3.5 md:text-[0.88rem]"
      >
        Alle steden →
      </Link>
    </div>
  );

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-border bg-card">
        <div className="container flex h-16 items-center justify-between gap-4 md:h-[74px]">
          <div className="flex min-w-0 items-center gap-8 xl:gap-12">
            <Link to="/" className="flex min-w-0 items-center transition-opacity hover:opacity-80" aria-label="home">
              <Logo size="h-9 md:h-10" className="[&>img]:w-[190px] md:[&>img]:w-[230px]" />
            </Link>
            <nav aria-label="Hoofdmenu" className="hidden items-center gap-7 lg:flex">
              <Link to="/huurwoningen" className="text-[0.95rem] font-semibold text-foreground transition-colors hover:text-accent">
                {t("nav.categories.rentals")}
              </Link>
              <Link to="/woonaanbod-per-stad" className="text-[0.95rem] font-semibold text-foreground transition-colors hover:text-accent">
                {t("common.cities")}
              </Link>
              <Link to="/op-kaart" className="text-[0.95rem] font-semibold text-foreground transition-colors hover:text-accent">
                Op de kaart
              </Link>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1 md:gap-3">
            <LanguageSwitcher
              variant="ghost"
              className="hidden h-10 px-2 font-semibold text-foreground md:inline-flex [&_svg]:hidden [&_span]:text-[0.95rem] [&_span]:font-semibold"
            />

            <div className="hidden md:block">
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-11 w-11 rounded-full p-0">
                      <Avatar className="h-9 w-9 ring-2 ring-foreground">
                        <AvatarFallback className="bg-primary text-xs text-primary-foreground">
                          {getInitials(user.email || "U")}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuItem className="text-xs text-muted-foreground">{user.email}</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild><Link to="/mijn-aanbod">{t("nav.lettingItems.post")}</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link to="/opgeslagen">{t("common.viewAll")}</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/radarmeldingen" className="flex items-center gap-2"><Bell className="h-4 w-4" />{t("common.alerts")}</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/chat" className="flex items-center gap-2"><MessageCircle className="h-4 w-4" />{t("common.contact")}</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/account" className="flex items-center gap-2"><User className="h-4 w-4" />{t("common.myAccount")}</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/mijn-reacties" className="flex items-center gap-2"><MessageCircle className="h-4 w-4" />Mijn reacties</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/mijn-verhuizing" className="flex items-center gap-2"><User className="h-4 w-4" />Mijn verhuizing</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/mijn-huurdersprofiel" className="flex items-center gap-2"><User className="h-4 w-4" />Mijn huurdersprofiel</Link>
                    </DropdownMenuItem>
                    {isAdmin && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link to="/admin" className="flex items-center gap-2"><Shield className="h-4 w-4" />{t("common.admin")}</Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                      <LogOut className="mr-2 h-4 w-4" />{t("common.logout")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link to="/login" className="px-2 text-[0.95rem] font-semibold text-foreground transition-colors hover:text-accent">
                  {t("common.login")}
                </Link>
              )}
            </div>

            <Link
              to="/woning-zoeken"
              aria-label={t("common.search")}
              className="flex h-11 w-11 items-center justify-center rounded-xl text-foreground transition-colors hover:bg-secondary md:hidden"
            >
              <Search className="h-5 w-5" />
            </Link>

            <button
              type="button"
              onClick={() => setIsOpen((o) => !o)}
              aria-label={isOpen ? "Menu sluiten" : t("common.menu")}
              aria-expanded={isOpen}
              aria-controls="site-menu"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-colors hover:bg-primary/90 md:h-[46px] md:w-[46px]"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {isOpen && (
          <>
            <div
              onClick={closeNav}
              aria-hidden
              className="fixed inset-x-0 bottom-0 top-16 z-0 bg-primary/40 md:top-[74px]"
            />
            <div
              id="site-menu"
              role="dialog"
              aria-label="Menu"
              className="absolute inset-x-0 top-full z-10 max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-card shadow-xl md:max-h-[calc(100dvh-74px)]"
            >
              {/* Mobiel: grote hoofdregels */}
              <nav aria-label="Hoofdpagina's" className="md:hidden">
                {[
                  { to: "/huurwoningen", label: t("nav.categories.rentals") },
                  { to: "/woonaanbod-per-stad", label: t("common.cities") },
                  { to: "/op-kaart", label: "Op de kaart" },
                ].map((it) => (
                  <Link
                    key={it.to}
                    to={it.to}
                    onClick={closeNav}
                    className="flex items-center justify-between border-b border-border px-4 py-3 text-lg font-bold text-primary"
                  >
                    {it.label}
                    <span className="text-accent" aria-hidden>→</span>
                  </Link>
                ))}
              </nav>

              <div className="container py-4 md:py-9">
                <div className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-[1fr_1.15fr_1.1fr_2.2fr] md:gap-x-8">
                  <div className="md:col-start-1 md:row-start-1">
                    <p className={groupTitle}>Snelle links</p>
                    <LinkList items={quickLinks} />
                  </div>
                  <div className="md:col-start-2 md:row-start-1">
                    <p className={groupTitle}><span className="md:hidden">Populair</span><span className="hidden md:inline">Populaire zoekopdrachten</span></p>
                    <LinkList items={popularLinks} />
                  </div>
                  <div className="md:col-start-3 md:row-span-2 md:row-start-1">
                    <p className={groupTitle}>Tools &amp; diensten</p>
                    <LinkList items={toolLinks} />
                  </div>
                  <div className="md:col-start-4 md:row-span-2 md:row-start-1">
                    <p className={groupTitle}>Ondersteuning</p>
                    <div className="md:grid md:grid-cols-2 md:gap-x-8">
                      <LinkList items={supportA} />
                      <ul>
                        {supportB.map((it) => (
                          <li key={it.label}><Link to={it.to} onClick={closeNav} className={linkCls}>{it.label}</Link></li>
                        ))}
                        {extraSupport}
                      </ul>
                    </div>
                  </div>
                  <div className="col-span-2 md:col-start-1 md:row-start-2 md:mt-2 md:border-t md:border-border md:pt-6">
                    <p className={groupTitle}>Woningen per stad</p>
                    {cityChips}
                  </div>
                </div>

                {/* Mobiel: account en taal onderaan */}
                <div className="mt-5 space-y-3 md:hidden">
                  {user ? (
                    <div className="flex items-center justify-between rounded-xl border border-border px-4 py-3">
                      <Link to="/account" onClick={closeNav} className="flex items-center gap-2 font-bold text-primary">
                        <Avatar className="h-7 w-7">
                          <AvatarFallback className="bg-primary text-[10px] text-primary-foreground">{getInitials(user.email || "U")}</AvatarFallback>
                        </Avatar>
                        {t("common.myAccount")}
                      </Link>
                      <button type="button" onClick={() => { handleSignOut(); closeNav(); }} className="flex items-center gap-1 text-sm font-semibold text-destructive">
                        <LogOut className="h-4 w-4" /> {t("common.logout")}
                      </button>
                    </div>
                  ) : (
                    <Link to="/login" onClick={closeNav} className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-base font-bold text-primary">
                      {t("common.login")}
                      <span className="text-accent" aria-hidden>→</span>
                    </Link>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {SUPPORTED_LOCALES.map((lng) => (
                      <button
                        key={lng}
                        type="button"
                        onClick={() => { closeNav(); navigate(withLocale(stripLocale(location.pathname), lng) + location.search + location.hash); }}
                        className={`rounded-full border px-3 py-1 text-xs font-bold ${currentLocale === lng ? "border-primary bg-primary text-primary-foreground" : "border-border text-primary"}`}
                      >
                        {LOCALE_LABELS[lng]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </header>
    </>
  );
};

export default Header;
