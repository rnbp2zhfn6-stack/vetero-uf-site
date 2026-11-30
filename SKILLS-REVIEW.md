# Genomgång av föreslagna skills

**Status: endast granskade. Inget är installerat.**  
Jag har läst de tre föreslagna repotexterna och relevanta skills från marketingskills. Ingen setup-fil, installationsscript, curl-pipe eller extern tjänst har körts.

## 1. aevans-eng/seo-skill

**Vad den gör:** En liten SEO-granskning för statiska webbplatser. Läser HTML-filer och granskar sidtitlar, metabeskrivningar, canonical, Open Graph, JSON-LD, robots.txt, sitemap, bild-alt, rubriker, interna länkar, HTTPS och mobilanpassning.

**Passar VeteRo:** Ja. Webbplatsen är fyra huvudsidor i vanlig HTML på GitHub Pages. Den är den rimligaste första skillen om ni alls vill använda en extern Claude Code-skill.

**Begränsning:** Den är främst audit/checklista och kan erbjuda ändringar; den ersätter inte riktiga användartester eller mätning i Search Console. Dess exempel använder Person-schema, vilket inte passar VeteRo. Behåll Organization, Product och Offer som beskriver företaget och varan.

Repo: https://github.com/aevans-eng/seo-skill

## 2. AgriciDaniel/claude-seo

**Vad den gör:** En stor SEO-arbetsyta som orkestrerar omkring 28 underskills och 20 delagenter. Den omfattar teknisk SEO, innehåll, schema, prestanda/Core Web Vitals, lokal SEO, länkar, konkurrenter och AI-sök. Den har en egen Python/Chromium-runtime och valfria tillägg för externa datakällor.

**Passar VeteRo:** Inte som första steg. Den är mer avancerad än vad en liten fyrsidig UF-sajt behöver. Den kan bli användbar senare om ni arbetar systematiskt med lokal SEO och behöver de större analysflödena, men det finns fler beroenden att förstå.

**Risk/underhåll:** Kräver sin egen runtime-setup för vissa kommandon. Vissa tillägg kan behöva API-nycklar och kan innebära kostnader. Följ installation och setup först efter uttryckligt beslut.

Repo: https://github.com/AgriciDaniel/claude-seo

## 3. coreyhaines31/marketingskills

Detta är ett paket med många fristående marknadsföringsskills, inte en enda liten SEO-skill. Jag har granskat de relevanta delarna:

- **copywriting:** hjälper att strukturera rubriker, produkttexter och CTA. Den kräver att alla påståenden går att styrka och att befintlig röst bevaras. Bra principer för VeteRo.
- **social:** idéer, manus, bildtexter och innehållskalendrar för Instagram/TikTok. Användbar som stöd för utkast, men publicering måste alltid kräva gruppens manuella godkännande.
- **cro:** granskar konvertering, tydlighet, CTA, förtroende och friktion i formulär. Relevant för den mejlbaserade köpförfrågan.
- **ads:** omfattande betald annonsering. Inte lämplig att aktivera nu när frakt, lager och betalflöde inte är helt bestämda. Den kan även leda till annonskonton och kostnader.
- **analytics / conversion-tracking:** hjälper med mätplaner och spårning. Bör inte användas förrän ni har valt statistiklösning och gått igenom integritet och eventuella samtyckeskrav.

**Passar VeteRo:** Välj i så fall bara copywriting, social och CRO till utkast/granskning. Jag rekommenderar inte ads- eller tracking-implementation i nuläget.

Repo: https://github.com/coreyhaines31/marketingskills

## Rekommendation

Börja med att använda principerna i den lätta SEO-skillen och eventuellt copywriting/social/CRO som läsbar referens. Installera inget i det här skedet. En skill är instruktioner som får tillgång till projektet och dess verktyg när den körs; läs därför alla instruktioner innan användning.

**Ingen skill har installerats och inget marknadsföringsmaterial har publicerats eller schemalagts.**
