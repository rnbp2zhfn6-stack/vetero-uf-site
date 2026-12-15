## 15 december 2026 – scrollstyrd materialberättelse och rörelseförfining

- Ersatt den tidigare enkla materialraden på startsidan med en redaktionell berättelse i tre kapitel: örngott, separat innerkudde och knytband.
- Kopplat varje kapitel till ett befintligt originalfoto. Den aktiva bilden, kapitelräknaren, förloppslinjen och ankarnavigeringen följer läsarens position via IntersectionObserver.
- Lagt till en sticky bildpanel på större skärmar och tagit bort sticky-beteendet på mobil för att behålla läsbarheten.
- Lagt till diskreta clip-path-bildövergångar och inbyggda View Transitions för interna sidbyten där webbläsaren stöder det.
- Förstärkt regressionstesterna för de tre kapitlen, de lokala bildresurserna och mobilens snabba köpfält.
- Ingen scroll-låsning, kontinuerlig parallax, genererad produktbild eller extern animationsdependency har lagts till.

## 14 december 2026 – interaktiv produktutforskare och enhetligt varumärkeslager

- Lagt det slutliga varumärkeslagret sist i de gemensamma stilfilerna så att äldre regler inte längre skriver över Playfair Display, Lora, Arial och VeteRos färger.
- Byggt en interaktiv produktutforskare med sex detaljer kopplade till befintliga originalfotografier: örngott, innerkudde, fack, knytband, mått och skötsel.
- Lagt in responsiva bildmarkeringar och förstoring via den befintliga lightboxen. Ingen ny bildgenerering eller produktförvrängning används.
- Gjort konstruktionsskissen interaktiv med tre lager: örngott, innerkudde och 2 × 6 fack. Den statiska grundskissen visas även utan JavaScript.
- Utökat rörelsesamordningen och regressionstesterna utan att installera en ny animationsdependency.

## 7 december 2026 – Produktflöde och mobil bildvisning

- Flyttat kundomdömen närmare köpförfrågan och återgett de kundkommentarer som VeteRo fått.
- Flyttat marknadsbilden efter produktfakta och vanliga frågor så att produktinformationen får ett tydligare flöde.
- Låtit startsidans mobilbild behålla sitt ursprungliga stående bildförhållande i stället för att beskära produkten.
- Uppdaterat sidans visuella version och lagt till regressionstester för kundernas ord och sidordningen.

## 7 december 2026 – bekräftade produktfakta\n- Uppdaterat innerkuddens indelning till exakt 2 × 6 fack i webbtext, produktdata och jämförelseillustrationer.\n- Lagt in tvättrådet: ta ut innerkudden och tvätta örngottet i 40 °C enligt bruksanvisningen. Innerkudden ska inte tvättas eller blötas.\n- Ändrat FAQ-frågan till ”Hur värmer jag vetekudden?” och hänvisar till bruksanvisningen utan att hitta på tider.\n- Ändrat produktens synliga namn från VeteRo till ”Vetekudde med knytband”; VeteRo står kvar som varumärke.\n\n## 7 december 2026 – tydligare köpresa och kundbetyg
- Förtydligat startsidans huvudbudskap: knytband, sydda fack och varm/kall användning framgår utan upprepning.
- Ändrat startsidans primära knapp så att den leder till produktens köpsektion, inte direkt till formuläret.
- Gjort jämförelsen tydligare med konkreta texter om vad som händer med vetet, samtidigt som den uttryckligen är en förenklad principillustration.
- Lagt till individuella kundbetyg från Marika (5/5), Frida (5/5) och Inga-Lil (4,5/5). Inget genomsnitt eller påhittad verifieringsstämpel visas.
- Uppdaterat automatiska kontroller för kundomdömen, mobilvyn och den faktiska jämförelsefunktionen.

