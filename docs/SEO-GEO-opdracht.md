# Uitgebreide technische SEO, GEO en Google-indexatie optimalisatie – woonaanbod-nl.nl

Je bent een senior Technical SEO Engineer, GEO-specialist, full-stack developer en specialist in programmatic SEO voor grote vastgoedplatformen.

Voer een volledige technische en inhoudelijke SEO-optimalisatie uit voor https://www.woonaanbod-nl.nl.

Het platform ontvangt momenteel onvoldoende organisch verkeer vanuit Google, ondanks de vele bestaande SEO-pagina's, woningadvertenties, stedenpagina's, filters, meertaligheid en woningmarktinformatie.

Het doel is om woonaanbod-nl.nl optimaal vindbaar, crawlbaar, indexeerbaar en begrijpelijk te maken voor Google, Bing en AI-zoekmachines zoals ChatGPT, Perplexity en Gemini.

**BELANGRIJKE RANDVOORWAARDEN**

- Onderzoek eerst de volledige bestaande codebase, database, routing en infrastructuur.
- Controleer welke onderstaande onderdelen al correct geïmplementeerd zijn.
- Los daadwerkelijk gevonden problemen op.
- Geef niet alleen adviezen, maar implementeer de verbeteringen.
- Behoud alle bestaande functionaliteiten.
- Behoud het huidige design en de gebruikerservaring.
- Verwijder geen bestaande functionaliteiten of waardevolle pagina's.
- Voorkom dubbele implementaties.
- Gebruik uitsluitend echte databasegegevens.
- Verzin geen woningaanbod, statistieken, prijzen, reviews of marktgegevens.
- Gebruik geen cloaking, keyword stuffing of andere black-hat SEO-technieken.
- Werk gefaseerd en test iedere wijziging.
- Bescherm bestaande authenticatie, databasebeveiliging en RLS policies.

## 1. Volledige technische SEO-audit

Onderzoek alle bestaande paginatypes, waaronder:

- Homepage
- Huurwoningen
- Koopwoningen
- Stedenpagina's
- Provinciepagina's
- Gemeentepagina's
- Buurtpagina's
- Woningtypepagina's
- Individuele woningadvertenties
- Zoekresultaten
- Filterpagina's
- Woningmarktinformatie
- Blogs
- Rekentools
- Meertalige pagina's
- Overige landingspagina's

Controleer per paginatype:

- HTTP-statuscodes
- Indexeerbaarheid
- Crawlbaarheid
- Canonical-tags
- Robots meta tags
- Title-tags
- Meta descriptions
- H1, H2 en H3
- Structured data
- Interne links
- HTML-rendering
- Duplicate content
- Soft 404's
- Redirects
- Hreflang
- Mobiele prestaties
- Core Web Vitals

Los alle aantoonbare problemen op.

## 2. KRITIEK: Server-side rendering en prerendering

Onderzoek hoe zoekmachines de huidige React/JavaScript-website uitlezen.

Bij externe uitlezing zijn eerder mogelijke problemen geconstateerd, zoals:

- Aanbod laden...
- Laden...
- 0 woningen beschikbaar
- Onjuiste woningaantallen
- Generieke pagina-inhoud
- Tegenstrijdigheden tussen metadata en zichtbare content

Verifieer deze problemen aan de hand van de daadwerkelijke HTML-response en gerenderde DOM.

Zorg ervoor dat belangrijke openbare SEO-pagina's direct bruikbare HTML teruggeven, inclusief relevante databasegegevens.

Onderzoek welke oplossing het beste aansluit bij de bestaande Lovable-architectuur:

- Server-side rendering (SSR)
- Static Site Generation (SSG)
- Incremental Static Regeneration (ISR)
- Dynamische prerendering
- Edge-rendering

Gebruik de technisch meest geschikte en schaalbare oplossing binnen de bestaande hostingomgeving.

De initiële HTML moet waar mogelijk bevatten:

- Unieke title-tag
- Meta description
- Canonical
- Hreflang
- H1
- Lokale SEO-content
- Actueel woningaantal
- Woningtitels
- Woningprijzen
- Woningkenmerken
- Links naar woningadvertenties
- Woningmarktinformatie
- Breadcrumbs
- Structured data

Een zoekmachine mag voor essentiële content niet volledig afhankelijk zijn van client-side API-calls.

