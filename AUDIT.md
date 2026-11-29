# Granskning av VeteRo UF:s webbplats

**Datum:** 30 november 2026  
**Omfattning:** Startsida, produktsida, informationssidor, HTML, CSS, JavaScript, GitHub-branches, SEO och publicering.

## Bedömning

Den statiska lösningen med HTML, CSS och lätt JavaScript är fortfarande rätt teknisk grund. En full frontend-ram eller ett tungt animationsbibliotek skulle lägga till drift och underhåll utan att lösa de viktigaste problemen.

| Område | Lägesbild |
|---|---|
| Första intryck | Startsidan visar nu en riktig produktbild direkt i herosektionen, tillsammans med pris, storlek och lokal tillverkning. |
| Produktinformation | Storlek, knytband, separata delar och användning framgår. Produktsidan visar huvudbild samt ett äkta foto från julmarknaden. Tvättråd, vikt och exakta uppvärmningsinstruktioner är ännu inte bekräftade. |
| Köpflöde | E-postförfrågan behålls. Totalpris, frakt och betalningssätt lämnas innan kunden bekräftar köpet. |
| Förtroende | Lokal tillverkning och materialens ursprung är konkreta styrkor. Företagsadress och fullständiga personuppgiftsrutiner behöver fortfarande verifieras. |
| SEO | Unika titlar, beskrivningar, canonical, sitemap, robots och strukturerad data finns. Produktbenämningar och bildmetadata har nu städats. |
| Tillgänglighet | Hoppa-länk, knappstyrda markörer, tangentbordsstöd och reducerad rörelse finns. Riktiga skärmläsartester återstår. |
| Prestanda | Bilder levereras från extern bildtjänst. Nya egna produktbilder bör optimeras innan de läggs till. Lighthouse-baslinje ska köras. |
| Underhåll | Webbplatsen är fortsatt statisk. En avgränsad Three.js-visare laddas från CDN först när den närmar sig skärmen. |

## Upptäckt i GitHub

- `main` är den aktiva publiceringsgrenen.
- `feature/del2-safe-enhancements` är en äldre, avvikande experimentgren. Den ligger både före och efter `main` i historiken och ska inte slås ihop rakt av.
- `js/vetero-layer-explorer.js` var inte längre inläst av någon aktiv sida och har tagits bort från `main`.
- Startsidan behöver inte migreras till React eller Next.js. Three.js används endast i den avgränsade produktvisaren, och hämtas först när den kommer nära skärmen.

## Interaktiv produktupplevelse på startsidan

- Lagt till en proceduralt modellerad 3D-kudde med proportionerna 15 × 60 cm, två kanaler på bredden och ungefär åtta fack längs längden.
- Lagt till rotation, zoom, panorering, tangentbordskontroller, dragbara knytband och ett insynsläge.
- Automatisk rotation pausas vid användarinteraktion och stängs av vid reducerad rörelse.
- Modellen är en programskapad rekonstruktion, inte en fysisk skanning. Full tygsimulering och AR är inte implementerade.
- Three.js 0.187.0 laddas först när visaren på startsidan närmar sig viewporten. Produktsidan använder riktiga produktfoton och laddar ingen 3D-modell.

## Tekniska förbättringar till och med 30 november

- Enhetliga produktbenämningar i synlig text, bildalternativ, social metadata och sitemap.
- Riktig produktbild tillagd i startsidans första skärm.
- Upprepad produktbild borttagen från berättelseavsnittet på startsidan; de tre produktdelarna presenteras tydligare.
- Produktbilden på produktsidan kan öppnas större, och en andra originalbild från julmarknaden har lagts till.
- Rättat grammatikfel i beskrivningen av innerkudden.
- Lagt till Lighthouse CI för mobil och desktop.
- Rapporter sparas som GitHub Actions-artifacts i stället för att publiceras på en publik rapporttjänst.
- Ingen hård Lighthouse-poänggräns aktiveras innan första baslinjen finns.

## Kvar före en tävlingsklar slutversion

- Ta verkliga närbilder på örngott, knytband, sömmar och innerkudde. Nuvarande marknadsfoto kompletterar huvudbilden men ersätter inte detaljbilder.
- Ta riktiga bilder från sömnaden och av UF-teamet.
- Kontrollera tvättråd, uppvärmningsanvisningar och fullständiga företagsuppgifter.
- Låt UF-rådgivare/lärare granska villkor och integritetstext.
- Kör Lighthouse manuellt och kontrollera rapporterna.
- Testa mobil, tangentbord och skärmläsare i riktiga webbläsare.

## Teststatus

- [x] HTML-, CSS- och JavaScript-filer genomgångna i repositoryt.
- [x] Huvud- och produktsidans länkar och metadata granskade.
- [x] Produktbenämningar uppdaterade i sidtext och sitemap.
- [x] JavaScript-filer för aktuella interaktioner kontrollerade.
- [x] Lighthouse CI-flöde konfigurerat för mobil och desktop.
- [ ] Första Lighthouse-körningen och resultatgranskning.
- [ ] FPS- och WebGL-test på fysiska mobiltelefoner.
- [ ] Kontrollera att drag i knytbanden och insynsläget i startsidans 3D-visare känns naturliga på touchskärm.
- [ ] Testa WebGL-fallback och CDN-blockering i en riktig webbläsare.
- [ ] Riktiga tester på 360, 390, 768 och 1280 px.
- [ ] Skärmläsar- och tangentbordstest på riktiga enheter.
- [ ] Bekräfta alla uppgifter i `TODO-FYLL-I.md`.