## 30 november 2026 – jämför & testa VeteRo
- Lagt till interaktiv jämförelse av vetekornens rörelse i en kudde utan fack och i VeteRos indelade innerkudde.
- Lagt till val för temperaturvisning och placering, materiallager, vardagsscenarier och en jämförelsetabell.
- Lagt till mejlförfrågan med antal, automatisk prissummering och kopieringsfunktion. Ingen beställning skickas automatiskt.
- Förbättrat kontrasten i sektionens stegmarkeringar och rättat bildflödets filurval så att det fungerar när vissa bildformat saknas.

## 27 november 2026 – vetekorn synliga vid lutning
- Gjort kornskapandet säkrare så att de tidigare synliga kornen finns kvar tills ersättningen är färdig.
- Satt startposition för varje korn direkt i SVG-elementet.
- Justerat rörelsen så att korn i VeteRo-illustrationen förflyttas inom respektive fack.
- Bytt versionsadress på JavaScript-filen för att undvika att webbläsaren återanvänder den tidigare felaktiga filen.

## 27 november 2026 – korrigerad kornanimation
- Rättat ett JavaScript-fel som avbröt skapandet av vetekornen i lutningsjämförelsen.
- Kornillustrationen kan nu initiera alla partiklar och uppdatera deras positioner när reglaget används.

## 27 november 2026 – korrigerad illustration av innerkudden
- Korndemon visar nu sydda avdelningar i både vertikal och horisontell riktning.
- Kornens placering följer ett rutnät av separata fack i VeteRo-illustrationen.
- Ändringen gäller den schematiska illustrationen; den gör inga nya påståenden om produktens exakta fackmått.

# Ändringslogg

## 27 november 2026 – del 2, försiktig interaktion

- Skapat en separat arbetsgren: `feature/del2-safe-enhancements`. Produktionsgrenen `main` är oförändrad.
- Lagt till `js/vetero-effects-config.js` med separata reglage för de nya effekterna.
- Lagt till en lätt 2.5D-rörelse på startsidans befintliga produktfoto, med tryckknapp, återställning och pekarrörelse.
- Lagt till en separat, förenklad SVG-illustration för att knyta och lossa banden. Den förväxlas inte med ett frilagt produktfoto.
- Lagt till femstegsberättelse i vanligt dokumentflöde, med länkar till stegen och scrollmarkering.
- Lagt till en schematisk kornillustration med tangentbordsstyrt reglage och tydlig märkning att den inte är en mätning.
- Lagt till mobilens snabba mejlknapp, läsprogress, krympande desktop-header och sticky produktgalleri på större skärmar.
- Lagt till försiktiga FAQ-övergångar där webbläsaren stöder dem.
- Förbättrat fallback utan JavaScript och lagt till `EFFECTS.md`.
- Inga externa paket eller tredjepartsbibliotek installerades. Three.js, GSAP, ScrollTrigger, Lenis och Matter.js används inte.
- Ingen Lighthouse-mätning, fysisk enhetstestning eller FPS-verifiering har utförts. Gränsen 90 poäng är därför inte verifierad.

## 27 november 2026

## 27 november 2026

### Copy och produktinformation
- Skrivit om startsidans huvudbudskap så det beskriver vad VeteRo är och hur knytbanden används.
- Kortat startsidans material- och FAQ-text för att minska upprepningar.
- Utökat produktens FAQ med frågor om storlek, knytband, uppvärmning, kall användning, frys, skötsel, barn, allergi, present, frakt och betalning.
- Behållit 249 kr, 15 × 60 cm, materialursprung och lokal sömnad.
- Lagt in säkerhetstext som hänvisar till den medföljande bruksanvisningen och inte hittar på värmetider.

### Köpflöde
- Behållit beställning via e-post.
- Lagt till kopieringsknapp för e-postadress med statusmeddelande.
- Förklarat de tre stegen från förfrågan till bekräftat köp.
- Tagit bort pilar som antydde att interna länkar och mejlknappar öppnar externa sidor.
- Lagt till js/site-config.js för pris, storlek och e-post.