Zorg ervoor dat gebruikers en zoekmachines inhoudelijk dezelfde informatie ontvangen.

Voorkom dat een database- of API-fout resulteert in onterecht weergegeven nul woningen.

Implementeer geschikte caching en cache-invalidatie zodat gegevens actueel blijven zonder onnodige databasebelasting.

## 3. Dynamische SEO-metadata

Controleer en verbeter de centrale SEO-component of SEO-service.

Iedere indexeerbare pagina moet beschikken over:

- Unieke title
- Unieke meta description
- Correcte canonical
- Correcte robots-directive
- Open Graph-metadata
- Twitter Card-metadata
- Correcte taalinstellingen
- Relevante structured data

Genereer metadata op basis van actuele databasegegevens.

Voorbeeld:

Title:
Huurwoningen Amsterdam – [aantal] beschikbare woningen | Woonaanbod NL

H1:
Huurwoningen in Amsterdam

Meta description:
Bekijk [aantal] beschikbare huurwoningen in Amsterdam. Vergelijk actuele huurprijzen, appartementen, studio's en huizen.

Gebruik dynamische aantallen alleen wanneer deze betrouwbaar en actueel zijn.

Voorkom:

- Dubbele titles
- Dubbele descriptions
- Generieke metadata op specifieke pagina's
- Tegenstrijdige woningaantallen
- Metadata met foutieve of ontbrekende waarden
- Overmatige herhaling van zoekwoorden

Zorg dat metadata ook aanwezig is in de initiële HTML-response.

## 4. Sitemap optimalisatie

Controleer en herstel:

https://www.woonaanbod-nl.nl/sitemap.xml

Implementeer indien nodig een dynamische XML sitemap-index.

Gebruik waar relevant afzonderlijke sitemaps voor:

- Statische pagina's
- Huurwoningen
- Koopwoningen
- Steden
- Provincies
- Gemeenten
- Buurten
- Woningtypes
- Individuele woningadvertenties
- Blogs
- Woningmarktrapporten
- Rekentools
- Nederlandse pagina's
- Engelse pagina's
- Duitse pagina's
- Franse pagina's

Splits grote sitemaps automatisch volgens de officiële sitemaplimieten.

Neem uitsluitend URL's op die:

- HTTP 200 retourneren
- Indexeerbaar zijn
- Canoniek zijn
- Daadwerkelijk bestaan
- Voldoende toegevoegde waarde bevatten

Verwijder permanent verdwenen woningadvertenties en ongeldige URL's automatisch uit de sitemap.

Gebruik correcte lastmod-waarden op basis van daadwerkelijke inhoudelijke wijzigingen.

Gebruik geen kunstmatig bijgewerkte lastmod-waarden.

Zorg dat de sitemap automatisch wordt bijgewerkt bij nieuwe en verwijderde woningen.

## 5. Robots.txt en crawlerbeheer

Controleer en optimaliseer:

https://www.woonaanbod-nl.nl/robots.txt

Zorg dat publieke SEO-pagina's toegankelijk zijn voor relevante zoekmachinecrawlers.

Controleer onder andere:

- Googlebot
- Bingbot
- OAI-SearchBot
- PerplexityBot

Maak onderscheid tussen zoekmachinecrawlers en crawlers voor AI-modeltraining.

Blokkeer waar nodig:

- Adminpagina's
- Interne dashboards
- Accountpagina's
- Privégegevens
- Interne API-endpoints
- Niet-relevante zoekparameters
- Technische duplicaten

Zorg dat noodzakelijke JavaScript- en CSS-bestanden niet onbedoeld worden geblokkeerd.

Vermeld de canonieke sitemaplocatie.

Controleer dat robots.txt, noindex en canonical-tags elkaar niet tegenwerken.

## 6. Canonical en duplicate content

Onderzoek alle bestaande URL-varianten.

Controleer:

- www versus non-www
- HTTP versus HTTPS
- Trailing slashes
- Hoofdletters versus kleine letters
- Queryparameters
- Sorteerparameters
- Filterparameters
- Trackingparameters
- Zoekresultaten
- Meertalige URL's
- Dubbele woningadvertenties
- Overlappende landingspagina's

Gebruik één consistente canonieke URL-structuur.

Implementeer permanente redirects waar nodig.

