import { useNavigate, useLocation } from "@/lib/router-compat";
import { useTranslation } from "react-i18next";
import { L as Link } from "@/components/LocalizedLink";
import { Button } from "@/components/ui/button";
import { User, Menu, LogOut, Shield, Bell, X } from "lucide-react";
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

/** Site header: logo, three main links, sign-in and the rental alert button. */
const Header = () => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const { user, signOut } = useAuth();
  const { data: isAdmin } = useIsAdmin();
  const navigate = useNavigate();
  const location = useLocation();
  const currentLocale = getLocaleFromPath(location.pathname);
  const path = stripLocale(location.pathname);

  useEffect(() => { setIsOpen(false); }, [location.pathname]);
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setIsOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const closeNav = () => setIsOpen(false);
  const navItems = [
    { to: "/woning-zoeken", label: t("site.nav.offer"), active: path.startsWith("/woning-zoeken") || path.startsWith("/huurwoning") },
    { to: "/woonaanbod-per-stad", label: t("site.nav.cities"), active: path.startsWith("/woonaanbod-per-stad") || path.startsWith("/stad/") },
    { to: "/over", label: t("site.nav.about"), active: path === "/over" || path === "/transparantie" },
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

        <nav aria-label={t("site.nav.main")} className="hidden items-center gap-[30px] lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={item.active ? "page" : undefined}
              className={cn(
                "border-b-2 py-2 text-[0.9375rem] font-medium text-foreground transition-colors hover:border-accent",
                item.active ? "border-accent" : "border-transparent",
              )}
            >
              {item.label}
            </Link>
          ))}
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
            <Link to="/woonmelding" className={navyBtn}>{t("site.nav.alert")}</Link>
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
            {[{ to: "/", label: t("site.nav.home") }, ...navItems].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={closeNav}
                className="block border-b border-surface-subtle py-2.5 text-[0.9375rem] font-medium text-primary"
              >
                {item.label}
              </Link>
            ))}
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
