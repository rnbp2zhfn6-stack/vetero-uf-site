# VeteRo – webbplatsens interaktioner

**Uppdaterad:** 30 november 2026  
**Aktiv version:** `main`.

## Startsidan
- Huvudbild, kort produkttext, pris och köpförfrågan visas direkt.
- Jämförelsen visar principen bakom en kudde utan fack och VeteRos sydda fack.
- Reglaget lutar båda illustrationerna samtidigt och fungerar med tangentbord.
- Illustrationerna är principbilder, inte en fysisk simulering.
- Ingen 3D-visare eller roterbar kudde laddas.

## Produktsidan
- Den riktiga produktbilden kan öppnas i större storlek.
- Ett foto från julmarknaden i Ulricehamn visas som en kompletterande bild.
- Köpförfrågan öppnar ett mejlutkast i besökarens e-postprogram. Webbplatsen skickar inget automatiskt.
- Mobilens snabba beställningslänk leder till köpförfrågan.

## Gemensamt
- Mobilmenyn kan öppnas och stängas med knappen, Escape eller genom att trycka utanför menyn.
- Läsprogress och diskret headerförminskning används när effekterna är aktiverade.
- Reducerad rörelse respekteras.

## Medvetet inte implementerat
- Ingen 3D-modell, AR eller fysiksimulering.
- Ingen automatisk beställnings- eller betalningshantering.
- Ingen extern spårning eller analys utan godkännande.

## Kvalitetskontroll
Lighthouse CI är konfigurerat för startsidan och produktsidan i mobil- och desktopläge. Rapporterna sparas som GitHub Actions-artifacts. Någon poäng eller prestandanivå anges inte förrän en riktig körning har granskats.

## Tillgänglighet
- Grundinformation och bilder är synliga även utan JavaScript.
- Jämförelsens reglage har etikett, hjälpinformation och tangentbordsstöd.
- Produktbildens större visning har knappstyrning och tangentbordsstängning.
- Reducerad rörelse respekteras.