Zorg dat iedere unieke indexeerbare pagina een correcte self-referencing canonical heeft.

Voorkom dat verschillende URL's met dezelfde zoekintentie met elkaar concurreren.

Maak onderscheid tussen waardevolle SEO-landingspagina's en tijdelijke gebruikersfilters.

## 7. Programmatic SEO optimaliseren

Optimaliseer de bestaande programmatic SEO-architectuur.

Denk aan relevante zoekintenties zoals:

- Huurwoningen Amsterdam
- Appartement huren Rotterdam
- Studio huren Utrecht
- Kamer huren Groningen
- Huis huren Eindhoven
- Huurwoningen onder € 1.000
- Huurwoningen onder € 1.500
- Gemeubileerde huurwoningen
- Koopwoningen per stad
- Nieuw woningaanbod
- Wonen in een specifieke buurt

Maak alleen indexeerbare landingspagina's wanneer er voldoende unieke inhoud, zoekintentie en toegevoegde waarde aanwezig is.

Genereer niet automatisch miljoenen filtercombinaties.

Voorkom thin content, doorway pages en grootschalige duplicaten.

Gebruik een schaalbare URL-architectuur en centrale SEO-logica.

Beoordeel bestaande pagina's zonder aanbod individueel. Een pagina zonder actueel aanbod kan indexeerbaar blijven als deze voldoende blijvende, unieke en nuttige inhoud bevat.

## 8. Unieke lokale SEO-content

Verbeter alle steden-, gemeenten-, provincie- en buurtpagina's met echte gegevens uit de woningdatabase.

Toon waar betrouwbaar beschikbaar:

- Actueel aantal woningen
- Aantal huurwoningen
- Aantal koopwoningen
- Gemiddelde huurprijs
- Mediane huurprijs
- Gemiddelde koopprijs
- Prijs per vierkante meter
- Gemiddelde woonoppervlakte
- Nieuwe woningen afgelopen 24 uur
- Nieuwe woningen afgelopen 7 dagen
- Beschikbare woningen per prijsklasse
- Beschikbare woningen per woningtype
- Prijsverschillen tussen buurten
- Historische prijsontwikkelingen
- Ontwikkeling van het woningaanbod

Vermeld bij statistieken:

- Peildatum
- Databron
- Steekproefgrootte
- Berekeningsmethode
- Eventuele beperkingen

Gebruik minimumsteekproeven voordat statistieken worden gepubliceerd.

Maak iedere lokale pagina inhoudelijk onderscheidend.

Voeg nuttige informatie toe over lokale woningmarkten, woningtypes, prijssegmenten en omliggende gebieden.

Vermijd generieke AI-teksten waarin uitsluitend plaatsnamen worden vervangen.

Gebruik natuurlijke Nederlandse teksten zonder keyword stuffing.

## 9. Structured data en rich snippets

Onderzoek alle bestaande JSON-LD-implementaties.

Implementeer en optimaliseer relevante Schema.org-types:

- Organization
- WebSite
- WebPage
- CollectionPage
- BreadcrumbList
- ItemList
- RealEstateListing
- Apartment
- House
- Residence
- Offer
- Place
- PostalAddress
- GeoCoordinates
- ImageObject
- Article
- BlogPosting
- Dataset
- FAQPage, uitsluitend wanneer relevant

Gebruik per paginatype uitsluitend toepasselijke structured data.

Voor individuele woningen moeten waar beschikbaar de volgende eigenschappen worden opgenomen:

- Naam
- Omschrijving
- URL
- Afbeeldingen
- Woningtype
- Woonoppervlakte
- Aantal kamers
- Aantal slaapkamers
- Adres
- Plaats
- Postcode
- Land
- Geografische locatie
- Prijs
- Valuta
- Beschikbaarheid
- Publicatiedatum
- Datum laatste wijziging

Structured data moet overeenkomen met de daadwerkelijk zichtbare pagina-inhoud.

Gebruik geen fictieve reviews, beoordelingen of prijzen.

Gebruik stabiele @id-referenties en voorkom dubbele schema-entiteiten.

Valideer de JSON-LD tegen Schema.org en de relevante Google Rich Results-richtlijnen.

Houd rekening met het verschil tussen geldige Schema.org-markup en daadwerkelijk door Google ondersteunde rich results.

## 10. GEO – Generative Engine Optimization

