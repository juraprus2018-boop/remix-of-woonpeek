# SEO/GEO, tweede uitvoeringsronde

Datum: 2 december 2026. Geen publicatie uitgevoerd.

## Afgerond
- Zoekpagina en EN/DE/FR-varianten laden hun eerste 12 resultaten vooraf vanuit dezelfde query als de interactieve lijst. De bestaande budgetparser en inkomensgrens blijven leidend.
- Stadscorrectie gebruikt in de loader dezelfde plaatsnamen en dezelfde fuzzy matching als in de browser.
- De canonical van zoeken verwijst naar de bestaande `/woning-zoeken`, niet meer naar de oude redirect `/zoeken`. Tijdelijke URL-zoekfilters krijgen noindex,follow; de landelijke zoekpagina blijft indexeerbaar.
- De bestaande Nederlandse indexatieafspraak wordt nu ook in runtime-HTML toegepast: EN/DE/FR blijven bruikbaar, krijgen noindex,follow en verwijzen canoniek naar hun Nederlandse tegenhanger. Er worden geen vreemde-taalalternatieven voor noindex-pagina's geadverteerd.
- Nederlandse indexeerbare pagina's met SEOHead, de homepage, stadshubs en woningdetails geven alleen nl/x-default-alternatieven. Woningdetails en expatpagina's met eigen route-head nemen dezelfde uitsluiting over.
- Het WebSite SearchAction verwijst naar `/woning-zoeken`.
- Bronfouten tijdens de eerste zoekquery worden niet als nul woningen opgeslagen; de zoekpagina toont een foutmelding met opnieuw-proberenknop.

## Gecontroleerd
- Voor de wijziging: zoeken in Leiden met €800–€1200 gaf HTTP 200 maar geen woningkaarten in de eerste HTML; canonical wees naar `/zoeken`. Engelse Leiden-pagina en Engelse homepage waren indexeerbaar met eigen taalcanonical.
- Na de wijziging: zoeken geeft 12 echte kaarten in de eerste HTML, de bestaande canonical en noindex bij URL-filters. De Engelse pagina's behouden hun inhoud, maar volgen de Nederlandse indexatieafspraak.
- 44 tests in 10 bestanden geslaagd, inclusief budget, inkomensgrens, cache-overeenkomst, bronfouten, aanbiederafwisseling, stadmetadata en taalpolicy.
- 23 HTML-controles zonder fouten voor status, title, H1, canonical, initiële kaarten waar vereist, taal-/zoekuitsluiting en parseerbare JSON-LD.
- Browser op 1199×882 en 390×844: eerste 12 kaarten, alle gecontroleerde prijzen binnen €800–€1200, verder laden tot 47 zichtbare unieke kaarten, budget in URL behouden, geen horizontale overloop of runtimefouten. De totaaltelling was 57 bronadvertenties; de bestaande adresdeduplicatie verklaart dat dit geen 57 unieke kaarten hoeft te zijn.
- Echte woning via de zoekresultaten geopend; Engelse versie gecontroleerd op noindex en Nederlandse canonical.
- Laatste automatische compilatiecontrole: OK.

## Aanvullende inventarisatie, niet als opgelost beschouwd
De routeboom bevat 444 routebestanden, inclusief taalvarianten, technische routes en redirects. Dit is geen getal voor openbare of geïndexeerde pagina's.

| Groep | Vastgesteld | Resterende controle |
| --- | --- | --- |
| Persoverzicht en persdetail | Eigen pagina's en publieke queries aanwezig; routes hebben nog geen loader. Detailquery slikt bronfout in. | Vooraf laden, ontbrekende persdetailpagina en bronfouten onderscheiden; datums en schema toetsen. |
| Postcode | `/postcode/2311` geeft HTTP 200 en eigen metadata, maar geen initiële woninglinks in de steekproef. | Query vooraf laden en minimaal 6 actieve huurwoningen als indexatiecriterium aantonen. |
| Buurt | `/buurt/leiden/binnenstad` geeft HTTP 200 en eigen metadata, maar geen initiële woninglinks in de steekproef. Query en buurtfacetten staan in de pagina. | Vooraf laden, foutstatus en huursteekproef toetsen. |
| Rapporten en rekentools | Routes aanwezig; deze ronde niet inhoudelijk of volledig gecontroleerd. | Eigen titels/schema, steekproeven, bronvermelding en interne links per paginatype. |
| Taalinhoud | Bestaande vaste vertalingen behouden; sommige inhoud blijft Nederlands of Engels. | Inhoudelijke vertaling apart beoordelen; geen automatische AI-vertaling toegevoegd. |
| Sitemap en statische hosting | Deze ronde geen generator of publicatie gewijzigd. | Werkelijke productie-HTML voor postcode/buurt/filter en samenhang met sitemap controleren; huidige preview-SSR is geen bewijs voor gepubliceerde statische bestanden. |

