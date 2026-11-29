# Granskning av VeteRo UF:s webbplats

**Datum:** 29 november 2026  
**Omfattning:** Startsida, produktsida, informationssidor, HTML, CSS, JavaScript, GitHub-branches, SEO och publicering.

## Bedömning

Den statiska lösningen med HTML, CSS och lätt JavaScript är fortfarande rätt teknisk grund. En full frontend-ram eller ett tungt animationsbibliotek skulle lägga till drift och underhåll utan att lösa de viktigaste problemen.

| Område | Lägesbild |
|---|---|
| Första intryck | Tydlig produkt, pris och lokal tillverkning. Nya originalbilder behövs för ett större visuellt lyft. |
| Produktinformation | Storlek, knytband, separata delar och användning framgår. Tvättråd, vikt och exakta uppvärmningsinstruktioner är ännu inte bekräftade. |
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

## Interaktiv produktupplevelse

- Lagt till en proceduralt modellerad 3D-kudde med proportionerna 15 × 60 cm, två kanaler på bredden och ungefär åtta fack längs längden.
- Lagt till rotation, zoom, panorering, tangentbordskontroller, dragbara knytband och ett insynsläge.
- Automatisk rotation pausas vid användarinteraktion och stängs av vid reducerad rörelse.
- Modellen är en programskapad rekonstruktion, inte en fysisk skanning. Full tygsimulering och AR är inte implementerade.
- Three.js 0.187.0 laddas först när visaren närmar sig viewporten. Produktfotot finns kvar som poster och reservläge.

## Tekniska förbättringar i denna genomgång

- Enhetliga produktbenämningar i synlig text, bildalternativ, social metadata och sitemap.
- Rättat grammatikfel i beskrivningen av innerkudden.
- Lagt till Lighthouse CI för mobil och desktop.
- Rapporter sparas som GitHub Actions-artifacts i stället för att publiceras på en publik rapporttjänst.
- Ingen hård Lighthouse-poänggräns aktiveras innan första baslinjen finns.

## Kvar före en tävlingsklar slutversion

- Fotografera hela produkten i en genomtänkt miljö.
- Ta verkliga närbilder på örngott, knytband, sömmar och innerkudde.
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
- [ ] Kontrollera att drag i knytbanden och insynsläget känns naturliga på touchskärm.
- [ ] Testa WebGL-fallback och CDN-blockering i en riktig webbläsare.
- [ ] Riktiga tester på 360, 390, 768 och 1280 px.
- [ ] Skärmläsar- och tangentbordstest på riktiga enheter.
- [ ] Bekräfta alla uppgifter i `TODO-FYLL-I.md`.
