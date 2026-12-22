import { useNavigate, useLocation } from "@/lib/router-compat";
import { useTranslation } from "react-i18next";
import { L as Link } from "@/components/LocalizedLink";
import { Button } from "@/components/ui/button";
import { User, Menu, LogOut, Shield, Bell, X, ChevronDown } from "lucide-react";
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
import { LOCALE_LABELS, SUPPORTED_LOCALES } from "@/lib/brand";
import { getLocaleFromPath, stripLocale, withLocale } from "@/lib/locale";
import { cn } from "@/lib/utils";

const ghostBtn = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md border border-input bg-card px-4 py-[9px] text-sm font-semibold text-primary transition-colors hover:border-primary hover:bg-surface-subtle";
const navyBtn = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md border border-primary bg-primary px-[18px] py-[10px] text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90";

const ROOM_CITIES = [["Amsterdam", "amsterdam"], ["Rotterdam", "rotterdam"], ["Utrecht", "utrecht"], ["Groningen", "groningen"], ["Eindhoven", "eindhoven"]] as const;
const TOP_CITIES = [...ROOM_CITIES.slice(0, 3), ["Den Haag", "den-haag"], ["Eindhoven", "eindhoven"], ["Groningen", "groningen"]] as const;
const mobileLink = "block border-b border-surface-subtle py-2.5 text-[0.9375rem] font-medium text-primary";

type MenuItem = { to: string; label: string; divider?: boolean };
type MenuGroup = { key: string; label: string; active: boolean; items: MenuItem[] };