Optimaliseer de website voor vindbaarheid en citeerbaarheid binnen AI-zoekmachines.

Positioneer woonaanbod-nl.nl als een betrouwbare informatiebron over de Nederlandse woningmarkt.

Implementeer waar passend:

- Duidelijke definities
- Directe antwoorden op relevante woonvragen
- Feitelijke samenvattingen
- Uitleesbare HTML-tabellen
- Duidelijke bronvermeldingen
- Publicatie- en wijzigingsdatums
- Transparante onderzoeksmethoden
- Auteursinformatie
- Bedrijfsinformatie
- Duidelijke paginahiërarchie
- Actuele woningmarktstatistieken
- Permanente URL's voor onderzoeken

Maak bestaande woningmarktinformatie beter toegankelijk voor crawlers.

Onderzoek de toegevoegde waarde van:

- llms.txt
- llms-full.txt
- Openbare woningmarktdatabestanden
- Citeerbare woningmarktrapporten

Implementeer deze alleen wanneer technisch zinvol en onderhoudbaar.

Behandel llms.txt niet als bewezen rankingfactor.

Maak nooit privégegevens of vertrouwelijke database-informatie openbaar.

## 11. Woningmarktrapporten en contentautoriteit

Ontwikkel een schaalbare structuur voor originele woningmarktonderzoeken op basis van beschikbare eigen data.

Voorbeelden:

- Nederlandse huurwoningmonitor
- Huurprijzen per gemeente
- Goedkoopste gemeenten om te huren
- Duurste huurmarkten van Nederland
- Woningaanbod per provincie
- Ontwikkeling van huurprijzen
- Beschikbaarheid van betaalbare huurwoningen
- Benodigd inkomen per huurprijsklasse
- Vergelijking tussen Nederlandse studentensteden
- Verschillen tussen koop- en huurmarkten
- Woningaanbod per vierkante meter

Gebruik uitsluitend betrouwbare data.

Publiceer historische trends alleen als er voldoende historische gegevens beschikbaar zijn.

Maak deze pagina's geschikt als bron voor journalisten, woningzoekers, onderzoekers en AI-zoekmachines.

Voeg relevante interne links toe naar stedenpagina's en actuele woningoverzichten.

## 12. Interne linkstructuur

Optimaliseer de volledige interne linkstructuur.

Gebruik crawlbare HTML-links met echte href-attributen.

Zorg voor relevante interne links tussen:

- Homepage
- Provincies
- Gemeenten
- Steden
- Buurten
- Woningtypes
- Prijsklassen
- Individuele woningen
- Blogs
- Woningmarktrapporten
- Rekentools

Voeg waar passend onderdelen toe zoals:

- Populaire steden
- Omliggende plaatsen
- Vergelijkbare woningen
- Gerelateerde woningtypes
- Vergelijkbare huurprijzen
- Relevante woningmarktinformatie
- Nieuw woningaanbod

Implementeer consistente breadcrumbs.

Voorkom orphan pages.

Zorg dat belangrijke landingspagina's via een beperkt aantal logische klikken bereikbaar zijn vanaf de homepage.

Voorkom overmatige of irrelevante interne links.

## 13. Meertalige SEO

Controleer de volledige implementatie van:

- Nederlands
- Engels
- Duits
- Frans

Zorg per taalvariant voor:

- Volledig vertaalde pagina-inhoud
- Vertaalde metadata
- Correcte HTML-lang
- Correcte hreflang
- Wederkerige hreflang-verwijzingen
- Correcte canonical
- Consistente URL-structuur
- Vertaalde structured data waar relevant
- Correcte interne links
- Correcte taalkeuze

Implementeer waar passend x-default.

Voorkom dat Engelse, Duitse of Franse pagina's Nederlandse standaardteksten bevatten.

Voorkom dat vertaalde pagina's allemaal naar de Nederlandse canonical verwijzen.

Neem incomplete vertalingen niet automatisch op in de index.

## 14. Google Core Web Vitals

Onderzoek en optimaliseer:

- Largest Contentful Paint (LCP)
- Interaction to Next Paint (INP)
- Cumulative Layout Shift (CLS)
- Time to First Byte (TTFB)
- JavaScript-bundlegrootte
- Database-response tijden
- Mobiele prestaties

Streef naar:

