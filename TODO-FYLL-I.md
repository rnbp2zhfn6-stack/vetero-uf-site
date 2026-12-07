# VeteRo UF – beslut och kvarvarande uppgifter

Den här filen innehåller endast sådant som kräver ett beslut, ett riktigt test eller åtkomst som inte finns i repositoryt. Okända uppgifter har inte fyllts i på chans.

## 1. Beslut som behöver tas av gruppen

### Köp, pris och leverans
- [ ] Bekräfta att 249 kr är rätt konsumentpris och hur eventuell moms/skatt ska hanteras i er UF-situation.
- [ ] Välj betalningssätt. Om Swish ska användas: kontrollera med UF-rådgivaren vilket upplägg som är tillåtet och vilken uppgift som får visas för kund.
- [ ] Bestäm fraktalternativ, fraktpris och ungefärlig leveranstid.
- [ ] Bestäm om hämtning i Ulricehamn erbjuds, var den sker och vilka villkor som gäller.
- [ ] Bekräfta faktisk lagerstatus och vem som uppdaterar den.
- [ ] Bestäm sista beställningsdag för leverans före jul 2026.
- [ ] Bestäm om presentinslagning eller kort erbjuds. Visa det inte förrän det är bestämt.

### Företagsuppgifter och juridik
- [ ] Bekräfta vem som är personuppgiftsansvarig för VeteRo UF och vilken kontaktinformation som ska stå i integritetspolicyn.
- [ ] Bekräfta e-postleverantör, lagringsplats, eventuella personuppgiftsbiträden och en konkret rutin för gallring av mejl.
- [ ] Be UF-rådgivare/lärare granska villkor, ångerrätt och hur köpet bekräftas via mejl.
- [ ] Bekräfta officiell postadress/reklamationsadress och om organisationsnummer ska anges.
- [ ] Bekräfta exakt namn för UF-region/skola och vilka partners som har godkänt att namnges eller länkas.
- [ ] Kontrollera vilka uppgifter om skatt/moms som ska anges för UF-företaget.

### Produkt och säkerhet
- [x] Tvättråd bekräftat av gruppen: ta ut innerkudden. Örngottet tvättas i 40 °C enligt bruksanvisningen; innerkudden med vete ska inte tvättas eller blötas.
- [ ] Mät hur länge värmen håller under en dokumenterad och upprepad metod innan någon tid anges offentligt.
- [ ] Bekräfta uppvärmningsinstruktioner för just VeteRo från den godkända bruksanvisningen: mikro, effekt, tid, eventuell paus och övriga villkor.
- [ ] Bekräfta om ugn får användas och i så fall exakt metod.
- [ ] Bekräfta hur kudden förbereds för kall användning och om frysförvaring är tillåten.
- [ ] Bekräfta vikt och mängd vete om ni vill ange dessa mått.
- [ ] Låt en kunnig vuxen/handledare granska säkerhetsinformationen och bruksanvisningen innan slutlig publicering.

## 2. Statistik och externa tjänster
- [ ] Välj om ni ska ha ett cookiefritt statistikverktyg, exempelvis GoatCounter eller Plausible. Inget statistikskript är installerat.
- [ ] Testa köpförfrågan från en riktig mobil och dator: kontrollera att Gmail öppnas med rätt mottagare, ämne, namn, e-post, antal och meddelande. Skicka ett testmejl och kontrollera att det kommer fram. Testa även länken till annat e-postprogram och kopieringsmallen om Gmail inte används.
- [ ] Bekräfta Search Console-ägarskap via ert Google-konto om ni vill använda Google Search Console.

## 3. Domän, HTTPS och nätverk
- [ ] Bekräfta i GitHub repository Settings → Pages att **Enforce HTTPS** är aktivt. CI-kontrollen 7 december 2026 observerade att både `http://veterouf.com/` och GitHub Pages fallback-adressen omdirigerade till `https://veterouf.com/`; det bekräftar inte inställningen i kontrollpanelen.
- [ ] Testa den anpassade domänen från skolans wifi, mobilnät och ett separat hemnät. CI testar bara en extern nätverksmiljö.
- [ ] Bestäm om ni behöver egna HTTP-säkerhetsrubriker eller en reservvärd. CI såg inte HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy eller Permissions-Policy på huvuddomänen. Vanlig GitHub Pages-konfiguration ger inte samma kontroll över rubriker som en egen proxy/värd.
- [ ] Testa åtkomst från skolans wifi, mobilnät och ett separat hemnät. GitHub Actions testar bara en extern nätverksmiljö.
- [ ] Ändra inte DNS, nameservers, Cloudflare eller andra kontoinställningar utan uttryckligt beslut från gruppen.

## 4. Manuell produkt- och enhetstestning
- [ ] Testa köpförfrågan på iOS Safari, Android Chrome och desktop så att mejl öppnas med rätt ämne och innehåll.
- [ ] Testa mobilens köpfält när tangentbordet är öppet, med webbläsarzoom och med skärmläsare.
- [ ] Testa reducerad rörelse, JavaScript avstängt och webbläsare utan IntersectionObserver.
- [ ] Kör manuellt test med skärmläsare på en riktig enhet. axe/Playwright är automatiska kontroller, inte fullständig skärmläsartestning.
- [ ] Mät scrollprestanda på en vanlig mellanklasstelefon innan fler effekter läggs till.
- [ ] Ta riktiga detaljbilder på sömmar, knytband och innerkudde om ni vill utveckla produktvisningen ytterligare.

## 5. Publicering och marknadsföring
- [ ] Kontrollera den publicerade domänen efter varje merge till `main`, inklusive produktsida, formulär och mobilens köpfält.
- [ ] Granska `marknadsforing/innehallskalender.md` innan någon text eller video publiceras.
- [ ] Gå igenom kundservicemallarna i `marknadsforing/kundservice-mallar.md` och fyll bara i frakt, betalning, lager och leverans när gruppen har bestämt uppgifterna.
- [ ] Fyll i och godkänn `marknadsforing/orderbekraftelse-mall.md` innan den används.
- [ ] Inga inlägg, annonser, DMs, e-postutskick eller kundsvar skickas automatiskt. En ansvarig i gruppen ska kontrollera innehållet innan det skickas.
