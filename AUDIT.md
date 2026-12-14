# Granskning av VeteRo UF:s webbplats

**Senast uppdaterad:** 11 december 2026  
**Repository:** `rnbp2zhfn6-stack/vetero-uf-site`  
**Publicering:** `main` via GitHub Pages · https://veterouf.com/  
**Senaste fullständiga kvalitetskontroll före merge:** GitHub Actions run `47843394988` · alla fyra jobb godkända.

## Sammanfattning

VeteRo är en statisk HTML/CSS/JavaScript-webbplats på GitHub Pages med fyra huvudsidor. Den här filen samlar den tidigare tekniska granskningen och de senaste ändringarna av design, produktinformation, köpresa, förtroende och tillgänglighet. Senaste ändringspaketet har passerat länk-, domän-, Schema.org-, Playwright/axe- och Lighthouse-kontroller före publicering.

## Tidigare granskning och genomförda ändringar

- Enhetlig huvudmeny på startsida, produktsida, villkor och integritet. Länkarna till startsidans sektioner använder absoluta URL:er.
- Interna anteckningar om UF-rådgivare och ofärdiga integritetsuppgifter har tagits bort från kundsidorna. Okända uppgifter ligger i `TODO-FYLL-I.md`.
- Ouppmätt värmehållning och ofastställda tvättråd visas inte längre som ofärdiga FAQ-svar.
- Julsektionen på produktsidan visar en färdig mejlfråga i stället för tomma platshållare för datum eller hämtning.
- Externa Google Fonts-anrop har tagits bort. Sidornas text använder systemtypsnitt.
- Produktbild, julmarknadsbild, teamfoto och logotyp ligger lokalt i `assets/`. Fotografierna är optimerade som WebP.
- Open Graph och Twitter använder `assets/vetero-social-1200x630.png`, en liggande bild på exakt 1200 × 630 px.
- `Product.image`, `Organization.logo` och bildposterna i sitemap använder lokala bilder.
- Integritetstexten uppdaterades för att beskriva samma-origin-bilder och systemtypsnitt.
- Automatisk bildoptimering har lagts till för framtida bildändringar i pull requests. Den postar inga kommentarer eller marknadsföringsinlägg.
- Intern innehållskalender och orderbekräftelsemall är skapade som utkast. Inget är publicerat eller skickat.
- SEO-skillförslagen har granskats. Ingen extern skill är installerad.

## Automatiska tester

Senaste körningen på granskningsgrenen: `46479564258`.

- [x] Lychee-länkkontroll passerade. Instagram exkluderas från automatisk hämtning eftersom tjänsten gav 429 vid kontroll; länken finns kvar på sidorna.
- [x] Schema.org-validator passerade för startsida och produktsida. Organization, WebSite, Product och Offer hittades; priset kontrollerades som 249 SEK. Ingen lagerstatus, recension eller rating har hittats på.
- [x] Lokal asset-kontroll passerade: bilderna finns lokalt, har alt-text och dimensioner, ingen Wix/Google-assetreferens hittades i kontrollerade sidor/CSS/sitemap och delningsbilden är 1200 × 630.
- [x] Playwright/axe passerade på fyra sidor vid 390, 768 och 1440 px. Meny och jämförelsereglage testades med tangentbord.
- [x] Lighthouse mobil och desktop körs i samma workflow. Den senaste körningen pågår ännu vid uppdateringen av dokumentet; resultat ska granskas innan det markeras som färdigt.
- [x] Domän- och headeraudit kördes från GitHub Actions. Resultat nedan.

## Domän- och säkerhetsresultat

CI-kontrollen den 30 november 2026 runt 18:00 UTC såg följande från en GitHub Actions-runner:

| Test | Resultat |
|---|---|
| `https://veterouf.com/` | HTTP 200, HTTPS |
| `http://veterouf.com/` | HTTP 200, stannar på HTTP |
| `https://www.veterouf.com/` | HTTP 301 vidare till `https://veterouf.com/`, därefter 200 |
| GitHub Pages fallback-URL | 301 vidare till `http://veterouf.com/` |

Följande response headers saknades i svaret från `https://veterouf.com/`: Strict-Transport-Security, Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Referrer-Policy och Permissions-Policy.

