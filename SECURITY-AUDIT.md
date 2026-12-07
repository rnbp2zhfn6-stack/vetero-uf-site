# Säkerhets- och domängranskning – VeteRo UF

**Status:** Granskningsanteckning. Inga DNS-, registrar-, Cloudflare- eller kontoinställningar har ändrats.

## Värd och domän

- Webbplatsen publiceras som en statisk GitHub Pages-sida.
- Repositoryts `CNAME`-fil anger `veterouf.com`.
- Webbplatsen kräver ingen inloggning och ska vara offentligt åtkomlig.
- GitHub Pages har stöd för HTTPS och HTTPS enforcement för korrekt konfigurerade anpassade domäner. Kontrollera att **Enforce HTTPS** är aktivt i Settings → Pages innan nästa huvudpublicering. Se [GitHubs HTTPS-dokumentation](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).
- GitHub rekommenderar att både apex-domän och `www`-variant sätts upp med korrekta DNS-poster om båda ska användas. `www` är inte konfigurerad i repositoryts `CNAME`-fil. Låt domänägaren kontrollera om en sådan DNS-post finns innan ni länkar till `www`. Se [GitHubs dokumentation om anpassade domäner](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

## Säkerhetsrubriker

GitHub Pages ger stöd för HTTPS och statisk filpublicering. GitHub Enterprise Server har en särskild adminfunktion för egna Pages-response headers, men det är inte samma sak som en vanligt tillgänglig inställning på GitHub Pages för en publik användarrepository. Se [GitHubs dokumentation om Pages och HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https) samt [dokumentationen för GitHub Enterprise Server](https://docs.github.com/en/enterprise-server@3.23/admin/configuring-settings/configuring-user-applications-for-your-enterprise/configuring-github-pages-for-your-enterprise).

Cloudflare Pages har en särskild `_headers`-fil för att lägga till eller ändra HTTP-response headers. Den filen är specifik för Cloudflare Pages och får inte antas fungera på GitHub Pages. Se [Cloudflare Pages headers](https://developers.cloudflare.com/pages/configuration/headers/).

**Slutsats:** Lägg inte till en `_headers`-fil i det här GitHub Pages-projektet i tron att den automatiskt ger CSP, HSTS, X-Frame-Options eller Referrer-Policy. Det skulle kräva att ni använder en annan värd eller en proxy/worker framför GitHub Pages. Sådana ändringar kräver separat beslut och DNS-/kontoåtkomst.

## Vad CI kontrollerar

`tests/live-domain-audit.sh` hämtar status och headers från:
- `https://veterouf.com/`
- `http://veterouf.com/` för att se om HTTP går vidare till HTTPS
- `https://www.veterouf.com/`
- `https://rnbp2zhfn6-stack.github.io/vetero-uf-site/` som möjlig reservadress

Den listar även om följande headers finns: Strict-Transport-Security, Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Referrer-Policy och Permissions-Policy.

En körning från GitHub Actions testar bara en nätverksmiljö. Den kan inte bevisa åtkomst från alla skolnät, wifi, mobiloperatörer eller brandväggar. En nätägare kan blockera en domän, DNS-leverantör eller värdkategori även om sidan fungerar korrekt i andra nät.

## Kvar att bestämma

- [ ] Bekräfta att Enforce HTTPS är aktivt i repositoryts Pages-inställningar.
- [ ] Bekräfta om `www.veterouf.com` ska fungera och konfigurera DNS hos domänleverantören om ni vill använda den adressen.
- [ ] Testa från skolans wifi, mobilnät och ett separat hemnät. CI kan inte simulera dessa lokala nät.
- [ ] Välj endast en alternativ värd/proxy om ni faktiskt behöver egna response headers eller reservdrift. Ändra inte DNS eller Cloudflare utan gruppens uttryckliga beslut.



## Faktiskt testresultat – 30 november 2026 runt 18:00 UTC

GitHub Actions-runnern fick:
- `https://veterouf.com/`: HTTP 200.
- `http://veterouf.com/`: HTTP 200 och stannade kvar på HTTP; ingen HTTPS-omdirigering observerades.
- `https://www.veterouf.com/`: HTTP 301 till `https://veterouf.com/`, därefter HTTP 200.
- GitHub Pages fallback-URL: HTTP 301 till `http://veterouf.com/`.

Följande headers saknades i HTTPS-svaret: Strict-Transport-Security, Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Referrer-Policy och Permissions-Policy.

**Åtgärd som krävs:** kontrollera och aktivera/verifiera Enforce HTTPS i GitHub repository Settings → Pages. Detta är inte ändrat från den här arbetsgrenen. Ändra inte DNS, Cloudflare eller kontoinställningar utan gruppens uttryckliga godkännande.


## Faktiskt testresultat – 7 december 2026

GitHub Actions-runnern fick:
- `https://veterouf.com/`: HTTP 200, slutadress `https://veterouf.com/`.
- `http://veterouf.com/`: HTTP 200 efter omdirigering till `https://veterouf.com/`.
- `https://www.veterouf.com/`: HTTP 200, slutadress `https://veterouf.com/`.
- GitHub Pages fallback-URL: HTTP 200, slutadress `https://veterouf.com/`.

Följande response headers saknades fortsatt: Strict-Transport-Security, Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Referrer-Policy och Permissions-Policy.

Det observerade HTTPS-beteendet är bättre än resultatet från 30 november. Kontrollera ändå Enforce HTTPS direkt i GitHub Pages-inställningarna. Den här granskningen har inte ändrat kontoinställningar eller DNS. Vanlig GitHub Pages-konfiguration ger inte samma kontroll över egna response headers som en egen proxy eller värd.
