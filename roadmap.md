# Uitsluitend Daisycon-aanbod, 22 december 2026
- [x] Gedeelde bronuitsluiting stuurt MoreHuurwoningen-details met 301 naar hun plaatsaanbod en sluit ze uit de sitemap. 20 tests slagen; vier oude/nieuwe NL/EN/DE URLs geven echte 301 en Eindhoven-bestemming opent in browser. Publicatie nodig voor live redirects.
- [x] Alle 432 actieve MoreHuurwoningen-woningen en twee bronloze woningen inactief gezet; makelaarsregistratie verborgen en feedkoppeling verwijderd. Historie behouden.
- [x] Controle: nul actieve MoreHuurwoningen-woningen en nul actieve niet-Daisycon-woningen; alle 1.148 historische MoreHuurwoningen-advertenties bewaard.

# Verbeterplan professionele website, 22 december 2026
- [x] Gegevens: kamers en slaapkamers gescheiden (nieuwe kolom, import en labels), eerlijke datumlabels, beschikbaarheid uit de feed, plaatsnamen samengevoegd in overzichten, exacte filteraantallen (Amsterdam-voorbeeld: 469 in lijst en filters). Aanbiedersnaam blijft verborgen (bevestigd).
- [x] Uitstraling: witte basis, minder ronding en badges, rustige woningkaart met één oranje actie.
- [x] Homepage: klassiek zoeken (plaats, type, max. huur) naast AI-zoeken, actueel aantal huurwoningen, kleinere uitgelichte woning.
- [x] Zoeken: actieve filters los te verwijderen, sortering op datum en prijs, kaarttelling duidelijk.
- [x] Woningpagina: "Bekijk bij aanbieder" altijd in beeld, terug naar resultaten, laatste controle zichtbaar.
- [x] 220 tests geslaagd (bestaande routing-suite start niet door pdf.worker); browsercontrole op 360 tot 1920 px zonder horizontale overloop; affiliatelink met sponsored-kenmerk bevestigd.
- [x] Import opnieuw gedraaid voor alle vijf aanbieders: kamertotalen staan nu apart, Kamernet en DirectWonen leveren een startdatum (de andere feeds niet). Drie woningpagina's in de browser gecontroleerd. Huurwoningen.nl stopt per run op de rekenlimiet en werkt in delen bij, oudste eerst.
- [x] Dubbelen: geen actieve dubbelen met huisnummer (dagelijkse ontdubbeling werkt); groepen zonder huisnummer zijn niet aantoonbaar dezelfde woning en blijven staan.
- [x] Verouderd aanbod: 716 verhuurde MoreHuurwoningen-woningen en 117 verdwenen partnerwoningen inactief gezet; de dagelijkse controle bewaakt nu ook de makelaarsfeed (2 tests).
- [x] Gepubliceerd op 22 december 2026; live homepage (klassiek zoeken), Eindhoven, zoeken, contact, woningpagina (knop naar aanbieder, 2 slaapkamers) en accountpagina gaven 200 zonder AdSense-code; /makelaars geeft 301.

# Monitoringherstel, 21 december 2026
- [x] Woningalerts: een expliciet mislukte verzending wordt eenmalig opnieuw geprobeerd met een nieuwe verzend-ID; succesvolle dagelijkse mails blijven gededupliceerd. De alertfunctie is gedeployed zonder echte alertmails te versturen.
- [x] Zoeken: lokaal herkende plaats, prijs, type en kamers blijven werken als AI niet beschikbaar is; niet-toegepaste wensen blijven zichtbaar. Het gewone woord woning vereist geen AI meer.
- [x] Vier e-mailtests, 13 gerichte zoektests en vier browsercontroles geslaagd, inclusief afgebroken AI op desktop en mobiel. Volledige set: 213 tests slagen; de bestaande app-routing-suite start niet door pdf.worker-toegang in de testomgeving.