- LCP maximaal 2,5 seconden
- INP maximaal 200 milliseconden
- CLS maximaal 0,1

Gebruik waar passend:

- Code splitting
- Lazy loading
- Image optimization
- WebP of AVIF
- Responsive afbeeldingen
- Correcte afbeeldingsdimensies
- CDN-caching
- Database-indexen
- Geoptimaliseerde queries
- Preloading van essentiële resources
- Caching van woningmarktstatistieken

Laad essentiële boven-de-vouw-content niet onnodig vertraagd.

Behoud de huidige gebruikerservaring.

## 15. SEO voor woningafbeeldingen

Controleer alle woningafbeeldingen.

Optimaliseer:

- Alt-teksten
- Afbeeldingsformaten
- Bestandsgrootte
- Responsive weergave
- Afmetingen
- Lazy loading
- Indexeerbaarheid
- Afbeeldings-URL's

Gebruik beschrijvende alt-teksten op basis van betrouwbare beschikbare informatie.

Voeg waar relevant afbeeldingen toe aan de XML-sitemaps.

Voorkom keyword stuffing in alt-teksten.

## 16. Verlopen woningadvertenties

Ontwikkel een consistente SEO-strategie voor woningen die niet langer beschikbaar zijn.

Maak onderscheid tussen:

- Tijdelijk niet beschikbaar
- Verhuurd
- Verkocht
- Verlopen advertentie
- Permanent verwijderde woning
- Dubbele advertentie

Toon een duidelijke beschikbaarheidsstatus.

Bied relevante alternatieve woningen aan.

Behoud een pagina alleen wanneer deze nog daadwerkelijke waarde heeft.

Gebruik HTTP 404 of 410 wanneer een pagina permanent verwijderd is en geen toegevoegde waarde meer heeft.

Verwijder permanent verdwenen URL's uit de sitemap.

Redirect uitsluitend wanneer er een daadwerkelijk gelijkwaardige vervangende pagina bestaat.

Voorkom massale redirects naar de homepage.

## 17. E-E-A-T en betrouwbaarheid

Verbeter de transparantie en betrouwbaarheid van het platform.

Controleer en optimaliseer:

- Over ons
- Contactgegevens
- Bedrijfsinformatie
- Privacybeleid
- Algemene voorwaarden
- Redactioneel beleid
- Databronnen
- Onderzoeksmethodologie
- Auteursinformatie
- Correctiebeleid
- Disclaimer woningmarktstatistieken
- Uitleg over actualiteit van woningadvertenties

Maak duidelijk hoe woninggegevens worden verzameld, verwerkt en bijgewerkt.

Gebruik uitsluitend echte bedrijfsgegevens en auteurs.

Voeg geen fictieve keurmerken, reviews of expertiseclaims toe.

## 18. Google Search Console en analytics

Controleer de bestaande integraties met:

- Google Search Console
- Google Analytics 4
- Bing Webmaster Tools

Behoud bestaande verificatiesleutels en tracking-ID's.

Voeg geen dubbele tracking toe.

Ondersteun waar technisch mogelijk monitoring van:

- Organische klikken
- Vertoningen
- CTR
- Gemiddelde positie
- Indexatiestatus
- Sitemapstatus
- Crawlproblemen
- Structured data-fouten
- Organische conversies

Vraag nooit om geheime sleutels in publieke frontendcode.

Rapporteer welke externe verificaties of toegangsrechten nog nodig zijn.

## 19. Automatisch SEO-dashboard in het bestaande adminpanel

Voeg indien nog niet aanwezig een beveiligd SEO-dashboard toe aan het bestaande adminpanel.

Toon waar betrouwbaar meetbaar:

- Totaal aantal openbare URL's
- Aantal indexeerbare URL's
- Aantal sitemap-URL's
- Pagina's zonder title
- Pagina's zonder meta description
- Pagina's zonder H1
- Dubbele titles
- Dubbele descriptions
- Ontbrekende canonicals
- Ongeldige canonicals
- Broken links
- Orphan pages
- Soft 404-risico's
- Structured data-fouten
- Ontbrekende hreflang
- Lege landingspagina's
- Verlopen advertenties
- Tegenstrijdige woningaantallen
- Laatste sitemap-update
- Laatste technische SEO-controle

Maak problemen filterbaar op paginatype, ernst en URL.

Gebruik prioriteiten:

