/* VeteRo – jämför och testa. Förenklad principanimation, inte en fysisk mätning. */
(() => {
  "use strict";
  const root = document.querySelector("[data-vr-lab]");
  if (!root) return;

  const $ = (selector, scope = root) => scope.querySelector(selector);
  const $$ = (selector, scope = root) => [...scope.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const config = window.VETERO_CONFIG || { email: "vetero.uf@gmail.com", price: 249 };
  const price = Number(config.price) || 249;
  const grains = { plain: [], divided: [] };
  const svgNS = "http://www.w3.org/2000/svg";
  const range = (n, min, max) => Math.max(min, Math.min(max, n));
  const angleInput = $("[data-vr-angle]");
  const angleOutput = $("#vr-angle-output");
  const simStatus = $("[data-vr-sim-status]");
  const fitStatus = $("[data-vr-fit-status]");
  const quantitySelect = $("[data-vr-quantity]");
  const extraQuantity = $("[data-vr-quantity-extra]");
  const quoteNote = $("[data-vr-quote-note]");
  const mailLink = $("[data-vr-mailto]");
  const copyButton = $("[data-vr-copy]");
  const copyStatus = $("[data-vr-copy-status]");
  const scenarioCopy = $("[data-vr-scenario-copy]");
  const scenarioTitle = $("[data-vr-scenario-title]");
  const scenarioToQuote = $("[data-vr-scenario-to-quote]");

  const makeSeed = index => {
    const value = Math.sin(index * 127.1 + 19.19) * 43758.5453;
    return value - Math.floor(value);
  };

  function createGrains(group, type) {
    if (!group) return;
    const fragment = document.createDocumentFragment();
    const entries = [];
    const count = 256;
    const left = 64;
    const right = 736;
    const top = 36;
    const middle = 110;
    const bottom = 184;
    const columns = 8;
    const grainsPerCell = 16;

    for (let i = 0; i < count; i += 1) {
      const a = makeSeed(i + (type === "plain" ? 1 : 700));
      const b = makeSeed(i + (type === "plain" ? 300 : 1100));
      const c = makeSeed(i + (type === "plain" ? 600 : 1500));
      let x, y, minX, maxX, minY, maxY, column = -1, row = -1;
      if (type === "divided") {
        const cell = Math.floor(i / grainsPerCell);
        column = Math.floor(cell / 2);
        row = cell % 2;
        const cellWidth = (right - left) / columns;
        minX = left + column * cellWidth + 7;
        maxX = left + (column + 1) * cellWidth - 7;
        minY = row === 0 ? top + 5 : middle + 5;
        maxY = row === 0 ? middle - 5 : bottom - 5;
        x = minX + a * (maxX - minX);
        y = minY + b * (maxY - minY);
      } else {
        minX = left + 6;
        maxX = right - 6;
        minY = top + 5;
        maxY = bottom - 5;
        x = minX + a * (maxX - minX);
        y = minY + b * (maxY - minY);
      }
      const grain = document.createElementNS(svgNS, "ellipse");
      grain.setAttribute("class", "vr-kernel");
      grain.setAttribute("cx", x.toFixed(2));
      grain.setAttribute("cy", y.toFixed(2));
      grain.setAttribute("rx", (3.3 + c * 1.5).toFixed(2));
      grain.setAttribute("ry", (2.1 + a * 0.9).toFixed(2));
      grain.setAttribute("transform", "rotate(" + Math.round((b - 0.5) * 46) + " " + x.toFixed(2) + " " + y.toFixed(2) + ")");
      fragment.appendChild(grain);
      entries.push({ node: grain, x, y, minX, maxX, minY, maxY, a, b, column, row });
    }
    group.replaceChildren(fragment);
    grains[type] = entries;
  }

  function placePlain(angle, shake = false) {
    const progress = Math.abs(angle) / 40;
    const toRight = angle >= 0;
    const edge = toRight ? 720 : 80;
    grains.plain.forEach((g, index) => {
      const pull = range(progress * (shake ? 0.94 : 0.9), 0, 0.94);
      const clusterX = edge + (g.a - 0.5) * 74;
      const clusterY = 108 + (g.b - 0.5) * 62;
      const x = g.x + (clusterX - g.x) * pull;
      const y = g.y + (clusterY - g.y) * pull;
      const wobble = shake && !reduceMotion ? Math.sin(index * 1.7) * 4 : 0;
      g.node.setAttribute("cx", range(x + wobble, 68, 732).toFixed(2));
      g.node.setAttribute("cy", range(y, 30, 190).toFixed(2));
    });
  }

  function placeDivided(angle, shake = false) {
    const progress = Math.abs(angle) / 40;
    const toRight = angle >= 0;
    grains.divided.forEach((g, index) => {
      const edge = toRight ? g.maxX : g.minX;
      const pull = progress * (shake ? 0.32 : 0.2);
      const x = g.x + (edge - g.x) * pull;
      const y = g.y + (108 - g.y) * progress * 0.08;
      const wobble = shake && !reduceMotion ? Math.sin(index * 1.3) * 1.2 : 0;
      g.node.setAttribute("cx", range(x + wobble, g.minX, g.maxX).toFixed(2));
      g.node.setAttribute("cy", range(y, g.minY, g.maxY).toFixed(2));
    });
  }

  function applyAngle(rawValue, shake = false) {
    const angle = range(Number(rawValue) || 0, -40, 40);
    placePlain(angle, shake);
    placeDivided(angle, shake);
    $$("[data-vr-svg]").forEach(svg => {
      svg.style.setProperty("--vr-tilt", angle + "deg");
      svg.setAttribute("data-angle", String(angle));
    });
    if (angleOutput) angleOutput.textContent = (angle > 0 ? "+" : "") + angle + "°";
    if (angleInput) angleInput.setAttribute("aria-valuetext", angle === 0 ? "0 grader, plant" : Math.abs(angle) + " grader åt " + (angle > 0 ? "höger" : "vänster"));
    const direction = angle > 0 ? "höger" : "vänster";
    const plainMeter = $("[data-vr-meter='plain']");
    const dividedMeter = $("[data-vr-meter='divided']");
    if (plainMeter) plainMeter.textContent = angle === 0 ? "Fyllningen visas jämnt fördelad i startläget." : "Principbild: kornen samlas mot den lägre " + (angle > 0 ? "högra" : "vänstra") + " änden.";
    if (dividedMeter) dividedMeter.textContent = "Kornen visas kvar inom sina 16 schematiska fack.";
    if (simStatus) {
      simStatus.textContent = angle === 0
        ? "Båda kuddarna ligger plant. Välj en lutning eller tryck på skakknappen."
        : "Vid " + Math.abs(angle) + "° lutning visar principbilden hur lös fyllning kan röra sig mot den lägre änden. VeteRos sömmar delar upp fyllningen i fack.";
    }
  }

  createGrains($("[data-vr-grains='plain']"), "plain");
  createGrains($("[data-vr-grains='divided']"), "divided");
  angleInput?.addEventListener("input", () => applyAngle(angleInput.value));
  $("[data-vr-reset]")?.addEventListener("click", () => {
    if (angleInput) angleInput.value = "0";
    root.classList.remove("is-shaking");
    applyAngle(0);
  });
  $("[data-vr-shake]")?.addEventListener("click", () => {
    const angle = Number(angleInput?.value || 18);
    root.classList.remove("is-shaking");
    void root.offsetWidth;
    if (!reduceMotion) root.classList.add("is-shaking");
    applyAngle(angle === 0 ? 18 : angle, true);
    if (angleInput) angleInput.value = angle === 0 ? "18" : String(angle);
    window.setTimeout(() => root.classList.remove("is-shaking"), 650);
    if (simStatus) simStatus.textContent = "En kort skakning visas i principbilden. Den visar inte ett uppmätt rörelsetest.";
  });
  $$("[data-vr-temp]").forEach(button => {
    button.addEventListener("click", () => {
      const temp = button.dataset.vrTemp;
      root.dataset.temperature = temp;
      $$("[data-vr-temp]").forEach(item => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      if (simStatus) simStatus.textContent = (temp === "warm" ? "Varm färgvisning vald." : "Kall färgvisning vald.") + " Färgerna är symboliska och visar inte faktisk temperatur eller hur länge kudden håller värme eller kyla.";
    });
  });

  const fitText = {
    flat: "Kudden visas plant. Knytbanden sitter vid båda kortsidorna och kan användas för att fästa kudden där den används.",
    neck: "I den här principskissen böjs VeteRo runt nacke och axlar. Knytbanden vid kortsidorna kan knytas ihop där du vill fästa kudden.",
    move: "När du sitter eller rör dig kan knytbanden användas för att fästa kudden. Hur den sitter beror på var och hur du knyter."
  };
  $$("[data-vr-fit]").forEach(button => {
    button.addEventListener("click", () => {
      const fit = button.dataset.vrFit;
      root.dataset.fit = fit;
      $$("[data-vr-fit]").forEach(item => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      if (fitStatus) fitStatus.textContent = fitText[fit] || fitText.flat;
    });
  });

  const layerText = {
    cover: {
      eyebrow: "Del 1 · Örngott",
      title: "Örngott & knytband",
      copy: "Separat yttertyg av restmaterial från flera företag. Knytband sitter vid båda kortsidorna."
    },
    inner: {
      eyebrow: "Del 2 · Innerkudde",
      title: "En separat innerkudde med sydda fack",
      copy: "Innerkudden är sydd av restmaterial från Andersson & Hjalmarsson. Den har två kanaler på bredden och cirka åtta fack längs längden."
    },
    wheat: {
      eyebrow: "Del 3 · Vetefyllning",
      title: "Vete från Trädet",
      copy: "Vetet kommer från Skräddaregårdens Lantbruk i Trädet."
    }
  };
  $$("[data-vr-layer]").forEach(button => {
    button.addEventListener("click", () => {
      const key = button.dataset.vrLayer;
      const detail = layerText[key];
      if (!detail) return;
      $$("[data-vr-layer]").forEach(item => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      $("[data-vr-layer-eyebrow]").textContent = detail.eyebrow;
      $("[data-vr-layer-title]").textContent = detail.title;
      $("[data-vr-layer-copy]").textContent = detail.copy;
      root.dataset.activeLayer = key;
    });
  });

  const scenarios = {
    desk: {
      title: "Nacke & axlar vid skrivbordet",
      copy: "VeteRo är 60 cm lång och har knytband vid båda kortsidorna. Banden kan användas för att fästa kudden där du använder den. Följ alltid bruksanvisningen vid varm eller kall användning.",
      note: "Jag är intresserad av VeteRo för nacke och axlar vid skrivbordet."
    },
    after: {
      title: "Efter träning eller skoldag",
      copy: "VeteRo kan användas varm eller kall. Välj läge och följ den medföljande bruksanvisningen. De sydda facken delar upp innerkudden längs dess 15 × 60 cm.",
      note: "Jag är intresserad av VeteRo för användning efter träning eller skoldag."
    },
    move: {
      title: "Vill kunna röra mig",
      copy: "Knytbanden sitter vid båda kortsidorna och kan knytas för att fästa kudden där du använder den. Hur den sitter beror på placeringen och hur banden knyts.",
      note: "Jag vill veta mer om hur VeteRos knytband kan användas för att fästa kudden."
    },
    local: {
      title: "Lokalt hantverk eller present",
      copy: "VeteRo sys i Ulricehamn. Örngottet görs av restmaterial från flera företag, innerkudden av restmaterial från Andersson & Hjalmarsson och vetet kommer från Skräddaregårdens Lantbruk i Trädet.",
      note: "Jag är intresserad av VeteRo som en lokalt sydd produkt eller present."
    }
  };
  $$("[data-vr-scenario]").forEach(button => {
    button.addEventListener("click", () => {
      const detail = scenarios[button.dataset.vrScenario];
      if (!detail) return;
      $$("[data-vr-scenario]").forEach(item => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      scenarioTitle.textContent = detail.title;
      scenarioCopy.textContent = detail.copy;
      root.dataset.scenario = button.dataset.vrScenario;
      if (quoteNote) quoteNote.value = detail.note;
      updateMail();
    });
  });
  scenarioToQuote?.addEventListener("click", () => {
    $("#vr-kopforfragan")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    quoteNote?.focus({ preventScroll: true });
  });

  const mobileChoices = {
    plain: {
      name: "Vetekudde utan fack",
      rows: [
        ["Format & mått", "15 × 60 cm", "Varierar mellan produkter"],
        ["Sydda fack", "Ja · 2 kanaler × ca 8 fack", "Nej i principjämförelsen"],
        ["Knytband", "Ja · vid båda kortsidorna", "Varierar mellan modeller"],
        ["Varm eller kall", "Ja · följ bruksanvisningen", "Se produktens bruksanvisning"],
        ["Separat örngott & innerkudde", "Ja · två separata delar", "Varierar mellan modeller"],
        ["Material & ursprung", "Sydd i Ulricehamn av restmaterial, med vete från Trädet", "Beror på tillverkare och modell"],
        ["Pris & villkor", "249 kr · frakt bekräftas via mejl", "Varierar"]
      ]
    },
    heat: {
      name: "Värmeflaska / elvärmedyna",
      rows: [
        ["Format & mått", "15 × 60 cm", "Varierar mellan produkter"],
        ["Sydda fack", "Ja · 2 kanaler × ca 8 fack", "Inte samma typ av konstruktion"],
        ["Knytband", "Ja · vid båda kortsidorna", "Varierar mellan modeller"],
        ["Varm eller kall", "Ja · följ bruksanvisningen", "Se produktens instruktioner och eventuella elkrav"],
        ["Separat örngott & innerkudde", "Ja · två separata delar", "Varierar mellan produkter"],
        ["Material & ursprung", "Sydd i Ulricehamn av restmaterial, med vete från Trädet", "Beror på produkt och tillverkare"],
        ["Pris & villkor", "249 kr · frakt bekräftas via mejl", "Varierar"]
      ]
    }
  };
  const mobileSelect = $("[data-vr-compare-choice]");
  const mobileAltName = $("[data-vr-mobile-alt-name]");
  const mobileRows = $("[data-vr-mobile-rows]");
  function updateMobileComparison(key) {
    const item = mobileChoices[key] || mobileChoices.plain;
    if (mobileAltName) mobileAltName.textContent = item.name;
    if (!mobileRows) return;
    const fragment = document.createDocumentFragment();
    item.rows.forEach(([label, own, other]) => {
      const row = document.createElement("div");
      const title = document.createElement("strong");
      const a = document.createElement("span");
      const b = document.createElement("span");
      title.textContent = label;
      a.textContent = own;
      b.textContent = other;
      row.append(title, a, b);
      fragment.appendChild(row);
    });
    mobileRows.replaceChildren(fragment);
  }
  mobileSelect?.addEventListener("change", () => updateMobileComparison(mobileSelect.value));
  updateMobileComparison(mobileSelect?.value || "plain");

  function getQuantity() {
    const selected = Number(quantitySelect?.value || 1);
    if (selected < 3) return selected;
    return range(Number(extraQuantity?.value || 3), 3, 100);
  }
  function getQuoteText() {
    const quantity = getQuantity();
    const total = quantity * price;
    const note = String(quoteNote?.value || "").trim();
    const scenario = String(scenarioTitle?.textContent || "").trim();
    const lines = [
      "Hej!",
      "",
      "Jag vill göra en köpförfrågan för VeteRo.",
      "Antal: " + quantity + (quantity === 1 ? " kudde" : " kuddar"),
      "Prisindikation: " + quantity + " × " + price + " kr = " + total + " kr",
      scenario ? "Valt användningsområde: " + scenario : null,
      note ? "Meddelande: " + note : null,
      "",
      "Jag vet att fraktkostnad och leveranssätt meddelas via mejl innan jag tackar ja och att köpförfrågan inte är bindande.",
      "",
      "Hälsningar"
    ].filter(line => line !== null);
    return { quantity, total, body: lines.join("\n") };
  }
  function updateMail() {
    const quote = getQuoteText();
    const subject = "Köpförfrågan – VeteRo, " + quote.quantity + (quote.quantity === 1 ? " kudde" : " kuddar");
    const href = "mailto:" + encodeURIComponent(config.email || "vetero.uf@gmail.com") +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(quote.body);
    if (mailLink) mailLink.href = href;
    const totalNode = $("[data-vr-total]");
    const mathNode = $("[data-vr-math]");
    if (totalNode) totalNode.textContent = quote.total.toLocaleString("sv-SE") + " kr";
    if (mathNode) mathNode.textContent = quote.quantity + " × " + price + " kr";
  }
  quantitySelect?.addEventListener("change", () => {
    const isCustom = quantitySelect.value === "3";
    if (extraQuantity) extraQuantity.hidden = !isCustom;
    updateMail();
  });
  extraQuantity?.addEventListener("input", updateMail);
  quoteNote?.addEventListener("input", updateMail);

  async function copyQuote() {
    const quote = getQuoteText();
    const subject = "Köpförfrågan – VeteRo, " + quote.quantity + (quote.quantity === 1 ? " kudde" : " kuddar");
    const text = "Till: " + (config.email || "vetero.uf@gmail.com") + "\nÄmne: " + subject + "\n\n" + quote.body;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const field = document.createElement("textarea");
        field.value = text;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        const copied = document.execCommand("copy");
        field.remove();
        if (!copied) throw new Error("Kunde inte kopiera texten.");
      }
      if (copyStatus) copyStatus.textContent = "Kopierat! E-postadress, ämne och meddelande finns i urklippet.";
      if (copyButton) {
        const original = copyButton.textContent;
        copyButton.textContent = "Kopierat!";
        window.setTimeout(() => { copyButton.textContent = original; }, 2200);
      }
    } catch (error) {
      if (copyStatus) copyStatus.textContent = "Kopieringen fungerade inte här. Öppna mejlutkastet eller kopiera texten manuellt.";
    }
  }
  copyButton?.addEventListener("click", copyQuote);
  updateMail();
})();