/** Site header: logo, four dropdown menus, sign-in and the rental alert button. */
const Header = () => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [openSection, setOpenSection] = useState<string | null>(null);
  const { user, signOut } = useAuth();
  const { data: isAdmin } = useIsAdmin();
  const navigate = useNavigate();
  const location = useLocation();
  const currentLocale = getLocaleFromPath(location.pathname);
  const path = stripLocale(location.pathname);

  useEffect(() => { setIsOpen(false); setOpenMenu(null); }, [location.pathname, location.search]);
  useEffect(() => {
    if (!isOpen && !openMenu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setIsOpen(false); setOpenMenu(null); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, openMenu]);

  const closeNav = () => setIsOpen(false);
  const isRooms = path.endsWith("/kamer") || new URLSearchParams(location.search).get("type") === "kamer";
  const menus: MenuGroup[] = [
    {
      key: "rentals",
      label: t("site.nav.menu.rentals"),
      active: !isRooms && (path.startsWith("/woning-zoeken") || path.startsWith("/huurwoning") || path.startsWith("/vandaag") || path.startsWith("/op-kaart")),
      items: [
        { to: "/woning-zoeken", label: t("site.nav.menu.allRentals") },
        { to: "/woning-zoeken?type=appartement", label: t("site.nav.menu.apartments") },
        { to: "/woning-zoeken?type=huis", label: t("site.nav.menu.houses") },
        { to: "/woning-zoeken?type=studio", label: t("site.nav.menu.studios") },
        { to: "/vandaag", label: t("site.nav.menu.today"), divider: true },
        { to: "/op-kaart", label: t("site.nav.menu.map") },
      ],
    },
    {
      key: "rooms",
      label: t("site.nav.menu.rooms"),
      active: isRooms,
      items: [
        { to: "/woning-zoeken?type=kamer", label: t("site.nav.menu.allRooms") },
        ...ROOM_CITIES.map(([city, slug], index) => ({
          to: `/huurwoningen/${slug}/kamer`,
          label: t("site.nav.menu.roomsIn", { city }),
          ...(index === 0 ? { divider: true } : {}),
        })),
      ],
    },
    {
      key: "cities",
      label: t("site.nav.cities"),
      active: !isRooms && (path.startsWith("/woonaanbod-per-stad") || path.startsWith("/stad/")),
      items: [
        ...TOP_CITIES.map(([city, slug]) => ({ to: `/huurwoningen/${slug}`, label: city })),
        { to: "/woonaanbod-per-stad", label: t("site.nav.menu.allCities"), divider: true },
      ],
    },
    {
      key: "info",
      label: t("site.nav.menu.info"),
      active: ["/over", "/transparantie", "/vragen", "/contact"].includes(path),
      items: [
        { to: "/over", label: t("site.nav.about") },
        { to: "/transparantie", label: t("site.nav.menu.transparency") },
        { to: "/vragen", label: t("site.nav.menu.faq") },
        { to: "/contact", label: t("site.nav.menu.contact") },
      ],
    },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };
  const getInitials = (email: string) => email.substring(0, 2).toUpperCase();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-card shadow-[0_1px_4px_hsl(221_51%_16%/0.04)]">
      <div className="container flex h-16 items-center justify-between gap-4 md:h-[76px] lg:gap-8">
        <Link to="/" className="flex min-w-0 shrink-0 items-center" aria-label="Woonaanbod NL home">
          <Logo size="h-6 md:h-7" className="[&>img]:w-[156px] md:[&>img]:w-[190px]" />
        </Link>

        <nav aria-label={t("site.nav.main")} className="hidden shrink-0 items-center gap-4 lg:flex xl:gap-[30px]">
          {menus.map((menu) => {
            const open = openMenu === menu.key;
            return (
              <div
                key={menu.key}
                className="relative"
                onMouseEnter={() => setOpenMenu(menu.key)}
                onMouseLeave={() => setOpenMenu(null)}
                onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpenMenu(null); }}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`menu-${menu.key}`}
                  onClick={() => setOpenMenu(open ? null : menu.key)}
                  className={cn(
                    "flex items-center gap-1 whitespace-nowrap border-b-2 py-2 text-[0.9375rem] font-medium text-foreground transition-colors hover:border-accent",
                    menu.active || open ? "border-accent" : "border-transparent",
                  )}
                >
                  {menu.label}
                  <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")} aria-hidden="true" />
                </button>
                <div
                  id={`menu-${menu.key}`}
                  className={cn("absolute left-0 top-full z-50 w-60 pt-3 transition-opacity duration-150", open ? "visible opacity-100" : "invisible opacity-0")}
                >
                  <ul className="rounded-md border border-border bg-card p-1.5 shadow-[0_12px_32px_hsl(221_51%_16%/0.12)]">
                    {menu.items.map((item) => (
                      <li key={item.to} className={cn(item.divider && "mt-1.5 border-t border-border pt-1.5")}>
                        <Link
                          to={item.to}
                          onClick={() => setOpenMenu(null)}
                          className="block rounded-sm px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-surface-subtle hover:text-accent-hover"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2 md:gap-3">
          <LanguageSwitcher
            variant="ghost"
            className="hidden h-10 px-2 text-foreground hover:bg-surface-subtle hover:text-foreground lg:inline-flex"
          />
          <div className="hidden items-center gap-3 lg:flex">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-10 w-10 rounded-full p-0 hover:bg-surface-subtle" aria-label={t("common.myAccount")}>
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="bg-primary text-xs text-primary-foreground">
                        {getInitials(user.email || "U")}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem className="text-xs text-muted-foreground">{user.email}</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild><Link to="/mijn-aanbod">{t("nav.lettingItems.post")}</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/opgeslagen">{t("common.viewAll")}</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/radarmeldingen" className="flex items-center gap-2"><Bell className="h-4 w-4" />{t("common.alerts")}</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/account" className="flex items-center gap-2"><User className="h-4 w-4" />{t("common.myAccount")}</Link>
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
              <Link to="/login" className={ghostBtn}>{t("common.login")}</Link>
            )}
            <Link to="/woonmelding" className={navyBtn}>
              <span className="xl:hidden">{t("site.nav.alertShort")}</span>
              <span className="hidden xl:inline">{t("site.nav.alert")}</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((o) => !o)}
            aria-label={isOpen ? t("site.nav.close") : t("site.nav.open")}
            aria-expanded={isOpen}
            aria-controls="site-menu"
            className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-md border border-input bg-card text-primary lg:hidden"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div id="site-menu" className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-card px-4 pb-5 pt-2 sm:px-6 lg:hidden">
          <nav aria-label={t("site.nav.main")}>
            <Link to="/" onClick={closeNav} className={mobileLink}>{t("site.nav.home")}</Link>
            {menus.map((menu) => {
              const open = openSection === menu.key;
              return (
                <div key={menu.key} className="border-b border-surface-subtle">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`mobile-menu-${menu.key}`}
                    onClick={() => setOpenSection(open ? null : menu.key)}
                    className="flex w-full items-center justify-between py-2.5 text-left text-[0.9375rem] font-medium text-primary"
                  >
                    {menu.label}
                    <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")} aria-hidden="true" />
                  </button>
                  {open && (
                    <ul id={`mobile-menu-${menu.key}`} className="pb-2">
                      {menu.items.map((item) => (
                        <li key={item.to}>
                          <Link to={item.to} onClick={closeNav} className="block rounded-sm px-3 py-2 text-sm text-primary hover:bg-surface-subtle">
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
            {user && (
              <>
                <Link to="/account" onClick={closeNav} className="block border-b border-surface-subtle py-2.5 text-[0.9375rem] font-medium text-primary">{t("common.myAccount")}</Link>
                <Link to="/opgeslagen" onClick={closeNav} className="block border-b border-surface-subtle py-2.5 text-[0.9375rem] font-medium text-primary">{t("common.viewAll")}</Link>
                {isAdmin && <Link to="/admin" onClick={closeNav} className="block border-b border-surface-subtle py-2.5 text-[0.9375rem] font-medium text-primary">{t("common.admin")}</Link>}
              </>
            )}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {user ? (
              <button type="button" onClick={() => { void handleSignOut(); closeNav(); }} className={ghostBtn}>
                <LogOut className="h-4 w-4" />{t("common.logout")}
              </button>
            ) : (
              <Link to="/login" onClick={closeNav} className={ghostBtn}>{t("common.login")}</Link>
            )}
            <Link to="/woonmelding" onClick={closeNav} className={navyBtn}>{t("site.nav.alertShort")}</Link>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {SUPPORTED_LOCALES.map((lng) => (
              <button
                key={lng}
                type="button"
                onClick={() => { closeNav(); navigate(withLocale(stripLocale(location.pathname), lng) + location.search + location.hash); }}
                className={cn(
                  "rounded-sm border px-3 py-1 text-xs font-semibold",
                  currentLocale === lng ? "border-primary bg-primary text-primary-foreground" : "border-input text-primary",
                )}
              >
                {LOCALE_LABELS[lng]}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
