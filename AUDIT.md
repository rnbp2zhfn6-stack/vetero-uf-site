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
| Underhåll | Webbplatsen är fortsatt statisk. Den tidigare Three.js-visaren är borttagen från kodbasen. |

## Upptäckt i GitHub

- `main` är den aktiva publiceringsgrenen.
- `feature/del2-safe-enhancements` är en äldre, avvikande experimentgren. Den ligger både före och efter `main` i historiken och ska inte slås ihop rakt av.
- `js/vetero-layer-explorer.js` var inte längre inläst av någon aktiv sida och har tagits bort från `main`.
- Startsidan behöver inte migreras till React eller Next.js. Ingen Three.js-visare används längre.

## Produktvisning och jämförelse

- Den roterbara kudden och den tidigare Three.js-visaren är borttagna.
- Jämförelsen mellan utan fack och VeteRo med fack finns kvar som två illustrationer sida vid sida.
- Reglaget lutar båda principbilderna samtidigt och kan styras med tangentbord.
- Jämförelsen beskriver konstruktionen och gör inga mätpåståenden.
- Produktsidan använder riktiga produktfoton och laddar ingen 3D-modell.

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
- [x] 3D-visaren borttagen; FPS- och WebGL-test behövs inte längre.


- [ ] Riktiga tester på 360, 390, 768 och 1280 px.
- [ ] Skärmläsar- och tangentbordstest på riktiga enheter.
- [ ] Bekräfta alla uppgifter i `TODO-FYLL-I.md`.


## Uppdatering – 30 november 2026 (granskningsgren)

Arbetet är förberett i `review/public-site-review-2026-11-30` och har inte slagits samman till `main`.

- Gemensam huvudmeny med absolutlänkar till jämförelsen på alla fyra huvudsidor.
- Google Fonts har tagits bort från sidornas laddning. Rubrikstilen använder nu systemets Georgia/serif-fallback.
- Den lilla varumärkesikonen använder lokal `favicon.svg`.
- Ofärdiga interna kommentarer och råd-till-oss-text har tagits bort från kundsidornas villkor och integritet.
- Produktens tvättfråga är ersatt med en bekräftad fråga om att örngott och innerkudde är separata. Ofärdigt värde för värmehållning visas inte längre.
- Kvarvarande produkt-, team- och marknadsfotografier laddas fortfarande från Wix. De har inte flyttats eftersom originalfilerna inte har varit tillgängliga som nedladdningsbara källfiler i den här arbetsmiljön.
- Social delningsbild 1200 × 630 är ännu inte skapad. Den gamla stående bilden är kvar tills ett godkänt bildunderlag finns.
- Intern innehållskalender och orderbekräftelsemall är utkast och är inte publicerade eller schemalagda.
- Lighthouse-konfigurationen är ändrad för lokal granskning av alla fyra huvudsidorna. Playwright/axe- och länkkontroller läggs till i workflow.

### Åtkomst och nätverksbegränsningar

Webbplatsen är en publik statisk GitHub Pages-sida utan inloggningskrav. Det går inte att garantera att alla wifi-nätverk tillåter åtkomst: nätägare kan blockera en domän, värd eller webbplatskategori. DNS, Cloudflare eller en reservvärd kan inte ändras utan gruppens uttryckliga beslut. Att flytta bilder lokalt minskar beroendet av Wix, men garanterar inte åtkomst om själva domänen eller värden blockeras.

### Teststatus

- [x] Gemensam meny och lokalt favicon i granskningsgrenen.
- [x] Google Fonts-requests borttagna.
- [x] Kundsynliga interna TODO-kommentarer borttagna från villkor och integritet.
- [x] Ouppmätt värmehållning och ofastställda tvättråd borttagna ur produktsidans FAQ.
- [ ] GitHub Actions: första körning och rapportgranskning.
- [ ] Manuell kontroll på riktiga wifi-nät, mobil och webbläsare.
- [ ] Flytta Wix-bilder och skapa liggande delningsbild.


## Uppdatering – 30 november 2026, lokala bilder och delningsbild

- Alla bildfiler som används av startsidan och produktsidan finns nu i `assets/` på samma domän: produktfoto, julmarknadsfoto, teamfoto och varumärkeslogotyp.
- Fotografierna är optimerade som WebP. Logotypen är PNG.
- Open Graph och Twitter använder nu `assets/vetero-social-1200x630.png`, exakt 1200 × 630 px.
- `Product.image`, `Organization.logo` och bildposterna i sitemap pekar på lokala bilder.
- Integritetstexten uppdaterades så att den inte längre påstår att Wix CDN eller Google Fonts laddas automatiskt.
- Google Fonts är borttaget; sidornas typsnitt är systemtypsnitt.
- Lighthouse, Playwright, axe, Schema.org-validatorn och länkkontrollen har passerat på granskningsgrenen i körning `46476515607`.
- Sociala länkar till Instagram och TikTok finns kvar som vanliga länkar. Lychee undantar Instagram eftersom tjänsten gav 429 på automatiska kontrollförfrågningar; det är inte en indikation på att användarlänken är trasig.
- Julsektionen visar inte tomma platshållare för sista beställningsdag eller hämtning. De besluten ligger i TODO och besökaren hänvisas till mejl för aktuell information.
- Inget av detta har ännu slagits samman till `main` eller publicerats.
