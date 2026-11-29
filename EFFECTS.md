# VeteRo – webbplatsens interaktioner

**Uppdaterad:** 30 november 2026  
**Aktiv version:** `main`.

## Startsidan
- Första skärmen visar nu ett riktigt produktfoto bredvid huvudbudskapet, priset och produktens storlek.
- Fyra klickbara markörer visar information om örngottet, knytbanden, innerkudden och vetefyllningen.
- Informationskortet byter text och visar den relevanta originalbilden.
- En separat proceduralt modellerad 3D-visare kan roteras och zoomas; den kan visa insidan och dragbara knytband.
- 3D-modellen är en digital återgivning, inte en fysisk skanning av produkten.
- Kornreglaget visar en förenklad SVG-illustration av hur fyllning kan röra sig i en kudde med respektive utan fack. Den är inte en exakt simulering eller mätning.

## Produktsidan
- Huvudbilden visar den fysiska produkten och kan öppnas i en större ljuslåda.
- Ett andra, äkta foto från julmarknaden i Ulricehamn visas som en kompletterande miljöbild.
- Produktsidan använder inte längre 3D-visaren och laddar ingen Three.js-modell.
- Ett snabbt beställningsfält kan visas på mobil när huvudknappen har passerats. Det döljs när ordinarie köpknapp eller sidfot är synlig.
- Köpförfrågan skapar ett mejlutkast i besökarens e-postprogram; webbplatsen skickar inget automatiskt.

## Gemensamt
- Mobilmenyn kan öppnas och stängas med knappen, Escape eller genom att trycka utanför menyn.
- Läsprogress och diskret headerförminskning används när effekterna är aktiverade.
- Kopiera e-postadress ger statusmeddelande.
- Respekt för `prefers-reduced-motion`; animationer och övergångar reduceras.

## Medvetet inte implementerat
- Ingen skannad 1:1-modell. Geometrin är en digital rekonstruktion utifrån produktens mått och kända konstruktion. Örngottet visas slätt och innerkuddens fack visas när insidan öppnas i startsidans 3D-visare.
- Ingen full tygfysik eller verifierad simulering av vetekornens fysik. Kornen i jämförelsen förklarar konstruktionen utan att påstå exakta mätvärden.
- Ingen AR ännu. Det kräver en kvalitetssäkrad modellfil i GLB/GLTF och separat test av AR-stöd.
- Ingen pinned scrollscen, sensorstyrning eller scrolllås.

## Kvalitetskontroll
Lighthouse CI är konfigurerat för startsidan och produktsidan i mobil- och desktopläge. Rapporterna sparas som GitHub Actions-artifacts och är tillgängliga i 14 dagar. Kontrollen samlar mätvärden; den sätter ännu inga hårda poänggränser innan en första baslinje har mätts.

## Tillgänglighet
- Markörerna är vanliga knappar och fungerar med tangentbord.
- Produktbildens större visning har knappstyrning och tangentbordsstängning.
- Utan JavaScript är sidans grundinformation och bilder fortfarande synliga.
- Sidans scroll låses inte.
- Reducerad rörelse respekteras.