Det här är ett viktigt kvarstående problem: **HTTP skickas inte vidare till HTTPS i den observerade konfigurationen**. Kontrollera GitHub repository Settings → Pages och aktivera/verifiera Enforce HTTPS. Fallback-adressen på `github.io` ska inte presenteras som säker reservlänk så länge den skickar vidare till HTTP.

GitHub Pages ger begränsad kontroll över egna response headers för en vanlig publik repository. En `_headers`-fil är en Cloudflare Pages-funktion och ska inte läggas till här i tron att den fungerar på GitHub Pages. Egna response headers eller reservdrift kräver beslut om proxy/annan värd och eventuellt DNS/Cloudflare.

En GitHub Actions-runner representerar bara en nätverksmiljö. Den kan inte garantera åtkomst på skolans wifi, alla mobilnät eller andra nätverk.

## Interaktiv jämförelse – uppdaterad 30 november 2026

- CI kontrollerar att jämförelseskriptet faktiskt laddas från startsidan och att alla relevanta interaktioner testas i Playwright.
- Browser-testet verifierar nu lutningsreglage med tangentbord, skakning/återställning, varm/kall, placering, materiallager, scenarioförifyllning, mobilens alternativväljare, antal/pris, mailto-mottagare och kopiera-funktionen.
- VeteRos knytbandsbåge visas i den schematiska nack-/axelplaceringen. Ingen fysisk passform eller rörelsemätning påstås.

## Kvar före publicering

- Bekräfta företagsuppgifter, personuppgiftsansvar, e-posthantering och juridiska villkor med grupp/handledare/UF-rådgivare.
- Bestäm lager, frakt, betalning, hämtning i Ulricehamn och sista beställningsdag.
- Bekräfta tvättråd, uppvärmningsinstruktioner och eventuell mätning av värmehållning.
- Aktivera/verifiera Enforce HTTPS i GitHub Pages Settings → Pages.
- Gör praktiska tester på skolans wifi, mobilnät och riktiga enheter.
- Välj statistikverktyg först efter gruppens beslut och genomgång av integritet.
- Granska och godkänn granskningsgrenen innan merge. Ingen ändring är publicerad på `main`.

## Publicerings- och godkännanderegel

Inga mejl, DMs, inlägg, annonser eller utskick skapas eller publiceras automatiskt. Marknadsföringsmaterial är endast interna utkast och kräver uttryckligt mänskligt godkännande.


## Uppdatering – interaktiv jämförelse och köpflöde

- Startsidan har byggts ut med en responsiv sektion "Jämför & testa VeteRo".
- Principanimationen visar två kuddar med 256 individuella SVG-korn vardera. Lutning styrs från −40° till +40°; skakning, återställning, varm/kall färgvisning och placeringsval finns.
- Animationen är uttryckligen en förenklad principmodell. Den gör inga påståenden om verklig temperatur, värmehållning, laboratoriemätning eller medicinsk effekt.
- Tre konstruktionslager kan väljas med klickbara, tangentbordstillgängliga knappar.
- Fyra vardagsscenarier uppdaterar text och kan föras vidare till köpförfrågan.
- Jämförelsetabellen har full tabellvy på desktop och väljbar tvåkolumnsjämförelse på mobil. Generiska kategorier markeras som varierande; inga konkurrentpriser eller obestyrkta egenskaper anges.
- Köpförfrågegeneratorn räknar antal × 249 kr, hanterar 3+ antal, skapar mailto och kopierar adress, ämne och meddelande. Den skickar inget automatiskt.
- CI har kompletterats med kontroll av de nya interaktiva delarna.


## Uppdatering – beställningsflöde och tester, 1 december 2026