# AdSense-inhoudskwaliteit, 21 december 2026
- [x] 420 dunne automatische steden- en verhuiscombinaties uit de pagina-sitemap verwijderd; oude URL's geven in alle talen een echte 301 naar gemeentelijke huurcijfers of de verhuischecklist.
- [x] Over, transparantie en veelgestelde vragen herschreven zonder onbevestigde aantallen en verouderde beloftes; nieuwe contactpagina en footerlink toegevoegd, homepage voorzien van eerlijke uitleg over advertenties, cijfers en AI-zoeken.
- [x] AdSense-script en verificatie-meta op verzoek verwijderd; `public/ads.txt` blijft behouden. Een opmaakfout op de doelpagina voor marktcijfers is hersteld.
- [x] Elf gerichte tests en tien browsercontroles geslaagd; echte 301's, eerste HTML, 94 sitemap-URL's, desktop en mobiel zonder ongehandelde paginafouten gecontroleerd. Productiebuild geslaagd met dezelfde 94 URL's in dist. Volledige set: 211 tests slagen; de bestaande app-routing-suite start niet door pdf.worker-toegang in de testomgeving.
- [x] Gepubliceerd en live gecontroleerd op 22 december 2026: geen AdSense-code, contactpagina en sitemap bereikbaar. AdSense-code komt alleen terug wanneer de eigenaar daar later opnieuw voor kiest.

# Dagelijks Facebook-schema, 18 december 2026
- [x] Roulerende stadsdagen, budgetdag, nieuw-vandaag en zaterdaguitlichting, met echte cijfers/foto's en meetbare links.
- [x] Nederlandse datum en 19:30, terugval bij te weinig aanbod en één dagelijkse claim tegen dubbele posts. Meetcode bevat ook de datum, voor afzonderlijke meting per bericht. Instagram blijft apart op het bestaande vieruursritme.
- [x] Zeven echte voorbeeldberichten gaven HTTP 200 met actuele data en foto’s, zonder publicatie; oude vieruurs- en videotaken vervangen.
- [ ] Na de eerstvolgende geplande run de Facebook-publicatie controleren; wacht op 19:30 Nederlandse tijd.

# Facebook-herstel, december 2026
- [x] Meta-fout 190/460 bevestigd: sessie ongeldig gemaakt na wachtwoord- of veiligheidswijziging. Vernieuwd token geldig voor Woonaanbod NL, veilige paginabeperking behouden.
- [x] Echte foutmelding toegevoegd, functie live gedeployed; de oude vieruurstaak is nu vervangen door het dagelijkse schema met expliciete timeout van 180 seconden.
- [x] Eén echte Facebook-fotopost getest: Meta bevestigde post-ID 1254508837756387_122136612609462147. Volledig batchresultaat en volgende geplande run nog niet bevestigd.
- [x] Dagelijkse video's vervangen door het nieuwe postschema; de oude videotaken worden gestopt, geen Shotstack-sleutel nodig.

# Herstel woningvolgorde, 15 december 2026
- [x] Gedeelde afwisseling hersteld, inclusief homepage-raster na willekeurige uitlichting.
- [x] 14 gerichte tests geslaagd; echte homepage (ook herladen), Eindhoven-zoeken en 24 stadskaarten afwisselend zonder duplicaten op 1280px en 411px, geen runtimefouten; build OK. Niet gepubliceerd. Algemene suite: 191 tests slagen, één bestaande routing-suite start niet door pdf.worker-moduletoegang in de testomgeving.

