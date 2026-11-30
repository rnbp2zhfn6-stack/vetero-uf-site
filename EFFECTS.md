# VeteRo – webbplatsens interaktioner

**Uppdaterad:** 30 november 2026  
**Granskad version:** `review/public-site-review-2026-11-30`  
**Publicering:** ändringarna ligger i en separat granskningsgren och är ännu inte mergade till `main`.

## Startsidan
- Huvudbild, kort produkttext, pris och köpförfrågan visas direkt.
- Jämförelsen visar principen bakom en kudde utan fack och VeteRos sydda fack.
- Reglaget lutar båda illustrationerna samtidigt och fungerar med tangentbord.
- Illustrationerna är principbilder, inte en fysisk simulering.
- Ingen 3D-visare, klickbar hotspot-modul eller roterbar kudde laddas.
- Produkt- och teamfotografierna hämtas från lokala WebP-filer i `assets/`.

## Produktsidan
- Den lokala produktbilden kan öppnas i större storlek.
- Ett lokalt foto från julmarknaden i Ulricehamn visas som en kompletterande bild.
- Köpförfrågan öppnar ett mejlutkast i besökarens e-postprogram. Webbplatsen skickar inget automatiskt.
- Mobilens snabba beställningslänk leder till köpförfrågan.
- Julsektionen hänvisar till mejl för aktuell tillgänglighet och leverans. Datum och upphämtningsvillkor visas inte innan gruppen har bestämt dem.

## Gemensamt
- Mobilmenyn kan öppnas och stängas med knappen och Escape.
- Läsprogress och diskret headerförminskning används när effekterna är aktiverade.
- Reducerad rörelse respekteras.
- Huvudsidorna laddar inte bilder eller typsnitt från Wix eller Google.

## Medvetet inte implementerat
- Ingen 3D-modell, AR eller fysiksimulering.
- Ingen automatisk beställnings- eller betalningshantering.
- Ingen extern spårning eller analys utan godkännande.
- Ingen automatisk publicering, annonsering, e-postutskick eller direktmeddelanden.

## Kvalitetskontroll
GitHub Actions kör länk-, Schema.org-, asset-, Playwright/axe- och Lighthouse-kontroller. Den kontrollerar även domänens HTTP/HTTPS-omdirigering och response headers. Rapporter sparas som GitHub Actions-artifacts.

## Tillgänglighet
- Grundinformation och bilder är synliga även utan JavaScript.
- Jämförelsens reglage har etikett, hjälpinformation och tangentbordsstöd.
- Produktbildens större visning har knappstyrning och tangentbordsstängning.
- Reducerad rörelse respekteras.
- Automatiska axe- och tangentbordstester körs i CI. Manuell skärmläsartestning på riktiga enheter återstår.


## Interaktiv jämförelse (30 november 2026)

Startsidan innehåller nu en sammanhängande "Jämför & testa VeteRo"-sektion:
- Förenklad SVG-principanimation med 256 korn per kudde, lutning −40° till +40°, skakning och återställning.
- Symbolisk varm/kall-färgvisning som inte påstår sig mäta temperatur.
- Väljare för plant läge, nacke/axlar och rörelse/sittande.
- Tre klickbara konstruktionslager och fyra scenarier.
- Responsiv jämförelsetabell med en alternativkategori i taget på mobil.
- Köpförfrågegenerator med antal, prisindikation, scenarioanteckning, mailto och kopiera.
- Alla köpförfrågningar kräver att besökaren själv skickar mejlet.