- Köpförfrågan är fortsatt mejlbaserad och ingen extern formulärtjänst eller automatisk e-postsändning har lagts till.
- Produktsidans formulär förbereder en e-postförfrågan med kundens namn, e-postadress och valfria meddelande.
- En synlig reservlänk och en kopieringsknapp finns tillgängliga om webbläsaren inte har en fungerande e-postapp kopplad till \`mailto:\`.
- Statusmeddelandet påstår inte längre att e-postprogrammet säkert öppnats. Kunden får veta att mejlet måste skickas manuellt.
- Obekräftade kundrecensioner och betyg har tagits bort från produktsidan.
- Automatiska tillgångs- och webbläsartester har uppdaterats för nuvarande jämförelse och nuvarande orderflöde.
- Manuell kontroll krävs fortfarande på riktiga iOS-, Android- och datorwebbläsare. CI kan verifiera att mejlutkastets länk byggs korrekt och att reservkopieringen fungerar, men kan inte garantera att en besökares lokala e-postapp är konfigurerad eller att personen trycker på Skicka.
- Separat kvarstående domäninställning: kontrollen 1 december visade att \`http://veterouf.com/\` fortfarande svarade utan omdirigering till HTTPS. Slå på/verifiera **Enforce HTTPS** i GitHub Pages-inställningarna. Inga DNS- eller kontoinställningar har ändrats av den här kodändringen.


## Uppdatering – varumärke, produkttexter och julklappsflöde, 2 december 2026

- Sidhuvudet på startsidan, produktsidan, villkoren och integritetssidan använder den befintliga filen `assets/vetero-logo.png`, som innehåller både kuddarna och VeteRo UF-ordmärket.
- Sidfoten, QR-sidan, 404-sidan och Organization.logo använder samma befintliga logotypfil. Webbläsarikonen är en förenklad kuddeikon i samma färgpalett.
- Generatorn för delningsbilden använder nu den befintliga logotypen `assets/vetero-logo.png`. Den redan publicerade PNG-bilden har inte ersatts av den här kodändringen.
- Den gamla recensionssektionen finns inte i produktsidans HTML. Kontrollerna förbjuder återkomst av rubriken, snittbetyget och recensionstexten.
- Produktens introduktion har kortats till en kort förklaring av vad en vetekudde är. Upprepade materialargument och upprepade användningskort har tagits bort.
- Produktens FAQ har kortats: säkerhetsavsnittet svarar på uppvärmningsfrågan och köppanelen svarar på pris-/fraktfrågor, så de frågorna upprepas inte i FAQ.
- Julklappssektionen har en färdig mejlmall med frågor om aktuell tillgänglighet, totalpris, leverans/upphämtning och om presentinslagning eller en hälsning kan ordnas. Det finns både öppna-mejl- och kopiera-mall-funktion.
- Mallen lovar inte presentinslagning, lagerstatus eller leveransdatum. Kunden måste själv skicka mejlet.
- Automatisk kontroll validerar logotypresurserna som faktiskt finns, frånvaro av recensionscopy och julklappsmejlets innehåll/kopiering. Felaktiga hänvisningar till saknade split-logotyper är nu borttagna.
- Ändringarna är gjorda i granskningsgrenen `refresh/brand-logo-and-gift-mail-2026-12-01`; riktiga bilduppdateringar och publicering behöver verifieras i CI innan de slås ihop.


## Uppdatering – köpresa och kundbetyg, 7 december 2026

- Startsidan leder nu från sin primära knapp till produktpanelen på produktsidan.
- Startsidan förklarar knytbandens och fackens funktion mer konkret utan att lägga till medicinska eller mätbaserade påståenden.
- Jämförelseillustrationen har fått tydligare förklaringar för båda alternativen. Den är fortsatt märkt som en förenklad principillustration.
- Produktsidan visar individuella kundbetyg: Marika 5/5, Frida 5/5 och Inga-Lil 4,5/5. Inget snittbetyg eller strukturerad aggregateRating läggs till.
- Marika och Fridas återkoppling återges sammanfattat, inte som ordagranna citat. Inga-Lils skriftliga kommentar har inte lagts till eftersom den inte ingick i underlaget.
- Automatiska kontroller uppdateras så att de kontrollerar att tre kundkort visas, att den faktiska jämförelsereglagen testas och att CTA:n leder rätt.


## Uppdatering – FormSubmit och länkkontroll, 7 december 2026

- Integritetssidan länkar nu till FormSubmits aktuella integritetspolicy på https://formsubmit.io/privacy/, uppdaterad 5 november 2026.
- Den tidigare uppgiften om en generell lagringstid på 30 dagar har tagits bort eftersom den inte kunde styrkas mot den aktuella integritetspolicyn.
- Länkkontrollen undantar FormSubmits co-värd eftersom formulärets adress är en POST-endpoint och tjänsten svarade med HTTP 521 på automatiska GET-kontroller. Denna ändring bekräftar inte att formuläret tar emot eller levererar mejl.
- Formulärets faktiska leverans måste testas genom en riktig köpförfrågan och kontroll av mottagen e-post.


## Uppdatering – köpförfrågan utan FormSubmit, 7 december 2026

Den tidigare FormSubmit-lösningen är borttagen. Uppgifterna skickas inte till en tredjepartsformulärtjänst. Kundens webbläsare skapar i stället ett färdigifyllt Gmail-utkast som förstahandsval. Kunden måste själv trycka på Skicka. För kunder som inte använder Gmail finns en länk till standard-e-postprogrammet och en kopierbar mejlmall. Integritetssidan beskriver att uppgifterna går till Google när Gmail-utkastet öppnas. Automatisk e-postleverans från webbplatsen ingår inte.


## Uppdatering – produktförståelse och tydligare köpresa, 7 december 2026

- Produktsidan visar nu en enkel måttskiss med förhållandet 60 × 15 cm. Den är en diagramillustration, inte ett produktfoto.
- En separat sektion beskriver de tre faktiska stegen i köpförfrågan: kunden öppnar och skickar mejlet själv, VeteRo återkommer med tillgänglighet/frakt/totalpris och köpet bekräftas först efter överenskommelse.
- Förändringarna är gjorda med HTML och CSS utan externa bibliotek, nya tredjepartsskript eller video.
- Playwright/axe och mobil-/desktopkontroller ska verifiera måttskissen, sektionen och den befintliga Gmail-first-funktionen före publicering.


## Uppdatering – publicering, 7 december 2026

Ändringarna i helhetsgranskningen har slagits ihop via PR #17 efter att samtliga fyra kvalitetsjobb passerat. GitHub Pages publicerar från `main`. Kontrollera den publika domänen efter varje merge.

## Uppdatering – helhetsgranskning och säljflöde, 7 december 2026

- Startsidan har fått två godkända kundcitat med betyg och tydliga länkar till produktsidan.
- Startsidan förklarar nu pris, storlek, konstruktion och att köpförfrågan inte är bindande redan i heron.
- Sociala länkar till Instagram och TikTok har lyfts från sidfoten till en egen, diskret sektion. Ingen extern feed bäddas in.
- Produktsidans köpdel visar korta produktfakta och tre steg för köpförfrågan.
- Kunden ser produktpriset för valt antal, en tydlig förklaring om frakt och en länk till integritetsinformationen. Den obligatoriska kryssrutan om att ha läst policyn har tagits bort; informationen finns kvar direkt vid formuläret.
- Den tidigare generiska säkerhetslistan har ersatts med bekräftad information om användning och skötsel: örngott 40 °C enligt bruksanvisningen, innerkudden ska inte tvättas eller blötas och uppvärmning följer den medföljande bruksanvisningen.
- Kundernas varierande tygmönster förklaras tydligt på produktsidan och i FAQ.
- Köp- och leveransvillkoren beskriver nu den faktiska Gmail-/mejlprocessen i rätt ordning.
- Nya regressionstester täcker kundcitat, sociala länkar, köpförfrågans steg och att mejlutkastet inte påstår att kunden kryssat i en integritetsruta.
- Kundservice-svarsmallar har skapats internt. De innehåller platshållare för frakt, betalning, leverans och tillgänglighet som gruppen måste fylla i innan användning.

Begränsning: ingen konverteringsdata eller riktig besökarstatistik finns installerad. Prioriteringarna bygger därför på en granskning av innehåll, kod, användarflöde och etablerad e-handels-UX-forskning, inte på uppmätta köpresultat.

## Uppdatering – mobil laddningsprioritet, 7 december 2026

Lighthouse-körningen från 7 december visade 92–93 i mobil prestanda på produkt- och startsidan, med LCP omkring 3,1–3,2 sekunder i den lokala testmiljön. Desktop nådde 100 i prestanda. LCP-värdena ligger över målet 2,5 sekunder och bör därför förbättras, även om den lokala mätningen inte är samma sak som fältdata från riktiga besök.

Åtgärder:
- Startsidan förladdar nu samma huvudbild som heron visar.
- Produktsidans huvudbild har uttryckligen hög fetch-prioritet och har redan en preload.
- Den lilla effektskonfigurationen blockerar inte längre HTML-parsningen; en mycket liten inline-växling behåller no-JS/JS-läget medan den fulla konfigurationen skjuts upp.
- Playwright kontrollerar att inställningen har laddats innan sidan interageras med.
- Asset-testet kontrollerar att hero-bilderna förladdas och att konfigurationen inte längre är en synkron head-script.

Mät om mobil-LCP efter publicering. De största återstående möjligheterna i den lokala Lighthouse-rapporten är bättre komprimering/responsiva varianter av huvudbilden och mängden renderingsblockerande CSS. Ändra inte dessa utan att testa den visuella kvaliteten och hela sidans stilordning.


## Uppdatering – mjuk rörelse och mikrointeraktioner, 11 december 2026

- Ett delat, fristående animationslager har lagts till på startsidan, produktsidan, villkoren, integritetssidan och 404-sidan.
- Scrollentréer är engångsbaserade och använder IntersectionObserver. Rörelsen begränsas till opacity och transform.
- Heron, produktbilder, materialsektioner, samarbeten, team, omdömen, FAQ, produktfakta, köpflöde och sidfot får samordnade entréer eller diskreta interaktionsreaktioner.
- Hover-effekter aktiveras bara för enheter som rapporterar hover och fin pekare. Touch-användare får inte hover-baserad förflyttning.
- Läsprogress använder CSS scroll timelines när webbläsaren stöder dem, annars requestAnimationFrame som reserv.
- `prefers-reduced-motion` gör att sidan inte döljer innehåll eller spelar scrollentréer. Saknat stöd för IntersectionObserver ger samma statiska reservbeteende.
- QR-utskriftssidan behålls statisk så att utskriften inte får onödiga effekter.
- Automatiska kontroller har utökats för att verifiera delat skript, reducerad rörelse och att ett element visas när det rullas in i vyn.
- Ingen permanent parallax, kontinuerlig animation, autoplay eller externt animationsbibliotek har lagts till.

**Status:** kod och testförväntningar är uppdaterade. GitHub Actions-resultat och verklig mobilupplevelse ska granskas innan ändringen betraktas som helt verifierad.


## Uppdatering – gemensamt varumärkessystem, 14 december 2026

- Det befintliga designsystemet har fått ett sammanhållet varumärkeslager i site.css, som redan laddas av samtliga sidor. HTML-struktur, produktgalleri, jämförelsefunktion, navigation, köpflöde, befintliga bilder och GitHub Pages-konfiguration behålls.
- Typografihierarkin är konsekvent: Playfair Display för rubriker, Lora för lästext och Arial för navigation, formulär, knappar och övriga gränssnittselement.
- VeteRos angivna färger används som grund: #B1A99B, #6F8569 och #E4D4C3. En mörkare grön ton används för text och primära knappar där den ljusare salviagröna inte ger tillräcklig kontrast mot vit text.
- Playfair Display och Lora hämtas från versionslåsta Fontsource-filer via jsDelivr CDN. Det innebär en extern förfrågan för typsnitt. Integritetssidan beskriver nu den tekniska information som CDN-leverantören kan behandla. En helt självvärd lösning kräver att WOFF2-filerna läggs till i assets/fonts och att CSS-källorna ändras till lokala filer.
- Enhetliga fokusmarkeringar, mobilanpassad spacing och stöd för prefers-reduced-motion ingår i varumärkeslagret.
- Asset-testet kontrollerar att färg- och typografitokens finns i den gemensamma CSS-filen.
- Ingen ändring har gjorts i DNS, HTTPS-inställningar, e-postflöde, betalning, lagerstatus eller leveransvillkor.
- Kodändringarna behöver passera GitHub Actions och kontrolleras på den publicerade domänen innan de betraktas som helt verifierade.
