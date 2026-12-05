# Internationale vindbaarheid, 5 december 2026

## Opgeleverd
- Zes eigen Engelstalige stadshubs: Amsterdam, Rotterdam, The Hague, Eindhoven, Utrecht en Groningen.
- Vier Engelse gidsen: inkomenseisen, inrichting, woningfraude en huren vóór BSN-registratie.
- Duitse gids op /wohnen-niederlande met aanbodlinks voor Groningen, Enschede, Nijmegen, Maastricht en Venlo.
- /expat-housing is de Engelse centrale pagina, met links naar alle gidsen en stadshubs. Footerlinks openen de eigen Engelse/Duitse redactionele pagina's zonder taalprefix.
- Eigen canonical, passende taal, titel, omschrijving, sociale metadata en Article/CollectionPage op elke nieuwe inhoudspagina. Bestaande /en, /de en /fr woningvertalingen blijven noindex met Nederlandse canonical.
- Internationale sitemap toegevoegd aan de bestaande productie-generator, zonder wijziging van selectie van Nederlandse stads-/rapportpagina's. Stadshubs vereisen zes actieve huuradvertenties; exacte gemeentenaam/aliassen, geen koop of inactief aanbod.
- llms.txt en llms-full.txt bevatten de internationale vindplaatsen en eerlijke uitleg over reageren bij de oorspronkelijke aanbieder.

## Onderbouwing
- Semrush UK: 'apartments for rent amsterdam' 140 zoekopdrachten per maand, gerapporteerde moeilijkheid 34/100. Dit is Brits zoekgedrag, geen bewezen wereldwijd volume of voorspelling van conversie.
- Bronnen voor de teksten zijn zichtbaar op de pagina's: NetherlandsWorldwide voor registratie, Rijksoverheid voor actuele borggrenzen, Government.nl voor huurdersrechten, Erasmus University voor contractcontrole en VU Amsterdam voor fraudevoorzorg.
- Verouderde, ononderbouwde huurprijsbanden, schoolkosten, huurtoeslagen en beloften uit de oude expatgids vervangen door controleerbare huur-/registratie-informatie. Geen automatische vertaling of doorlopende AI-generatie toegevoegd.
- Dubbele of deels vertaalde pagina's betekenen niet automatisch een domeinbrede zoekmachinepenalty. De beperkte indexatie is een kwaliteits- en focuskeuze.
- Toestaan van crawlers of toevoegen van llms.txt garandeert geen AI-vermelding. Internationale indexatie, verkeer en conversie zijn nog niet vastgesteld.

## Controle
- 144 tests in 40 bestanden geslaagd.
- Alle 12 internationale URL's: HTTP 200, één H1, eigen canonical, eigen titel/omschrijving, indexeerbare robots en juiste html-taal in eerste server-HTML.
- Zes stadshubs bevatten elk 12 echte huuradvertenties in server-HTML, met expliciete prijssteekproef en algemene (niet uitsluitend expatgeschikte) selectie.
- EN/DE/FR Amsterdam-overzichten behouden noindex.
- Browser: navigatie centrale pagina → Amsterdam → BSN-gids gecontroleerd, geen paginafouten. Mobiel Eindhoven en Duitse gids passen binnen 390 px.
- Woningfoto's daadwerkelijk geladen en eerste kaart visueel gecontroleerd.
- Affiliatebron met wi=418821 gevolgd: HTTP 200 op de oorspronkelijke Huurzone-woningadvertentie. Klikregistratie blijft niet-blokkerend.
- Internationale sitemapgenerator met huidige actieve database gelezen: 12 unieke canonical URL's. Generator schrijft sitemap-international.xml in dist/client en index verwijst ernaar.

## Publicatie en bestaande beperkingen
Nog niet gepubliceerd. Volledige productie-output en HTML op eigen domein zijn niet gecontroleerd; dit vereist de volgende publicatie. Geen duizenden statische woningpagina's of nieuwe HTML-snapshotgenerator toegevoegd.
De bestaande sitemap-pages.xml wordt nog ongewijzigd gekopieerd; daarin staan verouderde taalalternatieven. De nieuwe internationale sitemap is apart en bevat die alternatieven niet. Bestaande postcode/filter-HTML-beperkingen zijn niet als opgelost aangemerkt.
Controleer na publicatie de 12 URL's en sitemap-international.xml op het eigen domein. Search Console bepaalt of Google ze daadwerkelijk heeft geïndexeerd; dat kan niet uit preview-HTML worden afgeleid.
