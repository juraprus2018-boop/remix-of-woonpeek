import { useTranslation } from "react-i18next";
import { Link as ContentLink } from "@/lib/router-compat";
import { L as Link } from "@/components/LocalizedLink";
import { Facebook, Linkedin, Instagram } from "lucide-react";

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
import Logo from "@/components/brand/Logo";

const socials = [
  { href: "https://www.facebook.com/profile.php?id=61593864421175", label: "Facebook", Icon: Facebook },
  { href: "https://www.instagram.com/woonaanbodnl", label: "Instagram", Icon: Instagram },
  { href: "https://www.tiktok.com/@woonaanbod", label: "TikTok", Icon: TikTokIcon },
  { href: "https://x.com/woonaanbodnl", label: "X", Icon: XIcon },
  { href: "https://www.linkedin.com/company/woonaanbod-nl/", label: "LinkedIn", Icon: Linkedin },
];

const Footer = () => {
  const { t } = useTranslation();
  return (
    <footer className="bg-primary text-background">
      <div className="container py-16">
        <div className="mb-10 flex flex-col gap-6 border-b border-background/15 pb-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <Link to="/" className="inline-flex items-center">
              <Logo size="h-9 md:h-10" variant="light" />
            </Link>
            <p className="mt-3 font-display text-2xl font-extrabold leading-tight">
              {t("footer.tagline")} <span className="text-accent">{t("footer.taglineEnd")}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a href="mailto:info@woonaanbod-nl.nl" className="inline-flex h-11 items-center rounded-full bg-accent px-5 text-sm font-bold text-accent-foreground transition-colors hover:bg-accent/90">
              info@woonaanbod-nl.nl
            </a>
            {socials.map(({ href, label, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex h-11 w-11 items-center justify-center rounded-full border border-background/25 text-background transition-colors hover:border-background hover:bg-background/10">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-accent">{t("footer.quickLinks")}</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/woning-zoeken" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("footer.linkSearch")}</Link></li>
              <li><Link to="/huurwoningen" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("footer.linkRentals")}</Link></li>
              <li><Link to="/appartement-huren" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("footer.linkApartments")}</Link></li>
              <li><Link to="/kamer-huren" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("footer.linkRooms")}</Link></li>
              <li><Link to="/studio-huren" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("footer.linkStudios")}</Link></li>
              <li><Link to="/woonaanbod-per-stad" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("footer.linkAllCities")}</Link></li>
              <li><Link to="/vandaag" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("footer.linkNew")}</Link></li>
              <li><Link to="/plaatsen-start" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("footer.linkPost")}</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-accent">{t("footer.popularSearches")}</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/huurwoningen/amsterdam/appartement" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("nav.categories.apartments")} Amsterdam</Link></li>
              <li><Link to="/huurwoningen/rotterdam" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("nav.categories.rentals")} Rotterdam</Link></li>
              <li><Link to="/huurwoningen/utrecht/appartement" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("nav.categories.apartments")} Utrecht</Link></li>
              <li><Link to="/huurwoningen/eindhoven/kamer" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("nav.categories.rooms")} Eindhoven</Link></li>
              <li><Link to="/huurwoningen/den-haag/onder-1000" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Den Haag &lt; €1.000</Link></li>
              <li><Link to="/huurwoningen/groningen" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("nav.categories.rentals")} Groningen</Link></li>
              <li><Link to="/woonmelding" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("footer.linkAlert")}</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-accent">Tools &amp; Diensten</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/woningmarkt" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Woningmarktcijfers</Link></li>
              <li><Link to="/pers" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Pers en onderzoek</Link></li>
              <li><Link to="/energie" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Energie vergelijken</Link></li>
              <li><Link to="/internet" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Internet &amp; TV vergelijken</Link></li>
              <li><Link to="/verhuisservice" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Verhuisservice</Link></li>
              <li><Link to="/woz-waarde" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">WOZ-waarde opzoeken</Link></li>
              <li><Link to="/hypotheek-berekenen" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Hypotheek berekenen</Link></li>
              <li><Link to="/budgetcheck" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Budgetcheck</Link></li>
              <li><ContentLink to="/expat-housing" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Expat housing (English)</ContentLink></li>
              <li><ContentLink to="/wohnen-niederlande" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Wohnen in den Niederlanden (Deutsch)</ContentLink></li>
              <li><Link to="/huurprijs-check" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Huurprijs check</Link></li>
              <li><Link to="/borg-terugvorderen" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Borg terugvorderen</Link></li>
              <li><Link to="/woningmarkt" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Huurprijsmonitor</Link></li>
              <li><Link to="/verhuischecklist" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Verhuischecklist</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-accent">{t("footer.support")}</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/vragen" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("footer.linkFAQ")}</Link></li>
              <li><Link to="/voorwaarden" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("footer.linkTerms")}</Link></li>
              <li><Link to="/privacy" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("footer.linkPrivacy")}</Link></li>
              <li><Link to="/disclaimer" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("footer.linkDisclaimer")}</Link></li>
              <li><Link to="/over" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("footer.linkAbout")}</Link></li>
              <li><Link to="/voor-makelaars" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Gratis plaatsen voor makelaars</Link></li>
              <li><Link to="/samenwerken" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("footer.linkPartner")}</Link></li>
              <li><Link to="/budgetcheck" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">{t("footer.linkBudget")}</Link></li>
              <li><Link to="/transparantie" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Transparantie</Link></li>
              <li><Link to="/woordenboek" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Woordenboek</Link></li>
              <li><Link to="/particulier-huren" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Particulier huren</Link></li>
              <li><Link to="/tijdelijke-woonruimte" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Tijdelijke woonruimte</Link></li>
              <li><Link to="/urgentie-aanvragen" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Urgentie aanvragen</Link></li>
              <li><Link to="/scheiden-geen-woning" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Scheiden en woning zoeken</Link></li>
              <li><Link to="/blog" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Blog</Link></li>
              <li><Link to="/reacties" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">Reacties</Link></li>

              <li><a href="https://kppotnzwhxkflceiscto.supabase.co/functions/v1/rss-feed" className="text-background/70 transition-colors hover:text-background hover:underline underline-offset-4">RSS feed</a></li>
            </ul>
          </div>

        </div>

        <div className="mt-10 border-t border-background/15 pt-6">
          <h4 className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-accent">{t("footer.perCity")}</h4>
          <div className="flex flex-wrap gap-2 text-sm text-background/80">
            {[
              "Amsterdam", "Rotterdam", "Utrecht", "Den Haag", "Eindhoven",
              "Groningen", "Tilburg", "Almere", "Breda", "Nijmegen",
              "Arnhem", "Haarlem", "Leiden", "Maastricht", "Delft",
              "Zwolle", "Apeldoorn", "Amersfoort"
            ].map((city) => (
              <Link key={city} to={`/stad/${city.toLowerCase().replace(/\s+/g, "-")}`} className="rounded-full border border-background/25 px-3 py-1 transition-colors hover:border-background hover:text-background">
                {city}
              </Link>
            ))}
            <Link to="/woonaanbod-per-stad" className="rounded-full border border-background/25 px-3 py-1 font-semibold text-background transition-colors hover:border-background">
              {t("footer.allCitiesArrow")}
            </Link>
          </div>
        </div>

        <div className="mt-6 pt-2">
          <p className="text-center text-xs uppercase tracking-[0.22em] text-background/70">
            © {new Date().getFullYear()} Woonaanbod NL. {t("footer.rights")}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