Het volledige SEO/GEO-masterplan blijft open. De volgende inhoudelijke stap is pers-, postcode- en buurtpagina's vooraf laden met betrouwbare indexatiecriteria, daarna schema- en interne-linkcontroles uitbreiden.

De wijzigingen bereiken het eigen domein pas na publiceren. Geen Google-indexatie of rankingverbetering geclaimd.
## Fase 3 (3 december 2026)
- Persoverzicht en persdetail laden vooraf; onbekende publicatie geeft 404/noindex, bronfout wordt niet meer als 404 getoond. Gecontroleerd: /pers 14 publicatielinks in eerste HTML, detail met H1 en bevindingen.
- Postcode laadt vooraf; ongeldige postcode geeft 404 in plaats van een clientredirect. /postcode/2311: 28 woningkaarten in eerste HTML, indexeerbaar.
- Buurt laadt vooraf en krijgt noindex,follow onder 6 actieve huurwoningen. /buurt/leiden/binnenstad heeft 0 woningen en is nu noindex.
- Open: rapporten en rekentools, schema- en interne-linkcontroles, sitemapsamenhang voor postcode/buurt in productie-HTML.

## Fase 4 (3 december 2026)
- Huurprijs-index en heatmap laden vooraf: Leiden toont gemiddelde € 1.676, mediaan € 1.745, € 28/m² en steekproef 207 in de eerste HTML; heatmap Leiden 14 postcodes.
- Beide lazen eerder maximaal 1000 rijen en negeerden bronfouten; nu volledig gepagineerd per exacte stad en fouten worden niet als lege cijfers getoond.
- Noindex onder 6 huurwoningen; heatmap ook pas met een postcode met minstens 3 prijzen (conform sitemapregel).
- Rekentools (budgetcheck, huurprijs-check, hypotheek) zijn statisch en hadden al title, H1 en canonical.
- Open: toplijst, cijfers en markt per stad vooraf laden; schema- en interne-linkcontroles.

## Fase 5 (3 december 2026)
- Toplijsten (goedkoopste, grootste, buurten), markt en cijfers per stad laden vooraf via `src/lib/cityReportQueries.ts`.
- Exacte plaatsnaam in plaats van een deelwoordmatch; buurtenranking leest alle woningen gepagineerd (eerder max 5000). Markt rekent alleen met huurwoningen; koop apart geteld. Leiden: 207 huurwoningen, gelijk aan de huurprijs-index.
- Noindex onder 6 huurwoningen (toplijsten, markt), buurten onder 3 gerankte buurten, cijfers zonder CBS-inwonertal. Leiden-buurten is noindex: te weinig ingevulde buurten.
- Cijfers: react-helmet vervangen door SEOHead, gedachtestreepjes verwijderd; CBS-storing toont foutmelding.
- Open: schema- en interne-linkcontroles, sitemapsamenhang.

## Fase 6 (3 december 2026)
- Gestructureerde gegevens op 17 paginatypen gecontroleerd: alles parseerbaar, geen lege of "laden"-waarden.
- Dubbele CollectionPage, ItemList en BreadcrumbList op stadshubs en filterpagina's verwijderd (route-head houdt de enige kopie); dubbele BreadcrumbList op heatmap verwijderd.
- Stadshub linkte niet naar de eigen rapporten; nu links naar huurprijs-index, heatmap, markt, goedkoopste-toplijst en cijfers.
- Open: sitemapsamenhang in productie-HTML, Core Web Vitals.

## Fase 7 (3 december 2026)
- Sitemap-steden bevat nu ook /huurprijs-index, /heatmap en /buurt met dezelfde telregels als die pagina's (exacte plaatsnaam, minstens 6 huurwoningen, heatmap een postcode met 3 prijzen met locatie). Aliassen zoals 's-Gravenhage blijven eruit.
- Postcodepagina's nog niet in de sitemap: de pagina telt huur en koop samen, wat niet aansluit op de huurregel.
- Pas zichtbaar na publiceren; de sitemap wordt alleen in de productiebuild gemaakt.

## Fase 8 (3 december 2026)
- Postcodes met minstens 6 actieve huurwoningen (4-cijferig deel) staan nu in sitemap-steden; de pagina telt al op huurwoningen voor noindex. Live data: 718 van 2003 postcodes voldoen.

## Fase 9 (3 december 2026): laadsnelheid
- Live gemeten (oude deploy): verschuiving (CLS) homepage desktop 0,161 en Leiden mobiel 0,124, boven de grens 0,1. Oorzaken: lettertypewissel naar Sora, laat verschijnende advertentiebanner.
- Opgelost: maatvaste reserveletter "Sora Fallback"; advertentievak houdt hoogte vrij tijdens laden. Preview na wijziging: CLS 0,017–0,037.
- Cookiemelding verscheen 800 ms na laden en werd daardoor het grootste element (LCP 3,1 s mobiel live); nu direct na laden.
- Niet gemeten op productie na wijziging; preview draait onverpakte code en is trager dan live.