# Bezoekers en zoeken, 9 november 2026
## Alternatieven bij lege zoekresultaten, 10 december 2026
- [x] Nul-telling verborgen; afstandsgecontroleerde alternatieven binnen circa 30 km met ongewijzigde eisen, ook op kaart, en woonmelding-link.
- [x] 23 tests geslaagd; Son en Breugel geeft negen alternatieven tot € 1.000 met minimaal twee slaapkamers, Eindhoven tot € 1 blijft eerlijk leeg; mobiel/desktop, kaartwisseling en detaildoorklik zonder runtimefouten gecontroleerd. Kleine kaartanimatiefout verholpen; niet gepubliceerd.
## Mobiele AI-zoekbalk verduidelijken, 10 december 2026
- [x] Duidelijke AI-kop, korte uitnodiging en volledig leesbare wisselende voorbeeldzinnen op homepage en zoeken.
- [x] 411px en desktop: wisselende voorbeelden en Enter-zoekflow met 12 echte Eindhoven-resultaten; 360px met minder beweging stabiel, geen overflow of runtimefouten, 21 tests geslaagd; niet gepubliceerd.
## AI-zoekfunctie herkenbaar voor AI-assistenten, 10 december 2026
- [x] AI-hulp eerlijk documenteren in beide LLM-bestanden, met deelbare filtervoorbeelden en beperkingen.
- [x] Zichtbaar zoeklabel en homepage/zoekmetadata bijwerken zonder extra promotieblokken of wijzigingen aan indexatiebeleid.
- [x] Server-HTML, LLM-bestanden, mobiele Eindhoven-zoekflow en 21 zoektests gecontroleerd; niet gepubliceerd.
## Zoeken in gewone taal, 10 december 2026
- [x] Gedeelde invoer op homepage en zoeken, met expliciete filters en behouden prijsgrenzen.
- [x] Gratis herkenning voor concrete opdrachten en begrensde AI-hulp voor vrije formuleringen.
- [x] 21 tests en desktop/mobiel gecontroleerd: Zwolle-voorbeeld, echte Eindhoven-woningen, AI met uitgeschreven getallen, balkonmelding, prijsgrenzen, herladen en kaart; niet gepubliceerd.
## Groeiacties, 10 december 2026
- [x] Google-zoekgegevens lezen via de enige beschikbare koppeling en uitsluitend gelijke beschikbare perioden vergelijken.
- [x] Woningalerts beoordelen met actuele abonnementen, geplande uitvoering en echte verzendregistraties.
- [x] Drie Facebookconcepten met getagde stadslinks en correctieverzoek voor Leiden voorbereid, links live gecontroleerd en marketingplan bijgewerkt.
- [ ] Advertentievoorstel: wacht op gerealiseerde affiliateopbrengst, kosten en maximaal verliesbudget; geen betaalde campagne starten.
## Websitefuncties verwijderen, 10 december 2026
- [x] Gevraagde beheeronderdelen en openbare reacties/berichten verwijderen, affiliateknoppen behouden.
- [x] Makelaarspagina’s, aanmelding en claims stoppen; links en sitemaps opschonen.
- [x] 47 tests, zeven HTTP 301s, eigen beheermenu en echte woningpagina op desktop/mobiel gecontroleerd; inzendingen geblokkeerd en vijf oude geplande taken gestopt.
- [ ] Zes oude gepubliceerde diensten definitief verwijderen: platform vereist eerst publicatie en verificatie van de nieuwste versie; broncode verwijderd, aanmeldrechten ingetrokken en geplande taken gestopt.
## Conversieaanpassingen, 8 december 2026
- [x] Huurzone eerst, daarna Huurwoningen.nl en overige aanbieders met behoud van filters en paginering.
- [x] Neutrale reactie-uitleg en woningkaarten naar de detailpagina, inclusief uitgelichte woning.
- [x] 145 tests geslaagd; homepage-kaart naar detail op desktop/mobiel, klikregistratie (201), affiliate-aanvraag en HTTPS-redirect (301), server-HTML en 24 unieke stadspaginakaarten gecontroleerd zonder publicatie. De uiteindelijke externe partnerpagina laadde niet in de testbrowser; transacties zijn niet geverifieerd.
## Woningdetail conversie, 5 december 2026
- [x] Reactieblok, foto-/tekstknoppen en mobiele onderbalk verduidelijken met eerlijke verwachtingen en bestaande affiliatebestemmingen.
- [x] GEO-informatie actualiseren zonder verouderde tellingen als nieuwe feiten te presenteren.
- [x] Desktop, mobiel, affiliate-doorklik en server-HTML gecontroleerd; 134 tests geslaagd, wijzigingen opslaan zonder publicatie.