### Tillgänglighet och teknik
- Lagt till hoppa-till-innehåll-länk.
- Lagt till aria-controls på mobilmenyn.
- Förbättrat alt-texter på produktminiatyrer och logotyp.
- Förbättrat tangentbordshantering och fokusåtergång i produktens lightbox.
- Tagit bort GSAP-skript från produktsidan eftersom de inte används där.
- Lagt till unika sidtitlar och beskrivningar, canonical, Open Graph/Twitter och strukturerad data.

### Förtroende och juridik
- Skapat villkor.html och integritet.html.
- Skapat TODO-FYLL-I.md med uppgifter som saknas.
- Lagt till sitemap, robots, 404 och favicon.
- Flyttat QR-koden från startsidans kontaktsektion till en separat utskriftssida.
- Behållit QR-filen för tryckmaterial.

### Ej genomfört
- Ingen riktig bakgrundsfriläggning av produktbilderna.
- Ingen bildkonvertering till AVIF/WebP.
- Ingen extern analyskod.
- Ingen fullständig Lighthouse-, enhets- eller skärmläsartestning.


## 27 november 2026 – teknisk genomgång och kvalitetskontroll

- Rättat språkfel i material- och produkttexter.
- Städat produktnamn i bildalternativ, social metadata och bildsitemap.
- Rensat bort ett oanvänt JavaScript-skript för en äldre produktutforskare från huvudgrenen.
- Lagt till Lighthouse CI för mobil och desktop med rapporter som sparas i GitHub Actions.
- Inga tunga frontend- eller animationsramverk installerades; den statiska webbplatsen behålls.
- Första Lighthouse-mätningen är ännu inte körd och inga poäng påstås.


## 28 november 2026 – nya produktbilder

- Lagt in VeteRos nya originalfotografi i Wix Media Manager.
- Bytt ut den tidigare huvudbilden på startsidan, produktsidan, delningsmetadata, bildgalleriet och bildsitemap.
- Justerat bildutsnittet för den nya stående bilden.
- Flyttat de två klickbara markörerna till delar som faktiskt syns på fotot.
- Länkat vidare till originalbilderna av innerkudden och vetefyllningen.


## 28 november 2026 – studioillustrationer för produktgalleriet

- Skapat och laddat upp tre digitala 3D-produktvisualiseringar till VeteRos Wix-bildbibliotek.
- Lagt in en studiovy av örngotten och en fristående visualisering av innerkudden i startsidans produktberättelse.
- Utökat produktgalleriet med kombinerad render, fristående innerkudde och de ursprungliga produktfotona.
- Märkt digitala visualiseringar tydligt och behållit originalfotona för att visa den faktiska prototypen.
- Uppdaterat produktens strukturerade bilddata, delningsbilder, bildsitemap och cacheversioner.


## 28 november 2026 – köpflöde och konvertering

- Lagt till en faktabaserad informationsrad om storlek, varm/kall användning, knytband och lokal sömnad.
- Byggt ett tillgängligt formulär som förbereder en köpförfrågan i besökarens e-postprogram.
- Förtydligat att besökaren själv skickar mejlet; inget skickas automatiskt från webbplatsen.
- Uppdaterat integritetssidan om hur formuläret fungerar.
- Lagt till tydlig märkning av 3D-visualiseringar respektive originalfoton i produktgalleriet.
- Förbättrat fokusmarkeringar, formulärfält och mobilanpassning.


## 29 november 2026 – förenklad produktfotografering

- Ersatt de tre konkurrerande produktbilderna på startsidan med ett riktigt miljöfoto.
- Behållit de tre produktförklaringarna som text i en gemensam redaktionell layout.
- Förenklat produktsidans galleri till samma riktiga produktfoto.
- Tagit bort rendergalleriet och perspektivreglagen från produktsidan.
- Uppdaterat produktens sociala förhandsvisning, strukturerade bilddata och bildsitemap till den riktiga produktbilden.


