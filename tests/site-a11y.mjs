import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import path from "node:path";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:4173";
const pages = [
  { path: "/", name: "startsida" },
  { path: "/product.html", name: "produkt" },
  { path: "/villkor.html", name: "villkor" },
  { path: "/integritet.html", name: "integritet" },
  { path: "/material.html", name: "material" },
  { path: "/404.html", name: "404" },
  { path: "/qr-kod.html", name: "qr" }
];
const viewports = [
  { name: "mobil-390", width: 390, height: 844 },
  { name: "surfplatta-768", width: 768, height: 1024 },
  { name: "dator-1440", width: 1440, height: 900 }
];
const expectedNav = [
  "https://veterouf.com/product.html",
  "https://veterouf.com/index.html#kornen",
  "https://veterouf.com/material.html",
  "https://veterouf.com/index.html#om-oss"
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
      const reducedMotionState = await page.evaluate(() => ({
        motionReady: document.documentElement.classList.contains("motion-ready"),
        hiddenTargets: [...document.querySelectorAll(".motion-reveal")]
          .filter(node => getComputedStyle(node).opacity === "0").length
      }));
      if (reducedMotionState.motionReady || reducedMotionState.hiddenTargets > 0) {
        fail("Reduced-motion preference must keep all content visible and skip scroll entrances on " + pageInfo.path + ".");
      }
      if (["startsida", "produkt"].includes(pageInfo.name)) {
        const heroImage = pageInfo.name === "startsida"
          ? page.locator(".hero-product-photo img")
          : page.locator("[data-product-main]");
        if (await heroImage.getAttribute("fetchpriority") !== "high") {
          fail("The first-viewport product image must have high fetch priority on " + pageInfo.path + ".");
        }
        const effectsReady = await page.evaluate(() =>
          document.documentElement.classList.contains("js") &&
          Boolean(window.VETERO_EFFECTS)
        );
        if (!effectsReady) {
          fail("Deferred effects configuration must initialize before page interactions on " + pageInfo.path + ".");
        }
      }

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

      if (pageInfo.name !== "qr") {
        const navLinks = await page.locator("#main-nav a").evaluateAll(links => links.map(link => link.href));
        if (JSON.stringify(navLinks) !== JSON.stringify(expectedNav)) {
          fail("Main navigation differs on " + pageInfo.path + " at " + viewport.name);
        }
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

      if (pageInfo.name === "startsida" && viewport.name === "mobil-390") {
        const homeReviewCards = page.locator(".home-review-card");
        if (await homeReviewCards.count() !== 2) fail("Homepage must show two genuine customer quotes.");
        const homeReviewText = await page.locator(".home-reviews-section").innerText();
        for (const phrase of ["Älskar kudden.", "Mycket bättre än vanliga.", "Älskar knytningen"]) {
          if (!homeReviewText.includes(phrase)) fail("Homepage is missing customer wording: " + phrase);
        }
        if (await page.locator(".social-links a[href*='instagram.com']").count() !== 1 ||
            await page.locator(".social-links a[href*='tiktok.com']").count() !== 1) {
          fail("Homepage must include working Instagram and TikTok links.");
        }
        if (!(await page.locator(".hero-order-note").isVisible())) {
          fail("Homepage hero must explain that the inquiry is non-binding and shipping is confirmed by email.");
        }
        if (viewport.name === "mobil-390") {
          const firstScreen = await page.evaluate(() => {
            const title = document.querySelector(".hero h1");
            const primary = document.querySelector(".hero-actions .button");
            const photo = document.querySelector(".hero-product-photo");
            const rect = element => element.getBoundingClientRect();
            const styleVisible = element => {
              const style = getComputedStyle(element);
              return style.display !== "none" && style.visibility !== "hidden" &&
                Number(style.opacity) > 0.9;
            };
            return {
              titleVisible: styleVisible(title) && rect(title).width > 0,
              primaryVisible: styleVisible(primary) && rect(primary).width > 0,
              titleTop: rect(title).top,
              primaryBottom: rect(primary).bottom,
              photoTop: rect(photo).top,
              viewportHeight: window.innerHeight
            };
          });
          if (!firstScreen.titleVisible || !firstScreen.primaryVisible ||
              firstScreen.primaryBottom > firstScreen.viewportHeight ||
              firstScreen.photoTop < firstScreen.primaryBottom) {
            fail("Mobile homepage must show the headline and primary CTA before the product photo in the first viewport. " +
              JSON.stringify(firstScreen));
          }
        }
      }

      if (pageInfo.name === "produkt" && viewport.name === "mobil-390") {
        const sizeDiagram = page.locator(".product-size-diagram");
        if (!(await sizeDiagram.isVisible()) ||
            !(await sizeDiagram.locator("svg[aria-labelledby]").count())) {
          fail("The product dimension diagram must be visible and accessible on mobile.");
        }

        const explorer = page.locator("[data-product-explorer]");
        if (await explorer.count() !== 1) fail("The interactive product explorer must appear once.");
        const explorerOptions = explorer.locator("[data-explorer-detail]");
        if (await explorerOptions.count() !== 6) fail("The product explorer must expose six genuine product details.");
        await explorer.locator('[data-explorer-detail="inner"]').click();
        const explorerImage = explorer.locator("[data-explorer-image]");
        if (!(await explorerImage.getAttribute("src")).includes("vetero-innerkudde-detail.webp") ||
            !(await explorer.locator("[data-explorer-title]").innerText()).includes("separat innerkudde")) {
          fail("Selecting the inner pillow must show its genuine photo and description.");
        }
        await explorer.locator('[data-explorer-detail="compartments"]').click();
        if (!(await explorer.locator("[data-explorer-description]").innerText()).includes("2 × 6") ||
            await explorer.locator('[data-explorer-detail="compartments"]').getAttribute("aria-pressed") !== "true") {
          fail("The compartment detail must explain the exact 2 × 6 construction and expose its selected state.");
        }
        await explorer.locator('[data-explorer-detail="ties"]').click();
        if (!(await explorerImage.getAttribute("src")).includes("vetero-knytband-detail.webp") ||
            !(await explorer.locator("[data-explorer-point]").isVisible())) {
          fail("The ties detail must use the real knot photo and a visible image marker.");
        }
        const pointPosition = await explorer.locator("[data-explorer-point]").evaluate(node => ({
          left: node.style.getPropertyValue("--point-x"),
          top: node.style.getPropertyValue("--point-y")
        }));
        if (!pointPosition.left.endsWith("%") || !pointPosition.top.endsWith("%")) {
          fail("Product image markers must use responsive positions within the actual image.");
        }
        await explorer.locator("[data-explorer-zoom]").click();
        const explorerLightbox = page.locator("[data-lightbox]");
        if (await explorerLightbox.getAttribute("aria-hidden") !== "false" ||
            !(await explorerLightbox.locator("img").getAttribute("src")).includes("vetero-knytband-detail.webp")) {
          fail("The explorer zoom control must open the existing accessible lightbox for the selected photo.");
        }
        await page.keyboard.press("Escape");
        if (await explorerLightbox.getAttribute("aria-hidden") !== "true") {
          fail("The shared product lightbox must close with Escape.");
        }
        const constructionControls = page.locator("[data-construction-controls]");
        const coverLayerButton = page.locator('[data-construction-layer-button="cover"]');
        if (!(await constructionControls.isVisible())) fail("The construction diagram must expose its interactive layer controls.");
        await coverLayerButton.click();
        if (await coverLayerButton.getAttribute("aria-pressed") !== "true" ||
            !(await page.locator('[data-construction-visual-layer="cover"]').evaluate(node => node.classList.contains("is-highlighted")))) {
          fail("The outer cover layer must be highlighted when selected.");
        }
        await coverLayerButton.click();
        if (await coverLayerButton.getAttribute("aria-pressed") !== "false") {
          fail("The construction layer selector must be reversible.");
        }
        const purchaseTop = await page.locator("#bestall").evaluate(node => node.getBoundingClientRect().top + window.scrollY);
        const eventPhotoTop = await page.locator(".product-event-section").evaluate(node => node.getBoundingClientRect().top + window.scrollY);
        if (eventPhotoTop <= purchaseTop || await page.locator(".product-layout .product-event-photo").count()) {
          fail("The mobile purchase panel must appear before the secondary market photo.");
        }
        const inquiryNote = page.locator(".order-email-note");
        const inquiryText = await inquiryNote.innerText();
        if (!(await inquiryNote.isVisible()) ||
            !inquiryText.includes("tryck själv på Skicka") ||
            !inquiryText.includes("inte bindande")) {
          fail("Product page must explain that the customer sends the email and the inquiry is non-binding.");
        }
        const reviewCards = page.locator(".customer-reviews-section .customer-review-card");
        if (await reviewCards.count() !== 2) fail("Product page must display the two customer review cards currently published.");
        for (const reviewer of ["Marika", "Frida"]) {
          if (!(await page.locator(".customer-reviews-section").innerText()).includes(reviewer)) {
            fail("Product page review section is missing " + reviewer + ".");
          }
        }
        const reviewText = await page.locator(".customer-reviews-section").innerText();
        for (const phrase of ["Älskar kudden.", "Mycket bättre än vanliga.", "Älskar knytningen", "när man ska hämta kaffe"]) {
          if (!reviewText.includes(phrase)) fail("Product page is missing customer wording: " + phrase);
        }
        const marketPhotoAfterFaq = await page.locator(".product-faq-section").evaluate(faq => {
          const marketPhoto = document.querySelector(".product-event-section");
          return Boolean(marketPhoto && (faq.compareDocumentPosition(marketPhoto) & Node.DOCUMENT_POSITION_FOLLOWING));
        });
        if (!marketPhotoAfterFaq) fail("The market photo should follow the product information and FAQ.");
        await page.locator("#order-name").fill("Testköpare");
        await page.locator("#order-email").fill("test@example.com");
        await page.locator("#order-address").fill("Testgatan 1");
        await page.locator("#order-postal").fill("523 30");
        await page.locator("#order-city").fill("Ulricehamn");
        await page.locator("#order-message").fill("Testmeddelande från automatisk kontroll.");
        await page.locator("#order-quantity").selectOption("2");
        const privacyNote = page.locator(".form-privacy-note");
        if (!(await privacyNote.isVisible()) ||
            !(await privacyNote.locator('a[href="./integritet.html"]').count())) {
          fail("The order form must link clearly to the privacy information without a mandatory read-checkbox.");
        }
        if (await page.locator("#order-privacy").count()) {
          fail("The purchase inquiry must not block submission on a pseudo-consent checkbox.");
        }
        const orderSteps = page.locator(".order-process li");
        if (await orderSteps.count() !== 3) fail("The purchase inquiry must explain its three steps.");

        const form = page.locator("#order-request");
        if (await form.getAttribute("action") || await form.getAttribute("method")) {
          fail("Order form must not post customer details to an external form service.");
        }
        const total = await page.locator("[data-order-subtotal]").inputValue();
        const shownTotal = await page.locator("[data-order-subtotal-label]").textContent();
        if (total !== "498 kr" || !shownTotal?.includes("498 kr")) {
          fail("Order form did not update the total product price for two cushions.");
        }

        await page.route("https://mail.google.com/**", route => route.abort());
        await form.locator('button[type="submit"]').click();
        const status = page.locator(".order-request-status");
        if (!(await status.isVisible())) fail("Submitting the form did not create an email draft status.");
        const gmailLink = status.locator('a[href^="https://mail.google.com/mail/"]');
        const otherMailLink = status.locator('a[href^="mailto:"]');
        const template = status.locator(".order-request-template");
        if (await gmailLink.count() !== 1) fail("Gmail must be the primary email option.");
        const gmailHref = await gmailLink.getAttribute("href");
        const gmailUrl = new URL(gmailHref);
        const gmailBody = gmailUrl.searchParams.get("body") || "";
        if (gmailUrl.searchParams.get("to") !== "vetero.uf@gmail.com" ||
            !gmailBody.includes("Testköpare") ||
            !gmailBody.includes("Antal kuddar: 2") ||
            !gmailBody.includes("498 kr") ||
            gmailBody.includes("Jag har läst informationen om personuppgifter.")) {
          fail("Gmail draft must include customer details and the calculated total without claiming an unchecked privacy acknowledgment.");
        }
        if (await otherMailLink.count() !== 1) fail("A default email app fallback must be available.");
        if (!(await template.inputValue()).includes("Testköpare") ||
            !(await template.inputValue()).includes("498 kr")) {
          fail("The ready-to-send email template is missing customer or subtotal details.");
        }
        if (await status.locator(".order-request-copy-button").count() !== 1) {
          fail("The copyable email template fallback is missing.");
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

  const motionState = await home.evaluate(() => ({
    ready: document.documentElement.classList.contains("motion-ready"),
    revealCount: document.querySelectorAll(".motion-reveal").length,
    reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches
  }));
  if (!motionState.ready || motionState.revealCount < 10 || motionState.reduced) {
    fail("The homepage must initialize the one-time scroll-reveal system when reduced motion is not requested.");
  }
  await home.locator(".partners-heading").scrollIntoViewIfNeeded();
  await home.waitForFunction(
    () => document.querySelector(".partners-heading")?.classList.contains("is-motion-visible"),
    null,
    { timeout: 5000 }
  ).catch(() => fail("A section heading did not reveal when it entered the viewport."));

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
console.log("Responsive screenshots, horizontal overflow, menu keyboard support, current comparison controls, Gmail-first order email, mailto/copy fallback, and axe checks passed.");