import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import path from "node:path";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:4173";
const pages = [
  { path: "/", name: "startsida" },
  { path: "/product.html", name: "produkt" },
  { path: "/villkor.html", name: "villkor" },
  { path: "/integritet.html", name: "integritet" }
];
const viewports = [
  { name: "mobil-390", width: 390, height: 844 },
  { name: "surfplatta-768", width: 768, height: 1024 },
  { name: "dator-1440", width: 1440, height: 900 }
];
const expectedNav = [
  "https://veterouf.com/index.html#hem",
  "https://veterouf.com/product.html",
  "https://veterouf.com/index.html#kornen",
  "https://veterouf.com/index.html#material",
  "https://veterouf.com/index.html#om-oss",
  "https://veterouf.com/index.html#faq",
  "https://veterouf.com/index.html#kontakt"
];

fs.mkdirSync("test-results/screenshots", { recursive: true });
const browser = await chromium.launch({ headless: true });
let failures = 0;

function fail(message) {
  console.error("BROWSER CHECK FAILED: " + message);
  failures++;
}

try {
  for (const pageInfo of pages) {
    for (const viewport of viewports) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height }
      });
      const page = await context.newPage();
      const pageErrors = [];
      page.on("pageerror", error => pageErrors.push(error.message));
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(baseUrl + pageInfo.path, {
        waitUntil: "domcontentloaded",
        timeout: 45000
      });
      await page.locator("main").waitFor({ state: "visible" });

      const imageResults = await page.locator("img").evaluateAll(async images => {
        const requestedImages = images.filter(img => Boolean(img.getAttribute("src") || img.currentSrc));
        return Promise.all(requestedImages.map(async img => {
          img.loading = "eager";
          try { await img.decode(); } catch {}
          return {
            src: img.currentSrc || img.getAttribute("src"),
            ok: img.complete && img.naturalWidth > 0 && img.naturalHeight > 0
          };
        }));
      });
      const failedImages = imageResults.filter(item => !item.ok);
      for (const item of failedImages) fail("Image failed on " + pageInfo.path + " at " + viewport.name + ": " + item.src);

      const navLinks = await page.locator("#main-nav a").evaluateAll(links => links.map(link => link.href));
      if (JSON.stringify(navLinks) !== JSON.stringify(expectedNav)) {
        fail("Main navigation differs on " + pageInfo.path + " at " + viewport.name);
      }

      const overflow = await page.evaluate(() => ({
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
        viewport: window.innerWidth
      }));
      if (overflow.document > overflow.viewport + 1 || overflow.body > overflow.viewport + 1) {
        fail("Horizontal overflow on " + pageInfo.path + " at " + viewport.name +
          " (document " + overflow.document + ", body " + overflow.body +
          ", viewport " + overflow.viewport + ")");
      }

      const screenshotPath = path.join(
        "test-results/screenshots",
        pageInfo.name + "-" + viewport.name + ".png"
      );
      await page.screenshot({ path: screenshotPath, fullPage: true });

      if (viewport.name === "mobil-390") {
        const axeResults = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        const serious = axeResults.violations.filter(issue => ["critical", "serious"].includes(issue.impact));
        for (const issue of serious) {
          for (const node of issue.nodes) {
            console.error("AXE NODE " + pageInfo.path + " " + issue.id + ": " +
              JSON.stringify({ target: node.target, html: node.html, failureSummary: node.failureSummary }));
          }
          fail("axe " + pageInfo.path + ": " + issue.id + " – " + issue.help +
            " (" + issue.nodes.length + " node(s))");
        }
      }

      if (pageInfo.name === "produkt" && viewport.name === "mobil-390") {
        const reviewCards = page.locator(".customer-reviews-section .customer-review-card");
        if (await reviewCards.count() !== 3) fail("Product page must display all three customer review cards.");
        for (const reviewer of ["Marika", "Frida", "Inga-Lil"]) {
          if (!(await page.locator(".customer-reviews-section").innerText()).includes(reviewer)) {
            fail("Product page review section is missing " + reviewer + ".");
          }
        }
        const name = page.locator("#order-name");
        const email = page.locator("#order-email");
        const message = page.locator("#order-message");
        await name.fill("Testköpare");
        await email.fill("test@example.com");
        await message.fill("Testmeddelande från automatisk kontroll.");

        const form = page.locator("#order-request");
        const formAction = await form.getAttribute("action");
        const formMethod = await form.getAttribute("method");
        if (formAction !== "https://formsubmit.co/vetero.uf@gmail.com" ||
            formMethod?.toLowerCase() !== "post") {
          fail("Order form does not use the configured POST form backend.");
        }
        await page.locator("#order-name").fill("Testköpare");
        await page.locator("#order-email").fill("test@example.com");
        await page.locator("#order-message").fill("Testmeddelande från automatisk kontroll.");
        await page.locator("#order-quantity").selectOption("2");
        const total = await page.locator("[data-order-subtotal]").inputValue();
        const shownTotal = await page.locator("[data-order-subtotal-label]").textContent();
        if (total !== "498 kr" || !shownTotal?.includes("498 kr")) {
          fail("Order form did not update the total product price for two cushions.");
        }
        if ((await page.locator("#order-privacy").getAttribute("required")) === null) {
          fail("Order form must require acknowledgement of the privacy information.");
        }

        const giftLink = page.locator("[data-gift-mailto]");
        const giftHref = await giftLink.getAttribute("href");
        let decodedGift = "";
        try { decodedGift = decodeURIComponent(giftHref || ""); } catch {}
        for (const required of [
          "mailto:vetero.uf@gmail.com",
          "Julklappsförfrågan – VeteRo",
          "presentinslagning",
          "personlig hälsning",
          "249 kr"
        ]) {
          if (!decodedGift.includes(required)) fail("Gift mail link is missing: " + required);
        }
        await context.grantPermissions(["clipboard-read", "clipboard-write"]);
        await page.locator("[data-copy-gift]").click();
        const copiedGift = await page.evaluate(() => navigator.clipboard.readText());
        for (const required of [
          "Till: vetero.uf@gmail.com",
          "Ämne: Julklappsförfrågan – VeteRo",
          "presentinslagning",
          "personlig hälsning",
          "249 kr"
        ]) {
          if (!copiedGift.includes(required)) fail("Gift copy fallback is missing: " + required);
        }
        const giftStatus = await page.locator("[data-gift-status]").textContent();
        if (!giftStatus?.includes("Mejlmallen är kopierad")) {
          fail("Gift copy fallback did not announce success.");
        }
      }

      if (pageErrors.length) {
        for (const message of pageErrors) fail("JavaScript error on " + pageInfo.path + ": " + message);
      }
      await context.close();
    }
  }

  const homeContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const home = await homeContext.newPage();
  const homeErrors = [];
  home.on("pageerror", error => homeErrors.push(error.message));
  await home.emulateMedia({ reducedMotion: "no-preference" });
  await home.goto(baseUrl + "/", { waitUntil: "domcontentloaded" });

  const menu = home.locator("#menu-toggle");
  await menu.focus();
  await home.keyboard.press("Enter");
  if (await menu.getAttribute("aria-expanded") !== "true") {
    fail("Mobile menu did not open with the keyboard.");
  }
  await home.keyboard.press("Escape");
  if (await menu.getAttribute("aria-expanded") !== "false") {
    fail("Mobile menu did not close with Escape.");
  }

  const heroProductLink = home.locator(".hero-actions a.button");
  if (!(await heroProductLink.getAttribute("href"))?.includes("./product.html#bestall")) {
    fail("Homepage primary CTA should lead to the product purchase panel.");
  }

  const slider = home.locator("#vr-angle");
  await slider.focus();
  const before = await slider.inputValue();
  await home.keyboard.press("ArrowRight");
  const after = await slider.inputValue();
  if (before === after) fail("Comparison slider did not respond to the keyboard.");
  if (!(await home.locator("#vr-angle-output").textContent()).includes("°")) {
    fail("Comparison angle output did not update.");
  }

  const lab = home.locator("[data-vr-lab]");
  await slider.focus();
  await home.keyboard.press("End");
  if (await slider.inputValue() !== "12") {
    fail("Comparison slider did not reach its maximum tilt with the keyboard.");
  }
  await home.locator("[data-vr-reset]").click();
  if (await slider.inputValue() !== "0") {
    fail("Comparison reset did not return the tilt to zero.");
  }
  if (await lab.locator("[data-vr-sim-status]").count() !== 1) {
    fail("Comparison live status is missing.");
  }

  if (homeErrors.length) {
    for (const message of homeErrors) fail("Homepage JavaScript error: " + message);
  }
  await homeContext.close();
} finally {
  await browser.close();
}

if (failures) {
  console.error("Website browser checks failed: " + failures + " issue(s).");
  process.exit(1);
}
console.log("Responsive screenshots, horizontal overflow, menu keyboard support, current comparison controls, order email/copy fallback, and axe checks passed.");