- Kritiek
- Hoog
- Gemiddeld
- Laag

Voeg indien passend een handmatige auditfunctie en CSV-export toe.

Voer grote controles in batches uit om databasebelasting te beperken.

Maak onderscheid tussen lokaal gemeten indexeerbaarheid en daadwerkelijke Google-indexatie. Google-indexatie mag uitsluitend worden gerapporteerd wanneer deze informatie uit een betrouwbare Google-bron komt.

## 20. Automatische kwaliteitscontrole

Ontwikkel herbruikbare SEO-tests die controleren of:

- Iedere indexeerbare pagina een unieke title heeft.
- Iedere indexeerbare pagina een correcte canonical heeft.
- Sitemap-URL's HTTP 200 retourneren.
- Sitemap-URL's indexeerbaar zijn.
- Woningaantallen overeenkomen met de database.
- Metadata overeenkomt met de zichtbare inhoud.
- Structured data geldige JSON-LD bevat.
- Hreflang correct en wederkerig is.
- Interne links werken.
- Belangrijke content aanwezig is in de initiële HTML.
- Onbekende URL's geen generieke HTTP 200-pagina retourneren.
- Meertalige pagina's de juiste taal bevatten.

Voeg waar mogelijk regressietests toe zodat toekomstige updates bestaande SEO-functionaliteit niet beschadigen.

## 21. Uitvoeringsvolgorde

**Fase 1 – Kritieke technische problemen**

- HTML-rendering
- SSR of prerendering
- Correcte databasegegevens
- Correcte routing
- HTTP-statuscodes
- Indexeerbaarheid
- Sitemap
- Robots.txt
- Canonicals

**Fase 2 – On-page SEO**

- Metadata
- Headings
- Structured data
- Interne links
- Duplicate content
- Hreflang
- Woningadvertenties

**Fase 3 – Content en GEO**

- Unieke lokale content
- Woningmarktstatistieken
- Woningmarktrapporten
- E-E-A-T
- AI-vindbaarheid

**Fase 4 – Prestaties**

- Core Web Vitals
- Afbeeldingen
- JavaScript
- Databasequeries
- Caching

**Fase 5 – Monitoring**

- SEO-dashboard
- Automatische controles
- Regressietests
- Search Console-integratie
- Rapportage

## 22. Acceptatiecriteria

De opdracht is pas afgerond wanneer de geïmplementeerde onderdelen aantoonbaar getest zijn.

Controleer representatieve URL's uit ieder paginatype.

Test zowel de initiële HTML-response zonder JavaScript als de volledig gerenderde pagina.

Controleer dat:

- Het juiste woningaanbod uitleesbaar is.
- Geen onterechte nulwaarden verschijnen.
- Titles, headings en databasegegevens overeenkomen.
- Specifieke URL's geen generieke homepage-inhoud teruggeven.
- Sitemaps geldig zijn.
- Robots.txt correct functioneert.
- Canonicals correct zijn.
- Structured data valide is.
- Interne links werken.
- Taalvarianten correct functioneren.
- Mobiele functionaliteiten behouden blijven.
- Bestaande functionaliteiten niet beschadigd zijn.

## 23. Eindrapportage

Lever na de implementatie een overzicht op met:

1. Welke problemen daadwerkelijk zijn gevonden.
2. Welke onderdelen al correct waren.
3. Welke problemen zijn opgelost.
4. Welke bestanden zijn gewijzigd.
5. Welke databasewijzigingen zijn uitgevoerd.
6. Welke SEO-functionaliteiten zijn toegevoegd.
7. Welke tests zijn uitgevoerd.
8. Wat de testresultaten zijn.
9. Welke problemen nog openstaan.
10. Welke hosting- of infrastructuurbeperkingen bestaan.
11. Welke externe verificaties nog nodig zijn.
12. Wat de aanbevolen vervolgstappen zijn.

Maak geen ongefundeerde claims dat Google-indexatie of rankings gegarandeerd zijn verbeterd.

Het uiteindelijke doel is om woonaanbod-nl.nl te ontwikkelen tot een technisch uitstekend, schaalbaar, betrouwbaar en optimaal vindbaar Nederlands woningplatform.

Begin nu met het onderzoeken van de bestaande codebase en voer vervolgens de verbeteringen gefaseerd daadwerkelijk door.