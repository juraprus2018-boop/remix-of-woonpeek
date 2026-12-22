import { useTranslation } from "react-i18next";
import { Link as ContentLink, useLocation, useNavigate } from "@/lib/router-compat";
import { L as Link } from "@/components/LocalizedLink";
import { Facebook, Linkedin, Instagram } from "lucide-react";
import Logo from "@/components/brand/Logo";
import { cityToSlug } from "@/lib/cities";
import { LOCALE_LABELS, SUPPORTED_LOCALES } from "@/lib/brand";
import { stripLocale, withLocale } from "@/lib/locale";

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
  </svg>
);

const XIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const socials = [
  { href: "https://www.facebook.com/profile.php?id=61593864421175", label: "Facebook", Icon: Facebook },
  { href: "https://www.instagram.com/woonaanbodnl", label: "Instagram", Icon: Instagram },
  { href: "https://www.tiktok.com/@woonaanbod", label: "TikTok", Icon: TikTokIcon },
  { href: "https://x.com/woonaanbodnl", label: "X", Icon: XIcon },
  { href: "https://www.linkedin.com/company/woonaanbod-nl/", label: "LinkedIn", Icon: Linkedin },
];

const FOOTER_CITIES = ["Amsterdam", "Rotterdam", "Utrecht", "Breda", "Den Bosch"];
const MORE_CITIES = [
  "Den Haag", "Eindhoven", "Groningen", "Tilburg", "Almere", "Nijmegen", "Arnhem",
  "Haarlem", "Leiden", "Maastricht", "Delft", "Zwolle", "Apeldoorn", "Amersfoort",
];

const colTitle = "mb-4 font-sans text-sm font-semibold uppercase tracking-[0.05em] text-white";
const colLink = "text-sm text-[#B4C0D4] transition-colors hover:text-white hover:underline underline-offset-[3px]";
const smallLink = "text-[0.8125rem] text-[#8E9CB4] transition-colors hover:text-white hover:underline underline-offset-[3px]";

