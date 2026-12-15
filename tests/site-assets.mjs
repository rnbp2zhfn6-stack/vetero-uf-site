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
    !brandCss.includes("--sans: Arial, Helvetica, sans-serif")) {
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

const homepageHtml = fs.readFileSync("index.html", "utf8");
const storyStart = homepageHtml.indexOf('<section class="section material-section material-story-section"');
const storyEnd = storyStart >= 0 ? homepageHtml.indexOf("</section>", storyStart) : -1;
const storyHtml = storyStart >= 0 && storyEnd > storyStart ? homepageHtml.slice(storyStart, storyEnd) : "";
if (!storyHtml.includes("data-material-story") ||
    (storyHtml.match(/data-story-step/g) || []).length !== 3 ||
    (storyHtml.match(/data-story-link/g) || []).length !== 3) {
  fail("The editorial material story must include three chapters and three direct navigation links.");
}
for (const image of [
  "assets/vetero-product-main.webp",
  "assets/vetero-innerkudde-detail.webp",
  "assets/vetero-knytband-detail.webp"
]) {
  if (!fs.existsSync(image) || !storyHtml.includes("./" + image)) {
    fail("The material story must use an existing local product photo: " + image);
  }
}

const homepageHtmlAgain = fs.readFileSync("index.html", "utf8");
if (!homepageHtmlAgain.includes("En vetekudde du kan knyta fast.") || !homepageHtmlAgain.includes("2 × 6 sydda fack")) {
  fail("Homepage must explain the VeteRo product in clear, specific language.");
}
for (const page of ["index.html", "product.html", "villkor.html", "integritet.html", "material.html"]) {
  const html = fs.readFileSync(page, "utf8");
  const nav = html.match(/<nav class="nav" id="main-nav"[^>]*>([\s\S]*?)<\/nav>/i)?.[1] || "";
  const expected = [
    "https://veterouf.com/product.html",
    "https://veterouf.com/index.html#kornen",
    "https://veterouf.com/material.html",
    "https://veterouf.com/index.html#om-oss"
  ];
  const actual = [...nav.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    fail(page + " does not use the same accessible main navigation.");
  }
}

const productHtml = fs.readFileSync("product.html", "utf8");
if (productHtml.includes("kundbetyg") || productHtml.includes("4,8 i snitt") ||
    productHtml.includes("Verifierat köp") || productHtml.includes("★★★★★")) {
  fail("The product page must not invent or summarize unsupported reviews.");
}
if (!productHtml.includes("data-mobile-buy-bar") || !productHtml.includes("data-order-link")) {
  fail("The mobile purchase bar and its order link must be present in the product page.");
}

const homeStoryScript = fs.readFileSync("js/vetero-effects.js", "utf8");
if (!homeStoryScript.includes("data-material-story-image") || !homeStoryScript.includes("data-story-step")) {
  fail("The scroll-story script must handle the active chapter and photo.");
}
console.log("Local assets, source references, brand system, image metadata, product copy and navigation passed.");