- [x] Monitoring: volledige Daisycon-feedaanwezigheid bevestigen vóór tijdgebonden updates; drie regressietests geslaagd en functie gedeployed. Volledige live-import niet uitgevoerd: aanroep zonder beheerderssessie geweigerd.
- [x] Monitoring: bestaande budgetreparatie via homepage en gedeelde link (800–1200) inclusief herladen en querygrenzen gecontroleerd; verouderde melding gesloten.
- [x] Woonpeek vergelijken en acht belangrijke huurstadspagina’s leesbaar maken voor crawlers.
- [x] Woningpagina’s verrijken met feitelijke samenvatting, betrouwbare beschikbaarheid en directe stadsaanbodlinks.
- [x] Wijzigingen en aanbodlinks testen zonder te publiceren.
- [x] Budgetoverdracht herstellen voor homepage, gedeelde links en kaartresultaten.
- [x] Zoekpagina een duidelijke kop en passende zoekmachinetitel geven.
- [x] Utrecht-pagina gericht verbeteren zonder extra doorlopende kosten.
- [x] Prijsgrenzen en echte zoekresultaten op desktop en mobiel controleren.
- [ ] Verbeteringen publiceren en gegenereerde zoek/Utrecht-HTML op eigen domein controleren: wacht op publicatieakkoord; overige sitemapfilters blijven buiten deze beperkte reparatie.

# Kaartpagina
- [x] Automatische AI-vertalingen uitschakelen zonder vaste taalbestanden te veranderen.
- [x] Woningoverzichten en beheeroverzicht minder gegevens laten ophalen.
- [x] Achtergrondtaken minder vaak uitvoeren en ongebruikte bezoekverwerking stoppen.
- [x] Zoekflow, woningdetails en kostenbesparende wijzigingen testen zonder te publiceren.
- [ ] Beheeroverzicht ingelogd controleren: geen account gevonden voor de aanvrager; wacht op aanmelden in preview.
- [x] Belangrijkste stadspagina’s verrijken met actuele huurdata, geverifieerde lokale informatie en aanbodlinks.
- [x] Cijfers, aanbodlinks en weergave van stadspagina’s testen zonder te publiceren.
- [x] Nieuw uitgebreid blogartikel en perspublicatie maken met gecontroleerde aanbodcijfers en beeld.
- [x] Beide publicaties opslaan en via de website controleren.
- [x] Laadstatus tonen totdat de benodigde resultaten beschikbaar zijn.
- [x] Plaatsen beperken tot kaartgebied of postcodestraal.
- [x] Bronnen zonder aanbod verbergen en de werking controleren.

# Nieuwe huisstijl
- [x] Aangeleverde logo's, favicon en app-iconen verwerken.
- [x] Kleuren en Sora toepassen zonder pagina-indeling of functionaliteit te wijzigen.
- [x] Website en logo's controleren; niet publiceren.

# Woningmails
- [x] Eigen huisstijl, originele onderwerpregels en compacte woningselectie toepassen.
- [x] Afmeldlinks behouden, voorbeeld controleren en mailfunctie bijwerken.
- [x] Renthunter overal verwijderen (aanbod inactief, import gestopt, partnerpagina)
- [ ] Dagelijkse mail aan alle abonnees + meer affiliateklikken (beperkt door regels voor app-mails)
- [ ] Brevo koppelen + dagelijkse nieuwsbrief met Huurzone-tips
- [ ] Huurzone-knop beter zichtbaar op woningpagina en zoekpagina

