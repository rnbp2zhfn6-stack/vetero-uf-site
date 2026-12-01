import fs from "node:fs";
import path from "node:path";

const pages = ["index.html", "product.html", "villkor.html", "integritet.html", "qr-kod.html", "404.html"];
const sourceFiles = [
  ...pages,
  ...fs.readdirSync("js").filter(file => file.endsWith(".js")).map(file => path.join("js", file)),
  "site.css",
  "site-refresh.css",
  "sitemap.xml"
];

function fail(message) {
  console.error("ASSET CHECK FAILED: " + message);
  process.exitCode = 1;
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
  "assets/vetero-brand-logo.jpg"
]) {
  if (!fs.existsSync(file)) fail("Missing local asset " + file);
}

const orderScript = fs.readFileSync("js/site-config.js", "utf8");
const productHtml = fs.readFileSync("product.html", "utf8");

for (const page of ["index.html", "product.html", "villkor.html", "integritet.html"]) {
  const html = fs.readFileSync(page, "utf8");
  if (!html.includes('src="./assets/vetero-brand-logo.jpg"') ||
      !html.includes("data-site-brand") ||
      !html.includes("data-footer-brand")) {
    fail(page + " must use the official VeteRo logo in both header and footer.");
  }
}
const qrPage = fs.readFileSync("qr-kod.html", "utf8");
if (!qrPage.includes('src="./assets/vetero-brand-logo.jpg"')) {
  fail("The printable QR card must use the official VeteRo logo.");
}
const notFoundPage = fs.readFileSync("404.html", "utf8");
if (!notFoundPage.includes('src="./assets/vetero-brand-logo.jpg"')) {
  fail("The 404 page must use the official VeteRo logo.");
}
const homepageHtml = fs.readFileSync("index.html", "utf8");
if (!homepageHtml.includes('"logo": "https://veterouf.com/assets/vetero-brand-logo.jpg"')) {
  fail("Organization metadata must point to the official VeteRo logo.");
}
if (/customer-reviews-section|Det säger de som köpt VeteRo|4,8 av 5|Omdömena kommer från kunder/i.test(productHtml)) {
  fail("Unverified customer ratings or review introduction must not be published.");
}
for (const required of ["data-gift-mailto", "data-copy-gift", "data-gift-copy-status"]) {
  if (!productHtml.includes(required)) fail("Christmas inquiry is missing " + required + ".");
}
for (const required of ["Julklappsförfrågan", "Pris per kudde", "data-gift-mailto", "data-copy-gift"]) {
  if (!orderScript.includes(required)) fail("Gift inquiry template is missing " + required + ".");
}
if (!/window\.location\.href\s*=\s*currentInquiry\.mailto/i.test(orderScript)) {
  fail("Order inquiry must open the visitor's email app using the generated mailto URL.");
}
for (const required of ["data-order-mailto", "data-copy-order", "data-copy-order-status"]) {
  if (!productHtml.includes(required)) fail("Order inquiry is missing fallback control " + required + ".");
}
if (!/navigator\.clipboard\.writeText/.test(orderScript) || !/execCommand\("copy"\)/.test(orderScript)) {
  fail("Order inquiry must include clipboard and legacy copy fallbacks.");
}
if (!/mejlet skickas inte automatiskt/i.test(productHtml)) {
  fail("Order inquiry must clearly explain that the customer sends the email manually.");
}
if (/customer-reviews-section|4,8 av 5|Marika · Kund|Frida · Kund|Inga-Lil · Kund/i.test(productHtml)) {
  fail("Unverified customer testimonials or ratings must not be published.");
}
if (/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon/i.test(orderScript)) {
  fail("Order inquiry must not send customer data automatically to an external service.");
}
if (!/data-order-request/.test(productHtml) ||
    !/id="order-name"[^>]*required/.test(productHtml) ||
    !/id="order-email"[^>]*required/.test(productHtml)) {
  fail("Product order inquiry must retain required name and email fields.");
}

const simulatorScript = fs.readFileSync("js/vetero-compare.js", "utf8");
const homepage = fs.readFileSync("index.html", "utf8");
for (const required of [
  'data-vr-lab',
  'data-vr-svg="plain"',
  'data-vr-svg="divided"',
  'data-vr-angle',
  'data-vr-shake',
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

if (!homepage.includes('<h2 id="vr-lab-title">Vetet på rymmen?</h2>') ||
    !homepage.includes('data-vr-shake>Kör kornkaos!</button>')) {
  fail("The comparison's Kornkaos interaction is missing its playful heading or test button.");
}

const sitemap = fs.readFileSync("sitemap.xml", "utf8");
if (/static\.wixstatic\.com/i.test(sitemap)) fail("Sitemap still contains Wix images.");
const sitemapEntries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/gi)].map(match => match[1]);
for (const [index, entry] of sitemapEntries.entries()) {
  if (!/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/.test(entry)) {
    fail("Sitemap entry #" + (index + 1) + " is missing a valid lastmod date.");
  }
}

if (process.exitCode) process.exit(1);
console.log("Local assets, image dimensions, alt text, and 1200x630 social preview passed.");