const Footer = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const moreLinks: { to: string; label: string; content?: boolean }[] = [
    { to: "/huurwoningen", label: t("footer.linkRentals") },
    { to: "/appartement-huren", label: t("footer.linkApartments") },
    { to: "/kamer-huren", label: t("footer.linkRooms") },
    { to: "/studio-huren", label: t("footer.linkStudios") },
    { to: "/vandaag", label: t("footer.linkNew") },
    { to: "/op-kaart", label: "Op de kaart" },
    { to: "/blog", label: "Blog" },
    { to: "/pers", label: "Pers en onderzoek" },
    { to: "/energie", label: "Energie vergelijken" },
    { to: "/internet", label: "Internet & TV vergelijken" },
    { to: "/verhuisservice", label: "Verhuisservice" },
    { to: "/woz-waarde", label: "WOZ-waarde opzoeken" },
    { to: "/hypotheek-berekenen", label: "Hypotheek berekenen" },
    { to: "/huurprijs-check", label: "Huurprijs check" },
    { to: "/borg-terugvorderen", label: "Borg terugvorderen" },
    { to: "/verhuischecklist", label: "Verhuischecklist" },
    { to: "/woordenboek", label: "Woordenboek" },
    { to: "/particulier-huren", label: "Particulier huren" },
    { to: "/tijdelijke-woonruimte", label: "Tijdelijke woonruimte" },
    { to: "/urgentie-aanvragen", label: "Urgentie aanvragen" },
    { to: "/scheiden-geen-woning", label: "Scheiden en woning zoeken" },
    { to: "/samenwerken", label: t("footer.linkPartner") },
    { to: "/disclaimer", label: t("footer.linkDisclaimer") },
    { to: "/expat-housing", label: "Expat housing (English)", content: true },
    { to: "/wohnen-niederlande", label: "Wohnen in den Niederlanden (Deutsch)", content: true },
  ];

  return (
    <footer className="bg-night pb-8 pt-[60px] text-[#C9D2E1]">
      <div className="container">
        <div className="grid gap-7 border-b border-white/[0.12] pb-10 sm:grid-cols-2 sm:gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="min-w-0">
            <Link to="/" className="inline-flex items-center" aria-label="Woonaanbod NL home">
              <Logo size="h-[26px]" variant="light" className="[&>img]:w-[176px]" />
            </Link>
            <p className="mb-3.5 mt-4 max-w-[300px] text-sm leading-[1.65] text-[#A9B5CA]">{t("site.footer.intro")}</p>
            <a href="mailto:info@woonaanbod-nl.nl" className="text-sm font-medium text-white hover:underline underline-offset-[3px]">info@woonaanbod-nl.nl</a>
            <div className="mt-5 flex flex-wrap gap-2">
              {socials.map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex h-9 w-9 items-center justify-center rounded-md border border-white/20 text-[#C9D2E1] transition-colors hover:border-white hover:text-white">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className={colTitle}>{t("site.footer.offer")}</h4>
            <ul className="flex flex-col gap-2.5">
              <li><Link to="/woning-zoeken" className={colLink}>{t("site.footer.allRentals")}</Link></li>
              {FOOTER_CITIES.map((city) => (
                <li key={city}><Link to={`/huurwoningen/${cityToSlug(city)}`} className={colLink}>{t("site.footer.rentalsIn", { city })}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className={colTitle}>{t("site.footer.tools")}</h4>
            <ul className="flex flex-col gap-2.5">
              <li><Link to="/woonmelding" className={colLink}>{t("site.footer.freeAlert")}</Link></li>
              <li><Link to="/login" className={colLink}>{t("site.footer.login")}</Link></li>
              <li><Link to="/woningmarkt" className={colLink}>{t("site.footer.market")}</Link></li>
              <li><Link to="/budgetcheck" className={colLink}>{t("site.footer.budget")}</Link></li>
              <li><Link to="/vragen" className={colLink}>{t("site.footer.faq")}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className={colTitle}>{t("site.footer.about")}</h4>
            <ul className="flex flex-col gap-2.5">
              <li><Link to="/over" className={colLink}>{t("site.footer.aboutUs")}</Link></li>
              <li><Link to="/over" className={colLink}>{t("site.footer.how")}</Link></li>
              <li><Link to="/transparantie" className={colLink}>{t("site.footer.transparency")}</Link></li>
              <li><ContentLink to="/contact" className={colLink}>{t("site.footer.contact")}</ContentLink></li>
              <li><Link to="/privacy" className={colLink}>{t("footer.linkPrivacy")}</Link></li>
              <li><Link to="/voorwaarden" className={colLink}>{t("footer.linkTerms")}</Link></li>
            </ul>
          </div>
        </div>

        <nav aria-label={t("site.footer.more")} className="border-b border-white/[0.12] py-6">
          <h4 className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.05em] text-[#A9B5CA]">{t("footer.perCity")}</h4>
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
            {MORE_CITIES.map((city) => (
              <li key={city}><Link to={`/huurwoningen/${cityToSlug(city)}`} className={smallLink}>{city}</Link></li>
            ))}
            <li><Link to="/woonaanbod-per-stad" className={`${smallLink} font-semibold text-[#C9D2E1]`}>{t("footer.allCitiesArrow")}</Link></li>
          </ul>
          <h4 className="mb-3 mt-5 font-sans text-xs font-semibold uppercase tracking-[0.05em] text-[#A9B5CA]">{t("site.footer.more")}</h4>
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
            {moreLinks.map((item) => (
              <li key={item.to}>
                {item.content
                  ? <ContentLink to={item.to} className={smallLink}>{item.label}</ContentLink>
                  : <Link to={item.to} className={smallLink}>{item.label}</Link>}
              </li>
            ))}
            <li><a href="https://kppotnzwhxkflceiscto.supabase.co/functions/v1/rss-feed" className={smallLink}>RSS feed</a></li>
          </ul>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-6 text-[0.8125rem] text-[#8E9CB4]">
          <span>© {new Date().getFullYear()} Woonaanbod NL. {t("footer.rights")}</span>
          <div className="flex flex-wrap gap-4">
            {SUPPORTED_LOCALES.map((lng) => (
              <button
                key={lng}
                type="button"
                onClick={() => navigate(withLocale(stripLocale(location.pathname), lng) + location.search + location.hash)}
                className="transition-colors hover:text-white"
              >
                {LOCALE_LABELS[lng]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