# Masterplan 2.0
- [x] Fase 0: architectuur, routes, data, SEO, affiliate, analytics en taken inventariseren in docs/MASTERPLAN.md.
- [x] P0: server-HTML, metadata, canonieke URLs, foutstatussen en sitemaps op representatieve openbare pagina's verifiëren.
- [x] P0: affiliate-attributie, commerciële labels en gebruikersmetingen controleren zonder bestaande bestemmingen te wijzigen.
- [x] P0: eerste aantoonbare soft-404, misleidende interesse, canonieke alias-, tracking- en backendbeveiligingsproblemen herstellen.
- [x] P0: ontbrekende woningen geven route-level 404; backendfouten geven geen lege pagina meer.
- [x] P0: SEOHead overschrijft route-eigen metadata na hydration niet meer.
- [x] P0: woninglookup op stad/type scoped (adres in andere stad = 404)
- [ ] P0: externe widgettoestemming, calculatorattributie en commerciële beloften per aanbieder rechttrekken zonder bestemmingen stil te wijzigen.
- [ ] P0: afbeeldingvarianten, truncatiegrenzen en volledige sessie-/beheercontroles afzonderlijk verifiëren.
- [ ] Fase 0/P0 afronden met acceptatiecriteria, open blokkades en volgende hoogste waardestap.
- [ ] P1 t/m P4: pas na P0 en volgens de prioriteiten uit het masterplan uitvoeren.

- [x] P3: Mijn reacties (status, bezichtiging, agenda-export) + 'Ik heb een woning gevonden' pauzeert alerts
- [ ] Energiewidget/lastenberekeners: wacht op akkoord gebruiker (partnerlinks)
- [x] P1 verhuisplanner (/mijn-verhuizing)
- [x] P3 huurdersprofiel (/mijn-huurdersprofiel)
- [x] Prijsgeschiedenis (automatisch vanaf 26 nov 2026)
- [x] Zoeken in gewone taal (regelgebaseerd, geen AI-kosten)
- [x] Experimentenraamwerk (P4): vaste toekenning, controle in server-HTML, meting via GA na toestemming
- [x] Accountpagina's staan live na publicatie van 22 december 2026 (/mijn-verhuizing geeft 200).

- [x] Monitoring: ontbrekende EN/DE/FR-routes voor reacties, verhuisplanner en huurdersprofiel toevoegen en accountmenu ingelogd controleren.
  - Regel: accountlinks openen dezelfde functie in de gekozen taal, nooit een verzonnen stadspagina.
  - Gelezen: desktopaccountmenu en mobiele menuvoorkeuren in Header, LocalizedLink/locale, alle drie accountpagina's en de NL/EN/DE/FR-routes. Mobiel verwijst naar de bestaande accountpagina; geen links naar deze drie functies in andere menu's of achtergrondtaken gevonden.
  - Hersteld: negen ontbrekende taalroutes en de link van Mijn reacties naar de verhuisplanner die de taal verloor. Gedeelde pagina's en bestaande gegevens/toegang blijven ongewijzigd.
  - Controle: negen accountmenudoorklikken ingelogd met testaccount, geen runtimefouten; vijftien regressietests geslaagd, inclusief taalbehoud naar de verhuisplanner.

- [x] Security: uitsluitend openbare leestoegang tot tijdelijke buurtvoorzieningenopslag verwijderd; bestaande records en overige meldingen ongemoeid gelaten.
  - Regel: bezoekers krijgen buurtvoorzieningen voor een woning, niet rechtstreekse toegang tot de volledige tijdelijke opslag.
  - Gelezen: PropertyDetail, NearbyAmenities, de publieke voorzieningenservice en de databasepolicy. Geen cachegebruik in achtergrondfuncties of databasefuncties gevonden; de woningpagina gebruikt sessieopslag en de aparte service.
  - Controle: databaseprivileges voor anon/authenticated ingetrokken en publieke policy verwijderd; SQL-regressiecontrole opgeslagen.

