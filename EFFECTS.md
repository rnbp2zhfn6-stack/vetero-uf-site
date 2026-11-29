# VeteRo – webbplatsens interaktioner

**Uppdaterad:** 29 november 2026  
**Aktiv version:** `main`.

## Startsidan
- Fyra klickbara markörer visar information om örngottet, knytbanden, innerkudden och vetefyllningen.
- Informationskortet byter text och visar den relevanta originalbilden.
- Kornreglaget visar en förenklad SVG-illustration av hur fyllning kan röra sig i en kudde med respektive utan fack. Den är inte en exakt simulering eller mätning.

## Produktsidan
- En proceduralt byggd 3D-modell kan roteras och zoomas med mus, pekskärm och tangentbord.
- Användaren kan lyfta undan örngottet för att se innerkuddens två kanaler och ungefär åtta fack längs längden.
- Knytpartiet kan dras försiktigt och fjädrar tillbaka.
- Automatisk långsam rotation pausar vid interaktion och stängs av vid `prefers-reduced-motion`.
- Den riktiga produktbilden är poster och reservläge. Three.js hämtas först när visaren närmar sig skärmen.
- Ett snabbt beställningsfält kan visas på mobil när huvudknappen har passerats. Det döljs när ordinarie köpknapp eller sidfot är synlig.

## Gemensamt
- Mobilmenyn kan öppnas och stängas med knappen, Escape eller genom att trycka utanför menyn.
- Läsprogress och diskret headerförminskning används när effekterna är aktiverade.
- Kopiera e-postadress ger statusmeddelande.
- Respekt för `prefers-reduced-motion`; animationer och övergångar reduceras.

## Medvetet inte implementerat
- Ingen skannad 1:1-modell. Geometrin är en digital rekonstruktion utifrån produktens mått och kända konstruktion. Örngottet visas slätt och innerkuddens fack visas när insidan öppnas.
- Ingen full tygfysik eller verifierad simulering av vetekornens fysik. Kornen i insynsläget rör sig endast lätt inom sina fack för att förklara konstruktionen.
- Ingen AR ännu. Det kräver en kvalitetssäkrad modellfil i GLB/GLTF och separat test av AR-stöd.
- Ingen pinned scrollscen, sensorstyrning eller scrolllås.

## Kvalitetskontroll
Lighthouse CI kör startsidan och produktsidan i mobil- och desktopläge. Rapporterna sparas som GitHub Actions-artifacts och är tillgängliga i 14 dagar. Kontrollen samlar mätvärden; den sätter ännu inga hårda poänggränser innan en första baslinje har mätts.

## Tillgänglighet
- Markörerna är vanliga knappar och fungerar med tangentbord.
- Utan JavaScript är sidans grundinformation och bilder fortfarande synliga.
- Sidans scroll låses inte.
- Reducerad rörelse respekteras.
