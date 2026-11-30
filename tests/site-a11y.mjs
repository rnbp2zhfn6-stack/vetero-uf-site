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

try {
  for (const pageInfo of pages) {
    for (const viewport of viewports) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height }
      });
      const page = await context.newPage();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(baseUrl + pageInfo.path, {
        waitUntil: "domcontentloaded",
        timeout: 45000
      });
      await page.locator("main").waitFor({ state: "visible" });
      const imageResults = await page.locator("img").evaluateAll(async images => {
        const requestedImages = images.filter(img =>
          Boolean(img.getAttribute("src") || img.currentSrc)
        );
        return await Promise.all(requestedImages.map(async img => {
          img.loading = "eager";
          try {
            await img.decode();
          } catch {
            // A failed decode is reported below with the image URL.
          }
          return {
            src: img.currentSrc || img.getAttribute("src"),
            ok: img.complete && img.naturalWidth > 0 && img.naturalHeight > 0
          };
        }));
      });
      const failedImages = imageResults.filter(item => !item.ok);
      if (failedImages.length) {
        console.error(`Image loading failed on ${pageInfo.path} at ${viewport.name}:`);
        for (const item of failedImages) console.error(`- ${item.src}`);
        failures++;
      }
      await page.addStyleTag({ content: `
        .reveal, .reveal.is-visible {
          opacity: 1 !important;
          transform: none !important;
          transition: none !important;
        }
        *, *::before, *::after {
          animation-duration: 0.01ms !important;
          transition-duration: 0.01ms !important;
          scroll-behavior: auto !important;
        }
      ` });

      const navLinks = await page.locator("#main-nav a").evaluateAll(
        links => links.map(link => link.href)
      );
      if (JSON.stringify(navLinks) !== JSON.stringify(expectedNav)) {
        console.error(`Menu differs on ${pageInfo.path} at ${viewport.name}`);
        failures++;
      }

      const screenshotPath = path.join(
        "test-results/screenshots",
        `${pageInfo.name}-${viewport.name}.png`
      );
      await page.screenshot({ path: screenshotPath, fullPage: true });

      if (viewport.name === "mobil-390") {
        const axeResults = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        const serious = axeResults.violations.filter(issue =>
          ["critical", "serious"].includes(issue.impact)
        );
        if (serious.length) {
          console.error(`axe found serious/critical violations on ${pageInfo.path}:`);
          for (const issue of serious) {
            console.error(`- ${issue.id}: ${issue.help} (${issue.nodes.length} nodes)`);
            for (const node of issue.nodes.slice(0, 30)) {
              console.error(`  target: ${node.target.join(", ")}`);
              if (node.failureSummary) console.error(`  reason: ${node.failureSummary.replace(/\\s+/g, " ").slice(0, 600)}`);
            }
          }
          failures++;
        }
      }
      await context.close();
    }
  }

  const homeContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const home = await homeContext.newPage();
  await home.goto(baseUrl + "/", { waitUntil: "domcontentloaded" });
  const menu = home.locator("#menu-toggle");
  await menu.focus();
  await home.keyboard.press("Enter");
  if (await menu.getAttribute("aria-expanded") !== "true") {
    console.error("Menu did not open with the keyboard.");
    failures++;
  }
  await home.keyboard.press("Escape");
  if (await menu.getAttribute("aria-expanded") !== "false") {
    console.error("Menu did not close with Escape.");
    failures++;
  }

  const slider = home.locator("#vr-angle");
  if (await slider.count()) {
    await slider.focus();
    const before = await slider.inputValue();
    await home.keyboard.press("ArrowRight");
    const after = await slider.inputValue();
    if (before === after) {
      console.error("Comparison slider did not respond to the keyboard.");
      failures++;
    }
  } else {
    console.error("Comparison slider was not found on the homepage.");
    failures++;
  }

  // Verify the live controls that drive the interactive comparison.
  const lab = home.locator("[data-vr-lab]");
  await home.locator('[data-vr-temp="cold"]').click();
  if (await lab.getAttribute("data-temperature") !== "cold") {
    console.error("Cold temperature view did not activate.");
    failures++;
  }
  await home.locator('[data-vr-fit="neck"]').click();
  if (await lab.getAttribute("data-fit") !== "neck") {
    console.error("Neck/shoulder placement did not activate.");
    failures++;
  }
  await home.locator("[data-vr-shake]").click();
  if (!(await lab.evaluate(el => el.classList.contains("is-shaking")))) {
    console.error("Shake action did not activate the movement state.");
    failures++;
  }
  await home.locator("[data-vr-reset]").click();
  if (await home.locator("#vr-angle").inputValue() !== "0") {
    console.error("Reset button did not return the angle to zero.");
    failures++;
  }
  await home.locator('[data-vr-temp="warm"]').click();
  if (await lab.getAttribute("data-temperature") !== "warm") {
    console.error("Warm temperature view did not activate.");
    failures++;
  }
  await home.locator("[data-vr-compare-choice]").selectOption("heat");
  if (!(await home.locator("[data-vr-mobile-alt-name]").textContent()).includes("Värmeflaska")) {
    console.error("Mobile comparison selector did not update the alternative.");
    failures++;
  }
  const svgNeck = home.locator('[data-vr-svg="divided"]');
  await home.locator("#vr-angle").evaluate(el => {
    el.value = "28";
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  const tilt = await svgNeck.evaluate(el => el.style.getPropertyValue("--vr-tilt"));
  if (tilt !== "28deg") {
    console.error("Tilt slider stopped affecting the curved placement.");
    failures++;
  }
  await home.locator('[data-vr-layer="inner"]').click();
  if (!(await home.locator("[data-vr-layer-title]").textContent()).includes("innerkudde")) {
    console.error("Inner cushion layer details did not update.");
    failures++;
  }
  await home.locator('[data-vr-scenario="local"]').click();
  if (!(await home.locator("#vr-quote-note").inputValue()).includes("lokalt sydd")) {
    console.error("Scenario selection did not prefill the inquiry note.");
    failures++;
  }
  await home.locator("#vr-quantity").selectOption("2");
  if (!(await home.locator("[data-vr-total]").textContent()).includes("498")) {
    console.error("Two-item price total is incorrect.");
    failures++;
  }
  await home.locator("#vr-quantity").selectOption("3");
  const extra = home.locator("[data-vr-quantity-extra]");
  await extra.fill("5");
  if (!(await home.locator("[data-vr-total]").textContent()).includes("1 245") &&
      !(await home.locator("[data-vr-total]").textContent()).includes("1 245")) {
    console.error("Custom 3+ quantity total is incorrect.");
    failures++;
  }
  const mailto = await home.locator("[data-vr-mailto]").getAttribute("href");
  if (!mailto?.startsWith("mailto:vetero.uf@gmail.com") || !decodeURIComponent(mailto).includes("Antal: 5")) {
    console.error("Generated email link does not include the recipient and selected quantity.");
    failures++;
  }
  try {
    await homeContext.grantPermissions(["clipboard-read", "clipboard-write"]);
    await home.locator("[data-vr-copy]").click();
    const copied = await home.evaluate(() => navigator.clipboard.readText());
    if (!copied.includes("vetero.uf@gmail.com") || !copied.includes("Antal: 5")) {
      console.error("Copy button did not copy the full inquiry.");
      failures++;
    }
  } catch (error) {
    console.error("Copy inquiry browser test failed: " + error.message);
    failures++;
  }
  await homeContext.close();
} finally {
  await browser.close();
}

if (failures) {
  console.error(`Website quality checks failed: ${failures} issue(s).`);
  process.exit(1);
}
console.log("Responsive screenshots, navigation, keyboard interaction and axe checks passed.");
