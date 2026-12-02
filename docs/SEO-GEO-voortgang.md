# Technische SEO/GEO: eerste uitvoeringsronde

## Status
De opdracht uit SEO-GEO-opdracht.md is gestart, niet volledig afgerond. Deze ronde richt zich op aantoonbare HTML-, metadata- en foutstatusproblemen. Geen publicatie uitgevoerd. De live site krijgt deze wijzigingen pas na publiceren.

## Gevonden en hersteld
- Homepage, landelijke huur/kooplijsten en stadshubs hadden wel titels maar geen woningkaarten in de eerste HTML. Gedeelde queryopties worden nu vooraf geladen en aan de browser doorgegeven.
- Filterpagina Leiden/appartement had metadata met 168 woningen maar geen kaarten in de eerste HTML. Nu worden alle 168 passende advertenties server-gerenderd. Dezelfde oplossing is toegepast op de siblingroutes in NL/EN/DE/FR.
- Homepage en huis-huren misten canonicals doordat route-eigen titels de fallbackmetadata uitschakelden. Beide hebben nu een eigen canonical.
- Onbekende stad/filter en ontbrekend blogartikel konden een HTTP 200 teruggeven. De gewijzigde routes geven 404 met noindex.
- Stadmetadata werd na clientnavigatie niet opnieuw geladen; bronfouten werden ingeslikt. Metadata blijft nu beschikbaar en bronfouten worden niet als lege resultaten geïnterpreteerd.
- Den Haag/'s-Gravenhage en Den Bosch/'s-Hertogenbosch worden ook binnen de gedeelde woningquery samengenomen.
- Woningtypepagina's haalden maximaal 6000 rijen op voordat ze 12 woningen toonden. Ze laden nu een eerste pagina van 50, met echte totaaltelling en verder laden; de kaart heeft een eigen volledige lichte query.
- Algemene SEO-fallbacks gebruikten overal merkafbeeldingen en konden URL-parameters meenemen. Niet-aangeleverde sharebeelden blijven nu weg; canonicals verwijderen query, fragment en trailing slash.
- Blogoverzicht en blogdetails laden gepubliceerde inhoud vooraf. Woningmarkt laadt de bestaande berekeningen vooraf, maar laat optionele fouten niet de gehele pagina breken; onbekende cijfers en peildatum worden niet verzonnen.
- Mobiele knop op de stadspagina liep buiten het scherm. De link gebruikt nu de bestaande knopvariant en kan afbreken.

## Wat al correct was
- Bestaande woningdetailroutes hebben een listingloader en eigen dynamische head.
- Sitemapgeneratie gebruikt actieve canonieke woningen per stad, officiële limieten en geen kunstmatige lastmod-fallback.
- Bestaande huurstatistieken, lokale context en bronvermeldingen blijven behouden.
- Huurzone/Huurwoningen-afwisseling blijft intact.
- Authenticatie, RLS, partnerbestemmingen, gegevens en vormgeving zijn niet vervangen.

## Google, rechtstreeks gelezen
Via het door de gebruiker gekozen tweede Google-account en de geverifieerde domeinproperty:
- Sitemap.xml: 22.109 ingediende URL's, nul fouten en nul waarschuwingen; laatste download 26 november 2026. Dit is geen getal voor geïndexeerde URLs.
- Leiden/appartement: 'Discovered - currently not indexed'. De API vermeldt geen crawl- of fetchuitkomst; oorzaak niet vastgesteld.
- Zoekwoorden over aangevraagde periode 4 november tot 1 december: woonaanbod 34 klikken, woonaanbod nl 20, woningaanbod nl 10; huurwoningen amsterdam 1 klik, gemiddelde positie circa 65.
- Dagrapport bevat resultaten tot 30 november; ontbrekende dag niet als nul geïnterpreteerd.

## Tests
- 32 tests in 9 bestanden geslaagd.
- scripts/seo-html-audit.py: 14 representatieve URLs zonder fouten voor HTTP-status, title/H1, canonical, initiële woningkaarten, 404-noindex en parseerbare JSON-LD.
- Browser: zeven pagina's op 1342x882 en 390x844; één title/H1/canonical, geen horizontale overloop of runtimefouten, meer-laden van 12 naar 24 op stad en huis-huren.
- Woningmarkt gaf tijdens één controle een statement-timeout; na foutafhandeling HTTP 200 en bij succesvolle bronrespons zes uitleesbare tabellen. Onderliggende berekening niet bewezen sneller gemaakt.
- Laatste automatische compilatiecontrole: OK.

## Gewijzigde groepen
- src/hooks/useProperties.ts, useBlog.ts en useMarketStats.ts: gedeelde queryopties.
- src/lib/seoUrl, landingFilters, publicListingLoader, cityQuery en bijbehorende tests; citySeoHead met foutregressietests.
- src/components/seo/SEOHead.tsx.
- ListingTypePage, FilteredLandingPage, PropertyTypeCityPage, MarketData.
- Openbare homepage-, huur/koop-, type-, filter-, blog- en woningmarktroutes inclusief taalvarianten.
- scripts/seo-html-audit.py, AGENTS.md en roadmap.md.
- Geen databasewijzigingen, migraties of deployments.

## Nog niet afgerond
- Tweede uitvoeringsronde afgerond voor zoek-SSR en Nederlandse taalindexatiepolicy; bewijs en resterende routetypen staan in SEO-GEO-fase-2.md. Niet het volledige masterplan.
- Complete inventarisatie van provincie-, buurt-, postcode-, pers-, rapport-, rekentool- en overige landingsroutes.
- SSR op pers en andere bronafhankelijke paginatypes, waaronder postcode en buurt. Zoekpagina met URL-filters is nu vooraf geladen en gecontroleerd.
- Volledige taalinhoud en verdere controle van alle eigen route-heads; de bestaande Nederlandse taalindexatiepolicy is nu toegepast in SEOHead en de openbare woningdetail-/expat-heads. De huidige taalpagina's zijn niet allemaal inhoudelijk vertaald.
- Herontwerp of uitbreiding van SEO-beheer met echte auditresultaten, filters en CSV-export.
- Automatische controles van alle sitemapbestanden, afbeeldingen, orphan links en schema-semantiek.
- Nieuwe unieke rapporten en inhoudelijke GEO-uitbreidingen; geen rankinggaranties of fictieve cijfers.
- Veldmetingen voor Core Web Vitals, duurzame optimalisatie van de markt-RPC en schaalmetingen voor SSR-querybelasting.
- Publicatie en hercontrole op eigen domein; daarna Google-herbeoordeling afwachten.
