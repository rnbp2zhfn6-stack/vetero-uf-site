# VeteRo – webbplatsens interaktioner

**Uppdaterad:** 30 november 2026  
**Aktiv version:** `main`.

## Startsidan
- Huvudbild, kort produkttext och köpförfrågan visas direkt.
- En 3D-visare låter besökaren vrida kudden och se innerkudden.
- Modellen är en förenklad digital återgivning, inte en fysisk skanning.
- Besökaren kan dra i knytbanden och använda insynsläget.
- Visaren startar först när den närmar sig skärmen.

## Produktsidan
- Den riktiga produktbilden kan öppnas i större storlek.
- Ett foto från julmarknaden i Ulricehamn visas som en kompletterande bild.
- Produktsidan använder ingen 3D-visare.
- Köpförfrågan öppnar ett mejlutkast i besökarens e-postprogram. Webbplatsen skickar inget automatiskt.
- Mobilens snabba beställningslänk leder till köpförfrågan.

## Gemensamt
- Mobilmenyn kan öppnas och stängas med knappen, Escape eller genom att trycka utanför menyn.
- Läsprogress och diskret headerförminskning används när effekterna är aktiverade.
- Reducerad rörelse respekteras.

## Medvetet inte implementerat
- Ingen skannad 1:1-modell. Geometrin är en digital rekonstruktion.
- Ingen full tygfysik eller verifierad simulering av vetekornens fysik.
- Ingen AR.
- Ingen pinned scrollscen, sensorstyrning eller scrolllås.

## Kvalitetskontroll
Lighthouse CI är konfigurerat för startsidan och produktsidan i mobil- och desktopläge. Rapporterna sparas som GitHub Actions-artifacts. Någon poäng eller prestandanivå anges inte förrän en riktig körning har granskats.

## Tillgänglighet
- Grundinformation och bilder är synliga även utan JavaScript.
- Produktbildens större visning har knappstyrning och tangentbordsstängning.
- Reducerad rörelse respekteras.