## 29 november 2026 – teamfoto och bildmässig förenkling

- Lagt in VeteRo UFs riktiga gruppfoto i sektionen Människorna bakom VeteRo.
- Gjort teamsektionen till en tydlig bild- och medlemslayout med namn och roller.
- Behållit en riktig produktbild med varm hemmiljö i produktberättelsen och på produktsidan.
- Behållit de tre produktdelarna som text i stället för separata konkurrerande renderbilder.
- Lagt till gruppfotot i bildsajtkartan för startsidan.


## 29 november 2026 – interaktiv produktmodell

- Lagt till en proceduralt modellerad VeteRo-kudde i Three.js.
- Modellen har proportionerna 15 × 60 cm, två kanaler på bredden och ungefär åtta fack längs längden.
- Lagt till rotation, zoom, panorering, tangentbordsstyrning och långsam automatisk rotation.
- Lagt till ett insynsläge där örngottet lyfts undan och innerkudden visas.
- Lagt till dragbara knytband med återgång.
- Lagt till lazy loading, poster/reservbild, WebGL-fallback och reducerad rörelse.
- Behållit den statiska webbplatsen; ingen React/Next-migrering eller byggkedja införs.
- Modellen är en digital rekonstruktion, inte en skanning. Full tygfysik och AR ingår inte i denna version.


## 29 november 2026 – finjusterad 3D-konstruktion

- Gjort örngottets yta slät i den digitala modellen; de sydda facken visas på innerkudden.
- Lagt till en diskret kantstickning på örngottet i stället för innerkuddens rutmönster.
- Ändrat start- och återställningszoom så att hela kudden och knytbanden ryms bättre i produktvisningen.
- Lagt till reservläge om WebGL-kontexten försvinner och stöd för webbläsare som saknar observer-API:er.
- Förbättrat städning av Three.js-material, texturer och geometrier så att delade resurser bara frigörs en gång.


## 29 november 2026 – navigering och bildstabilitet

- Lagt till en direktlänk till den interaktiva kudden i huvudmenyn.
- Länkat startsidans huvudknapp till köpförfrågeformuläret på produktsidan.
- Bytt den upprepade informationsraden under heron mot fyra tydligare produkt- och ursprungsfakta.
- Satt fasta bildmått på produktens lightbox-bild och QR-bilden för att minska layoutskift.
- Samordnat cacheversionen för det gemensamma designlagret på alla sidor.


- Förstorad träffytan för knytpartiet i 3D-modellen och justerat instruktionerna så att de beskriver den faktiska interaktionen.


## 30 november 2026 – lokal media, jämförelse och QA

- Flyttat huvudbild, julmarknadsbild, teamfoto och logotyp från Wix till lokala filer i `assets/`.
- Optimerat fotografierna till WebP och behållit logotypen som optimerad PNG.
- Skapat och kopplat en liggande social delningsbild på 1200 × 630 px.
- Bytt produktbildsreferenser i HTML, Product/Offer-data, Organization.logo, Open Graph/Twitter och sitemap till lokala tillgångar.
- Tagit bort Google Fonts-anrop och uppdaterat integritetssidan.
- Tagit bort gamla kundsynliga arbetsanteckningar, ofärdiga produkt-FAQ-svar och tomma julklappsplatshållare.
- Skapat intern innehållskalender och orderbekräftelsemall. De är inte publicerade eller skickade.
- Lagt till automatisk kontroll av lokala bilder, bildmått, alt-text, delningsbildens format, Schema.org, axe, Playwright, Lighthouse och domänrubriker.
- Lagt till tyst komprimering av framtida bildändringar i pull requests. Inga kommentarer eller marknadsföringsmeddelanden skickas.
- Dokumenterat att HTTP på huvuddomänen ännu inte omdirigeras till HTTPS i den observerade CI-körningen. Enforce HTTPS kräver kontroll i GitHub Pages-inställningarna och har inte ändrats här.