# Afwisselend woningaanbod
- [x] Huurzone en Huurwoningen.nl afwisselen vóór overige aanbieders in algemene openbare overzichten; thematische top-10-ranglijsten en eigen makelaarsaanbod behouden hun inhoudelijke selectie.
- [x] 18 tests geslaagd; homepage, zoeken, Amersfoort en huis-huren met echte woningen gecontroleerd, inclusief tweede reeks op zoeken en Amersfoort zonder duplicaten of runtimefouten. Niet gepubliceerd.

# Technische SEO/GEO-opdracht, 2 december 2026
- [ ] Fase 1: actuele server-HTML en openbare paginatypes onderzoeken; SSR, canonicals en foutstatussen herstellen.
- [ ] Fase 2: metadata, schema, interne links en taalvarianten controleren en aantoonbare fouten oplossen.
- [ ] Fase 3: bestaande lokale data, rapporten en bronvermeldingen controleren en verbeteren.
- [ ] Fase 4: afbeeldingen, laden, paginering en querybelasting verifiëren.
- [ ] Fase 5: bestaande SEO-beheerfuncties beoordelen, herbruikbare controles en rapportage toevoegen.
- [x] Google gelezen via gekozen tweede account: sitemap zonder fouten, Leiden/appartement ontdekt maar niet geïndexeerd; zoekverkeer vooral merktermen.

- [x] Eerste SEO-ronde: SSR woningkaarten, bloginhoud, markttabellen, canonicals en 404s hersteld; 32 tests en 14 HTML-controles slagen; desktop/mobiel geverifieerd.
- [ ] Uitgebreide audit verder uitvoeren volgens docs/SEO-GEO-voortgang.md; oorspronkelijke vijf fasen nog niet volledig afgerond.
- [x] Tweede SEO-ronde: URL-zoekfilters vooraf laden, bestaande Nederlandse taalindexatiepolicy toepassen en aanvullende routetypen inventariseren.
- [x] Tweede SEO-ronde: 44 regressietests, 23 HTML-controles en echte zoek-/woningflows op desktop en mobiel gecontroleerd; voortgang vastgelegd in docs/SEO-GEO-fase-2.md zonder publicatie.

# Internationale vindbaarheid, 5 december 2026
- [x] Zes Engelstalige stadshubs met actueel huurwoningaanbod en duidelijke reactieknoppen.
- [x] Vier Engelstalige huurgidsen en een Duitse woon-/WG-gids met controleerbare bronnen.
- [x] Taalmetadata, interne links, internationale sitemap en LLM-bestanden aansluiten, bestaande vertaal-noindex behouden.
- [x] Tests, server-HTML, desktop/mobiel en affiliate-doorklik controleren; opslaan zonder publicatie.
- [ ] Internationale pagina’s op het eigen domein en volledige productie-sitemap controleren: wacht op publicatie; bestaande gekopieerde sitemap-pages.xml bevat nog oude taalalternatieven.

# Corporatieportalen verwijderen, 10 december 2026
- [x] Corporatieaanbod inactief gemaakt, tien scrapers uitgezet en beide importtaken plus functies verwijderd.
- [x] Portaalpagina’s en woningen uitgesloten uit sitemap; oude NL/EN/DE/FR URLs krijgen 301 naar actueel stadsaanbod.
- [x] Beheerbediening verwijderd; nul actief corporatieaanbod en vijf echte HTTP 301-voorbeelden plus browserbestemming gecontroleerd.

# HTML-ontwerp doorvoeren, 22 december 2026
- [x] Kleuren, letters, knoppen, menu en voettekst volgens woonaanbod-nl-ontwerp.html.
- [x] Homepage, woningkaart, zoekpagina, stadspagina, woningpagina, woonalert, inloggen, Over ons en veelgestelde vragen omgebouwd.
- [x] 220 tests geslaagd; desktop en mobiel bekeken, zoeken vanaf homepage en mobiel menu getest. Niet gepubliceerd.
- [ ] Overige pagina's (blog, steden-overzicht, rekenhulpen, registreren) hebben de nieuwe kleuren en kaarten, maar nog hun oude paginakop: wacht op keuze van de eigenaar.
