# VeteRo – webbplatsens interaktioner

**Uppdaterad:** 14 december 2026  
**Granskad version:** `main`  
**Publicering:** den mjuka animationslösningen ligger på `main` och publiceras via GitHub Pages.

## Startsidan
- Huvudbild, kort produkttext, pris och köpförfrågan visas direkt.
- Jämförelsen visar principen bakom en kudde utan fack och VeteRos sydda fack.
- Reglaget lutar båda illustrationerna samtidigt och fungerar med tangentbord.
- Illustrationerna är principbilder, inte en fysisk simulering.
- En interaktiv produktutforskare använder sex valbara detaljer på VeteRos riktiga produktfoton: örngott, innerkudde, 2 × 6 fack, knytband, mått och skötsel.
- Bildmarkeringar är placerade relativt respektive foto, och den valda bilden kan förstoras i samma tillgängliga lightbox som galleriet.
- Konstruktionsskissen kan markera örngott, innerkudde eller de tolv facken. Alla lager syns även utan JavaScript.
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
- Produktbilderna ligger lokalt. Playfair Display och Lora hämtas från versionslåsta Fontsource-filer via jsDelivr; detta beskrivs på integritetssidan.

## Medvetet inte implementerat
- Ingen 3D-modell, AR eller fysiksimulering.
- Ingen automatisk beställnings- eller betalningshantering.
- Ingen extern spårning eller analys utan godkännande.
- Ingen automatisk publicering, annonsering, e-postutskick eller direktmeddelanden.

## Kvalitetskontroll
GitHub Actions kör länk-, Schema.org-, asset-, Playwright/axe- och Lighthouse-kontroller. Den kontrollerar även domänens HTTP/HTTPS-omdirigering och response headers. Rapporter sparas som GitHub Actions-artifacts.

## Produktutforskare – 14 december 2026

- Sex produktdetaljer är kopplade till tre verkliga VeteRo-bilder. Inga genererade produktbilder eller påhittade konstruktioner används.
- Förstoring använder den befintliga lightboxen, med fokusåtergång och Escape-stängning.
- Lagerknapparna markerar örngott, separat innerkudde och 2 × 6 fack i en förenklad SVG-skiss.
- Inga nya externa paket har lagts till. GSAP, ScrollTrigger, Rive, Lottie, Three.js och WebGL används inte eftersom upplevelsen inte behöver dem.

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


## Mjuk rörelse och mikrointeraktioner – 11 december 2026

Webbplatsen använder nu ett gemensamt animationslager på startsidan, produktsidan, villkoren, integritetssidan och 404-sidan.

- Innehåll visas en gång när det scrollas in i bild. Sektioner och upprepade kort får en kort, förskjuten rytm.
- Startsidan får en försiktig introduktion i heron och lugna entréer för konstruktionen, materialen, samarbetena och teamet.
- Produktsidan får samma behandling för bildgalleri, köpdel, omdömen, produktfakta, skötsel och FAQ.
- Juridiska sidor får diskreta entréer per innehållssektion. Den utskriftsoptimerade QR-sidan hålls statisk.
- Knappar, länkar, produktbilder och innehållskort får små hover- och tryckreaktioner på enheter som faktiskt har pekare och hover.
- Läsprogressen använder en inbyggd CSS-scroll-tidslinje där den stöds, med requestAnimationFrame som reservlösning.
- Rörelsen är engångsbaserad. Inga ständiga loopar, autoplay, parallax eller externa animationsbibliotek har lagts till.
- `prefers-reduced-motion` respekteras. Vid reducerad rörelse visas allt innehåll direkt och scrollentréerna stängs av.
- Om IntersectionObserver saknas visas sidan normalt utan att dölja innehåll.

Automatiska tester kontrollerar att samtliga vanliga sidor laddar animationslagret, att scrollentréer aktiveras i normalt läge och att inget innehåll göms när reducerad rörelse är vald. Resultaten måste verifieras i GitHub Actions efter publicering.

## Redaktionell materialberättelse – 15 december 2026
- Startsidan har en scrollstyrd berättelse i tre delar: örngott av restmaterial, separat innerkudde och knytband.
- På större skärmar ligger en originalbild kvar i en sticky panel medan läsaren går igenom motsvarande kapitel. Bild, kapitelindikator och navigering följer aktivt kapitel via IntersectionObserver.
- Bildväxlingen använder endast de tre befintliga VeteRo-fotografierna. Ingen genererad eller förvrängd produktbild har lagts till.
- Berättelsen har tre direkta ankarlänkar. Textinnehållet finns i dokumentflödet även om JavaScript inte körs.
- På mobil tas sticky-beteendet bort och bild/text visas i vanligt flöde för att undvika att innehåll täcks.
- Bildövergångar använder en begränsad clip-path-mask och reduceras till statiskt läge när användaren föredrar mindre rörelse.
- Samma stylesheet använder webbläsarens inbyggda View Transitions för interna sidbyten där funktionen stöds. Övriga webbläsare använder vanlig navigation.
- Mobilens befintliga köpfält testas separat: det visas först när den primära förfrågningsknappen har passerats och länkar direkt till formuläret.
- Ingen scroll-jacking, konstant parallax, autoplay, WebGL eller ny extern animationsdependency har lagts till. Dessa effekter skulle inte tillföra tillräckligt värde i förhållande till prestanda, tydlighet och tillgänglighet.

## Produktsidan
- Den lokala produktbilden kan öppnas i större storlek.
- Ett lokalt foto från julmarknaden i Ulricehamn visas som en kompletterande bild.
- Köpförfrågan öppnar ett mejlutkast i besökarens e-postprogram. Webbplatsen skickar inget automatiskt.
- Mobilens snabba beställningslänk leder till köpförfrågan och visas först när ordinarie förfrågningsknapp passerats.
- Julsektionen hänvisar till mejl för aktuell tillgänglighet och leverans. Datum och upphämtningsvillkor visas inte innan gruppen har bestämt dem.

## Gemensamt
- Mobilmenyn kan öppnas och stängas med knappen och Escape.
- Läsprogress och diskret headerförminskning används när effekterna är aktiverade.
- Reducerad rörelse respekteras.
- Produktbilderna ligger lokalt. Playfair Display och Lora hämtas från versionslåsta Fontsource-filer via jsDelivr; detta beskrivs på integritetssidan.
- Inbyggda sidövergångar används progressivt för webbläsare som stöder View Transitions.

## Medvetet inte implementerat
- Ingen 3D-modell, AR eller fysiksimulering.
- Ingen automatisk beställnings- eller betalningshantering.
- Ingen extern spårning eller analys utan godkännande.
- Ingen automatisk publicering, annonsering, e-postutskick eller direktmeddelanden.
- Ingen scroll-låsning eller horisontell scrolltvingning: text och navigering ska vara fullt läsbara och scrollbara på alla enheter.

## Kvalitetskontroll
GitHub Actions kör länk-, Schema.org-, asset-, Playwright/axe- och Lighthouse-kontroller. Den kontrollerar även domänens HTTP/HTTPS-omdirigering och response headers. Rapporter sparas som GitHub Actions-artifacts.

## Tillgänglighet
- Grundinformation och bilder är synliga även utan JavaScript.
- Jämförelsens reglage har etikett, hjälpinformation och tangentbordsstöd.
- Produktbildens större visning har knappstyrning och tangentbordsstängning.
- Reducerad rörelse respekteras.
- Automatiska axe- och tangentbordstester körs i CI. Manuell skärmläsartestning på riktiga enheter återstår.