## 30 november 2026 – bortstädning av gammal interaktionskod

- Tagit bort oanvända CSS-regler för den tidigare roterbara kudden, 2.5D-ytan, banddemot och hotspot-modulen.
- Döp om återställningsknappen under jämförelsen till `grain-reset-button` för att skilja den från den borttagna kuddeinteraktionen.
- Utökat asset-testet så att återkomst av de gamla selektorerna och attributen stoppar CI.
- Tagit bort den oanvända JavaScript-filen `js/vetero-pillow-hotspots.js` i tidigare commit.


## 30 november 2026 – interaktiv jämförelse och scenarioväljare

- Byggt ut startsidans jämförelse till en responsiv "Jämför & testa VeteRo"-sektion.
- Lagt till SVG-principbilder med 256 individuella korn i vardera kudden, lutning −40° till +40°, skakning och återställning.
- Lagt till symbolisk varm/kall-färgvisning och placeringsval för plant läge, nacke/axlar och rörelse.
- Lagt till en schematisk lagerbild med valbara örngott, innerkudde och vetefyllning.
- Lagt till fyra scenarier som förifyller meddelandet i köpförfrågan.
- Lagt till jämförelsetabell för desktop och väljbar tvåkolumnsjämförelse på mobil. Andra produktkategorier anges som varierande där det saknas en namngiven modell.
- Lagt till köpförfrågegenerator för 1, 2 eller 3+ kuddar, prisindikation, färdig mailto-länk och kopiering av mejladress/ämne/meddelande.
- Utökat CI med webbläsartester för reglage, scenarier, materiallager, prisräkning, mejllänk och kopiering.
- Alla kundmejl startas av besökaren själv. Ingen automatisk beställning, sändning eller extern formulärtjänst används.


## 7 december 2026 – Gmail först i köpförfrågan

- Tagit bort FormSubmit helt från köpförfrågan och integritetssidan.
- Formuläret skapar nu ett färdigt mejl och öppnar Gmail med mottagare, ämne och uppgifter ifyllda.
- Kunden måste själv trycka på Skicka; webbplatsen skickar inga mejl automatiskt.
- Lagt till reservväg via kundens vanliga e-postprogram samt en komplett kopierbar mejlmall.
- Uppdaterat integritetstexten så att det framgår att uppgifter förs till Google när Gmail-utkastet öppnas.
- Lagt till webbläsartester för Gmail-länken, alternativ e-postapp, kopierbar mall och frånvaro av externt formulärbackend.


## 7 december 2026 – produktförståelse och köpflöde

- Lagt till en enkel måttskiss som visar VeteRos faktiska proportioner, 15 cm bred och 60 cm lång.
- Lagt till en kort trestegsförklaring av köpförfrågan: skicka mejlet, få besked om tillgänglighet/frakt/totalpris och ta sedan ställning.
- Håller produktens mått och köpprocess synliga utan nya externa bibliotek, video eller tunga effekter.
- Utökat testerna för måttskissens tillgängliga SVG, stegen och formulärets mobilvy.


## 7 december 2026 – mobil laddningsprioritet

- Förladdar den verkliga huvudbilden på startsidan så att webbläsaren hittar den tidigare i sidladdningen.
- Behåller hög bildprioritet på huvudbilden på både start- och produktsidan.
- Flyttar effekternas inställningsfil från renderingsblockerande laddning till en uppskjuten skriptladdning.
- Behåller den omedelbara växlingen från no-js till js så att den avsedda layouten inte väntar på konfigurationsfilen.
- Lägger till kontroller för förladdning, skriptordning och att effekterna faktiskt initieras före interaktion.


## 14 december 2026 – gemensamt varumärkessystem

- Samordnade Playfair Display, Lora och Arial med VeteRos färgpalett i webbplatsens gemensamma CSS.
- Förtydligade integritetsinformationen om CDN-levererade typsnitt.
- Utökade asset-kontrollen för designlagret.
