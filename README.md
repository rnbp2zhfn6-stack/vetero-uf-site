# VeteRo UF

Officiell webbplats för VeteRo UF i Ulricehamn.

## Webbplatsens filer

- `index.html` – startsida med den interaktiva sektionen Jämför & testa VeteRo.
- `product.html` – produktinformation, interaktiv produktutforskare, lokalt bildgalleri, FAQ och köpförfrågan.
- `villkor.html` – köp- och leveransvillkor.
- `integritet.html` – information om personuppgifter.
- `qr-kod.html` – utskriftsvänlig QR-kod.
- `404.html` – felsida.
- `assets/` – lokala produkt-, team-, julmarknads- och delningsbilder.
- `site.css` och `site-refresh.css` – grundstilar och visuellt designsystem.
- `js/site-config.js` – gemensamma värden för pris, e-post och storlek.
- `js/vetero-storefront.js` – mobilmeny, produktbildens lightbox och kopiera e-post.
- `js/vetero-effects-config.js` och `js/vetero-effects.js` – lätta effekter och läsprogress.
- `js/product-explorer.js` – sex interaktiva produktdetaljer, bildmarkeringar, förstoring och lagerstyrd konstruktionsskiss.
- `js/vetero-motion.js` – mjuka, engångsbaserade scrollentréer och diskreta mikrointeraktioner med stöd för reducerad rörelse.
- `js/vetero-effects.js` – scrollprogress, scrollstyrd materialberättelse och mobilens snabba köpfält.
- `js/vetero-compare.js` – interaktiv konstruktionstestare, scenarier, jämförelse och köpförfrågegenerator.

## Konstruktion och produktbilder

Startsidan visar två schematiska principbilder: utan fack och VeteRo med fack. Reglaget lutar båda bilderna samtidigt och kan styras med tangentbord. Illustrationen är inte en fysiksimulering eller ett mätresultat.

De riktiga produktfotona ligger lokalt i `assets/`. Delningsbilden är en separat, förenklad illustration i formatet 1200 × 630 px. Produktbild och delningsbild ska inte blandas ihop.

Ingen 3D-visare eller AR-modell används. Produktutforskaren använder riktiga lokala produktbilder, en lätt SVG-principskiss och vanlig JavaScript utan externa animationsbibliotek. Playfair Display och Lora levereras från versionslåsta Fontsource-filer via jsDelivr; se integritetssidan.

## Beställning

Beställningsförfrågningar skapar ett färdigt mejl från formuläret på produktsidan. Gmail öppnas först med uppgifterna ifyllda. Om kunden inte använder Gmail finns en länk till ett annat e-postprogram och en kopierbar mejlmall. Inget skickas automatiskt: kunden måste själv trycka på Skicka i sin e-posttjänst. En köpförfrågan är inte bindande; köpet bekräftas separat när kunden och VeteRo UF har kommit överens.

## Kvalitetskontroll

GitHub Actions kör automatiskt:

- Lychee för länkar i sidor och dokumentation.
- Schema.org-validering för Organization, WebSite, Product och Offer.
- Playwright/axe för mobilvy, tangentbord och tillgänglighet.
- Bildkontroll för lokala resurser, alt-text, bildmått och delningsbildens 1200 × 630-format.
- Lighthouse för mobil och desktop på alla fyra huvudsidor.
- Domänkontroll för HTTPS, www-omdirigering och tillgängliga response headers.

Rapporter sparas som GitHub Actions-artifacts och publiceras inte på en extern rapporttjänst.

Konfiguration:
- `.lighthouserc.json` – mobil.
- `.lighthouserc.desktop.json` – desktop.
- `.github/workflows/lighthouse.yml` – kvalitetskontroller.
- `.github/workflows/image-optimization.yml` – tyst bildkomprimering i same-repository pull requests.

## Dokumentation

- `AUDIT.md` – aktuell granskning av kod, design och teststatus.
- `EFFECTS.md` – interaktioner och tillgänglighet.
- `CHANGELOG.md` – ändringshistorik.
- `TODO-FYLL-I.md` – beslut och tester som VeteRo-gruppen behöver slutföra.
- `marknadsforing/kundservice-mallar.md` – interna mejlsvar för kundfrågor, prisförslag och omdömen.
- `SECURITY-AUDIT.md` – domän, HTTPS och säkerhetsrubriker.
- `SKILLS-REVIEW.md` – granskning av föreslagna Claude Code-skills.

## Publicering

Webbplatsen använder GitHub Pages med domänen https://veterouf.com. Ändringar granskas i en separat gren och via pull request innan de slås ihop till `main`, som publiceras med GitHub Pages.


## Varumärkessystem

Webbplatsens gemensamma CSS samordnar VeteRos färger och typografi. Playfair Display används i rubriker, Lora i lästext och Arial i navigation och gränssnitt. Typsnittsfilerna levereras från versionslåsta Fontsource-paket via jsDelivr CDN; se integritetssidan för information om den externa förfrågan.

## Redaktionell upplevelse

Startsidan berättar om VeteRos tre produktdelar med en sticky originalbild på större skärmar, kapitelstyrning och diskreta bildmasker. Mobilvyn använder vanligt dokumentflöde. Inbyggda View Transitions används när webbläsaren stöder dem; ingen extern animationsmotor krävs.
