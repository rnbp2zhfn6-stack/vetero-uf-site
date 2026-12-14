import fs from "node:fs";
import path from "node:path";

const pages = ["index.html", "product.html", "villkor.html", "integritet.html", "material.html", "tack.html", "404.html", "qr-kod.html"];
const sourceFiles = [
  ...pages,
  ...fs.readdirSync("js").filter(file => file.endsWith(".js")).map(file => path.join("js", file)),
  "site.css",
  "site-refresh.css",
  "site-refinement.css",
  "sitemap.xml"
];

function fail(message) {
  console.error("ASSET CHECK FAILED: " + message);
  process.exitCode = 1;
}

const brandCss = fs.readFileSync("site.css", "utf8");
for (const token of ["#B1A99B", "#6F8569", "#E4D4C3", "Playfair Display", "Lora", "Arial"]) {
  if (!brandCss.toLowerCase().includes(token.toLowerCase())) fail("Brand system is missing " + token + ".");
}
if (!brandCss.includes('font-family: "Playfair Display"') ||
    !brandCss.includes('font-family: "Lora"') ||
    !brandCss.includes('--sans: Arial, Helvetica, sans-serif')) {
  fail("The VeteRo type system must define Playfair Display, Lora and Arial.");
}

for (const file of sourceFiles) {
  if (!fs.existsSync(file)) {
    fail("Missing file " + file);
    continue;
  }
  const content = fs.readFileSync(file, "utf8");
  if (/static\.wixstatic\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(content)) {
    fail("External Wix or Google asset reference found in " + file);
  }
  if (/@import\s+url\(["']?https?:/i.test(content)) {
    fail("External CSS import found in " + file);
  }
  if (/pillow-[\w-]*|data-pillow-stage|band-demo[\w-]*|band-knot|band-line|band-strap|band-toggle|hero-visual|hotspot-pulse/i.test(content)) {
    fail("Retired pillow or hotspot code remains in " + file);
  }
}

for (const page of pages) {
  if (!fs.existsSync(page)) continue;
  const html = fs.readFileSync(page, "utf8");
  const unfinishedCustomerCopy = [
    /TODO-FYLL-I/i,
    /fylls i när/i,
    /plats och villkor fylls/i,
    /kontrollera med UF-rådgivare/i,
    /ännu inte fastställd/i
  ];
  for (const pattern of unfinishedCustomerCopy) {
    if (pattern.test(html)) fail(page + " contains unfinished internal copy: " + pattern);
  }
  const images = [...html.matchAll(/<img\b[^>]*>/gi)].map(match => match[0]);

  for (const [index, tag] of images.entries()) {
    if (!/\balt\s*=\s*["'][^"']*["']/i.test(tag)) {
      fail(page + " img #" + (index + 1) + " is missing alt text.");
    }
    if (!/\bwidth\s*=\s*["']\d+["']/i.test(tag) ||
        !/\bheight\s*=\s*["']\d+["']/i.test(tag)) {
      fail(page + " img #" + (index + 1) + " is missing width/height.");
    }
    const src = tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1];
    if (src && !/^(?:https?:|data:|\/\/)/i.test(src)) {
      const resolved = path.resolve(path.dirname(page), src);
      if (!fs.existsSync(resolved)) fail(page + " references missing image " + src);
    } else if (src && /^https?:/i.test(src)) {
      fail(page + " still loads an external image: " + src);
    }
  }
}

const socialPath = "assets/vetero-social-1200x630.png";
if (!fs.existsSync(socialPath)) {
  fail("Missing " + socialPath);
} else {
  const data = fs.readFileSync(socialPath);
  const isPng = data.length > 24 &&
    data.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (!isPng) {
    fail("Social preview is not a PNG.");
  } else {
    const width = data.readUInt32BE(16);
    const height = data.readUInt32BE(20);
    if (width !== 1200 || height !== 630) {
      fail("Social preview must be 1200x630, found " + width + "x" + height + ".");
    }
  }
}

for (const file of [
  "assets/vetero-product-main.webp",
  "assets/vetero-julmarknad.webp",
  "assets/vetero-team.webp",
  "assets/vetero-logo.png"
]) {
  if (!fs.existsSync(file)) fail("Missing local asset " + file);
}

for (const page of ["index.html", "product.html"]) {
  const html = fs.readFileSync(page, "utf8");
  if (!html.includes('<link rel="preload" as="image" href="./assets/vetero-product-main.webp" fetchpriority="high">')) {
    fail(page + " must preload the main product image used in the first viewport.");
  }
  if (!html.includes('<script defer src="./js/vetero-effects-config.js"></script>') ||
      /<script src="\.\/js\/vetero-effects-config\.js"/.test(html)) {
    fail(page + " must defer the non-critical effects configuration instead of blocking HTML parsing.");
  }
  if (!html.includes('document.documentElement.classList.remove("no-js")') ||
      !html.includes('document.documentElement.classList.add("js")')) {
    fail(page + " must preserve the early JavaScript/no-JavaScript layout switch.");
  }
}

const homepageHtml = fs.readFileSync("index.html", "utf8");
if (!homepageHtml.includes("En vetekudde du kan knyta fast.") || !homepageHtml.includes("2 × 6 sydda fack")) {
  fail("Homepage must explain the VeteRo product in clear, specific language.");
}
for (const page of ["index.html", "product.html", "villkor.html", "integritet.html", "material.html"]) {
  const html = fs.readFileSync(page, "utf8");
  const navStart = html.indexOf('<nav class="nav" id="main-nav"');
  const navEnd = html.indexOf("</nav>", navStart);
  const nav = navStart >= 0 && navEnd >= 0 ? html.slice(navStart, navEnd + 6) : "";
  const links = [...nav.matchAll(/<a href="([^"]+)"/g)].map(match => match[1]);
  const expected = [
    "https://veterouf.com/product.html",
    "https://veterouf.com/index.html#kornen",
    "https://veterouf.com/material.html",
    "https://veterouf.com/index.html#om-oss"
  ];
  if (JSON.stringify(links) !== JSON.stringify(expected)) {
    fail(page + " must use the reduced four-link main navigation.");
  }
}
const orderScript = fs.readFileSync("js/site-config.js", "utf8");
const orderHandler = fs.readFileSync("js/order-request-fallback.js", "utf8");
const productHtml = fs.readFileSync("product.html", "utf8");
if (/\bundefined\b/.test(productHtml)) {
  fail("Product page must not contain a stray undefined token.");
}
if (!productHtml.includes('data-product-main src="./assets/vetero-product-main.webp"') ||
    !/<img[^>]*data-product-main[^>]*fetchpriority="high"/.test(productHtml)) {
  fail("The main product image must have high fetch priority to match its preload.");
}
const homepageHeroHtml = fs.readFileSync("index.html", "utf8");
const homepageHeroImage = homepageHeroHtml.split("<img")
  .find(tag => tag.includes('src="./assets/vetero-product-main.webp"')) || "";
if (!homepageHeroImage.includes('fetchpriority="high"')) {
  fail("The homepage hero image must use high fetch priority.");
}
const privacyHtml = fs.readFileSync("integritet.html", "utf8");
const formStart = productHtml.indexOf('<form class="order-request-form"');
const formEnd = productHtml.indexOf(">", formStart);
const orderForm = formStart >= 0 && formEnd >= 0 ? productHtml.slice(formStart, formEnd + 1) : "";
if (!orderForm.includes("data-order-request") ||
    orderForm.includes("action=") ||
    orderForm.includes("method=") ||
    !/id="order-name"[^>]*required/.test(productHtml) ||
    !/id="order-email"[^>]*required/.test(productHtml) ||
    productHtml.includes('id="order-privacy"') ||
    !productHtml.includes('class="form-privacy-note"') ||
    !productHtml.includes("Förbered mejlförfrågan")) {
  fail("The order form must validate customer details, link to privacy information and use the Gmail-first flow without a form backend or pseudo-consent checkbox.");
}
if (/formsubmit/i.test(productHtml + orderHandler + privacyHtml)) {
  fail("FormSubmit must be completely removed from the customer order flow and privacy page.");
}
for (const required of [
  "https://mail.google.com/mail/?",
  "Öppna i Gmail",
  "mailto:vetero.uf@gmail.com",
  "Öppna i annat e-postprogram",
  "Kopiera mejlmallen",
  "navigator.clipboard.writeText",
  "window.open"
]) {
  if (!orderHandler.includes(required)) fail("Email order handler is missing " + required);
}
if (!orderHandler.includes("Färdig mejlmall") ||
    !orderHandler.includes("Jag vill skicka en köpförfrågan:") ||
    !orderHandler.includes("Köpförfrågan – VeteRo UF")) {
  fail("Email fallback must include a complete, ready-to-send customer template.");
}
if (!orderScript.includes("data-order-quantity") ||
    !orderScript.includes("data-order-subtotal-label") ||
    orderScript.includes("currentInquiry.mailto") ||
    orderScript.includes("data-order-mailto")) {
  fail("Order script should only calculate the subtotal; the email handler prepares the message.");
}
if (/FormSubmit|formsubmit/i.test(privacyHtml)) {
  fail("Privacy page must describe local email drafting, not an external form backend.");
}
for (const required of [
  'class="product-size-diagram"',
  'id="product-size-title"',
  'id="product-size-desc"',
  "60 cm",
  "15 cm",
]) {
  if (!productHtml.includes(required)) fail("Product page is missing useful product or order guidance: " + required);
}
const reviewSection = productHtml.match(/<section class="customer-reviews-section"[\s\S]*?<\/section>/i)?.[0] || "";
if (!reviewSection) fail("Product page must show the customer review section.");
for (const required of ["Marika", "Frida", "5/5"]) {
  if (!reviewSection.includes(required)) fail("Customer review section is missing " + required + ".");
}
if (/4,8 av 5|4,5\/5|Inga-Lil|verified buyer|verifierad köpare/i.test(reviewSection)) {
  fail("Do not display an unsupported review average or purchase-verification claim.");
}
for (const page of ["index.html", "product.html", "villkor.html", "integritet.html", "material.html", "404.html", "qr-kod.html"]) {
  const html = fs.readFileSync(page, "utf8");
  if (!html.includes("./assets/vetero-logo.png")) fail(page + " is missing the supplied VeteRo logo.");
  if (!html.includes("./favicon.svg")) fail(page + " is missing the VeteRo cushion favicon.");
  for (const retiredAsset of ["vetero-logo-full.webp", "vetero-wordmark.webp", "vetero-pillow-mark.webp", "vetero-favicon.png"]) {
    if (html.includes(retiredAsset)) fail(page + " references non-existent split logo asset " + retiredAsset + ".");
  }
}
const motionScript = fs.readFileSync("js/vetero-motion.js", "utf8");
for (const page of ["index.html", "product.html", "villkor.html", "integritet.html", "404.html", "tack.html"]) {
  const html = fs.readFileSync(page, "utf8");
  if (!html.includes("./js/vetero-motion.js")) {
    fail(page + " must load the shared motion system.");
  }
}
for (const required of [
  "prefers-reduced-motion",
  "IntersectionObserver",
  "is-motion-visible"
]) {
  if (!motionScript.includes(required)) fail("Motion system is missing " + required + ".");
}
const motionStyles = fs.readFileSync("site.css", "utf8");
if (!motionStyles.includes("html.motion-ready .motion-reveal") ||
    !motionStyles.includes("@media (prefers-reduced-motion: reduce)")) {
  fail("Shared motion styles must include progressive reveal and reduced-motion handling.");
}

const homepageFaqHtml = fs.readFileSync("index.html", "utf8");
const countFaqItems = html => (html.match(/<details[^>]*>/gi) || []).length;
if (countFaqItems(homepageFaqHtml) < 4) {
  fail("Homepage must include at least 4 useful FAQ entries without duplicating the product-page FAQ.");
}
if (countFaqItems(productHtml) < 9) {
  fail("Product page must include at least 9 useful FAQ entries.");
}

const comparisonScript = fs.readFileSync("js/vetero-compare.js", "utf8");
const legacyEffectsScript = fs.readFileSync("js/vetero-effects.js", "utf8");
const confirmedConstruction = "2 × 6 fack";
if (!homepageHtml.includes(confirmedConstruction) ||
    !productHtml.includes(confirmedConstruction) ||
    !productHtml.includes('"value": "2 × 6 sydda fack"')) {
  fail("The exact 2 × 6 inner-cushion construction must match across the homepage, product page and structured data.");
}
if (!homepageHtml.includes("M175 32 V188 M287 32 V188 M400 32 V188 M513 32 V188 M625 32 V188 M61 110 H739")) {
  fail("The homepage comparison illustration must show six compartments in each of two rows.");
}
for (const [name, script] of [["comparison", comparisonScript], ["legacy effects", legacyEffectsScript]]) {
  if (!script.includes("const columns = 6")) {
    fail("The " + name + " illustration must use six lengthwise compartments.");
  }
}
if (!productHtml.includes("Örngottet kan tvättas i 40 °C enligt bruksanvisningen.") ||
    !productHtml.includes("Innerkudden innehåller vete och ska inte tvättas eller blötas.")) {
  fail("Product care FAQ must state the confirmed 40 °C cover wash and that the inner cushion must not be washed.");
}
if (!productHtml.includes("<summary>Hur värmer jag vetekudden?</summary>") ||
    productHtml.includes("<summary>Hur värmer jag VeteRo?</summary>")) {
  fail("Heating FAQ must refer to the product as vetekudden, not VeteRo.");
}
if (!productHtml.includes("<h1>Vetekudde med knytband</h1>")) {
  fail("The product page must use the product name Vetekudde med knytband.");
}

for (const required of [
  "Varför har vetekudden sydda fack?",
  "Kan jag använda den varm eller kall?",
  "Var kommer materialet ifrån?",
  "Hur beställer jag?"
]) {
  if (!homepageFaqHtml.includes(required)) fail("Homepage FAQ is missing " + required);
}
for (const required of [
  "Hur rengör jag kudden?",
  "Hur värmer jag vetekudden?",
  "Hur fungerar frakt och betalning?"
]) {
  if (!productHtml.includes(required)) fail("Product FAQ is missing " + required);
}
const simulatorScript = fs.readFileSync("js/vetero-compare.js", "utf8");
const homepage = fs.readFileSync("index.html", "utf8");
for (const required of [
  'data-vr-lab',
  'data-vr-svg="plain"',
  'data-vr-svg="divided"',
  'data-vr-angle',
  'data-vr-reset',
  'clip-path="url(#vr-plain-clip)"',
  'clip-path="url(#vr-vetero-clip)"'
]) {
  if (!homepage.includes(required)) fail("Interactive comparison is missing " + required);
}
for (const required of [
  "createGrains",
  "prepareSvg",
  "setFromSlider",
  "setTarget",
  "function render",
  'svg.setAttribute("viewBox"',
  'querySelector("[data-vr-lab]")'
]) {
  if (!simulatorScript.includes(required)) fail("Interactive comparison script is missing " + required);
}

for (const type of ["plain", "divided"]) {
  const match = homepage.match(new RegExp('<svg\\b(?=[^>]*data-vr-svg="' + type + '")[\\s\\S]*?<\\/svg>', "i"));
  if (!match) {
    fail("Missing " + type + " comparison cushion illustration.");
    continue;
  }
  const ties = (match[0].match(/class="vr-tie"/g) || []).length;
  const knots = (match[0].match(/class="vr-tie-knot"/g) || []).length;
  if (ties !== 2 || knots !== 2) {
    fail(type + " comparison cushion must show matching ties at both short ends.");
  }
}

for (const retired of [
  "data-vr-temp",
  "data-vr-fit",
  "data-vr-layer",
  "data-vr-scenario",
  "data-vr-compare-choice",
  "data-vr-quantity",
  "data-vr-copy"
]) {
  if (homepage.includes(retired)) fail("Unneeded old comparison feature remains: " + retired);
}
if (!homepage.includes('src="./js/vetero-compare.js')) {
  fail("Interactive comparison script is not loaded by the homepage.");
}

if (!homepage.includes('<h2 id="vr-lab-title">Samma lutning. Olika insida.</h2>') ||
    homepage.includes("Kör kornkaos!") ||
    simulatorScript.includes("data-vr-shake")) {
  fail("The comparison should use the simplified construction heading and no shake animation.");
}


const termsHtml = fs.readFileSync("villkor.html", "utf8");
const privacyPageContent = fs.readFileSync("integritet.html", "utf8");
for (const [pageName, html] of [["villkor.html", termsHtml], ["integritet.html", privacyPageContent]]) {
  if (!html.includes('class="header-cta" href="https://veterouf.com/product.html#order-request">Fråga om kudden')) {
    fail(pageName + " must describe the real non-binding inquiry flow in the header CTA.");
  }
  if (/class="header-cta"[^>]*>Beställ/.test(html)) {
    fail(pageName + " must not suggest a direct checkout.");
  }
}
const qrHtml = fs.readFileSync("qr-kod.html", "utf8");
if (!qrHtml.includes('name="robots" content="noindex, nofollow"') ||
    !qrHtml.includes("Skanna koden för att se hur kudden är uppbyggd")) {
  fail("The print QR page must remain noindex and clearly explain the QR destination.");
}
const notFoundHtml = fs.readFileSync("404.html", "utf8");
if (!notFoundHtml.includes('name="robots" content="noindex, nofollow"') ||
    !notFoundHtml.includes("Till startsidan") ||
    !notFoundHtml.includes("Se vetekudden")) {
  fail("The 404 page must be noindex and offer useful recovery paths.");
}
const thanksHtml = fs.readFileSync("tack.html", "utf8");
if (!thanksHtml.includes("VeteRo får förfrågan först när du själv trycker på Skicka") ||
    thanksHtml.includes("Tack för din förfrågan.")) {
  fail("The fallback thank-you page must not claim the inquiry was received automatically.");
}

const sitemap = fs.readFileSync("sitemap.xml", "utf8");
if (/static\.wixstatic\.com/i.test(sitemap)) fail("Sitemap still contains Wix images.");
const sitemapEntries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/gi)].map(match => match[1]);
for (const [index, entry] of sitemapEntries.entries()) {
  if (!/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/.test(entry)) {
    fail("Sitemap entry #" + (index + 1) + " is missing a valid lastmod date.");
  }
}
const sitemapDates = [...sitemap.matchAll(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/gi)].map(match => match[1]);
if (sitemapDates.length !== sitemapEntries.length || new Set(sitemapDates).size !== 1) {
  fail("Sitemap lastmod dates must be valid and consistent across the updated pages.");
}

if (process.exitCode) process.exit(1);
console.log("Local assets, image dimensions, alt text, and 1200x630 social preview passed.");

const socialGenerator = fs.readFileSync("scripts/render-social-card.py", "utf8");
if (!socialGenerator.includes('LOGO = ROOT / "assets" / "vetero-logo.png"')) {
  fail("Social-card generator must use the existing supplied VeteRo logo.");
}

if (!homepage.includes("material-story-steps") ||
    !homepage.includes("Fyra elever på Tingsholmsgymnasiet i Ulricehamn") ||
    !homepage.includes("vetero-team.webp")) {
  fail("Homepage must include the material process and the real VeteRo team.");
}

const explorerHtml = fs.readFileSync("product.html", "utf8");
const explorerScript = fs.readFileSync("js/product-explorer.js", "utf8");
const explorerStyles = fs.readFileSync("site-refinement.css", "utf8");
if (!explorerHtml.includes('data-product-explorer') ||
    !explorerHtml.includes('./js/product-explorer.js')) {
  fail("The product page must load the interactive product explorer.");
}
for (const key of ["fabric", "inner", "compartments", "ties", "dimensions", "care"]) {
  if (!explorerHtml.includes('data-explorer-detail="' + key + '"') ||
      !explorerScript.includes(key + ": {")) {
    fail("The product explorer is missing the working detail: " + key);
  }
}
for (const image of ["vetero-product-main.webp","vetero-innerkudde-detail.webp","vetero-knytband-detail.webp"]) {
  if (!explorerScript.includes(image)) fail("The product explorer must use the supplied photograph " + image);
}
for (const layer of ["cover","inner","compartments"]) {
  if (!explorerHtml.includes('data-construction-layer-button="' + layer + '"') ||
      !explorerHtml.includes('data-construction-visual-layer="' + layer + '"')) {
    fail("The layered construction diagram is missing " + layer);
  }
}
for (const required of ["data-explorer-point","data-explorer-zoom","aria-pressed","prefers-reduced-motion"]) {
  if (!explorerHtml.includes(required) && !explorerScript.includes(required) && !explorerStyles.includes(required)) {
    fail("The product explorer is missing an interaction or accessibility feature: " + required);
  }
}
