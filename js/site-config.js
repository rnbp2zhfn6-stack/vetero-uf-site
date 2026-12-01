/* Central configuration and email-based order inquiry for VeteRo. */
(function () {
  "use strict";

  const config = Object.freeze({
    brand: "VeteRo",
    email: "vetero.uf@gmail.com",
    price: 249,
    currencyLabel: "kr",
    size: "15 × 60 cm",
    stockStatus: null,
    shippingPrice: null,
    shippingTime: null,
    paymentMethods: [],
    pickupDetails: null,
    responseTime: null,
    christmasOrderDeadline: null
  });
  window.VETERO_CONFIG = config;

  document.querySelectorAll("[data-current-year]").forEach(node => {
    node.textContent = String(new Date().getFullYear());
  });

  document.querySelectorAll('[data-config="price"]').forEach(node => {
    node.textContent = config.price + " " + config.currencyLabel;
  });
  document.querySelectorAll('[data-config="size"]').forEach(node => {
    node.textContent = config.size;
  });

  const productSchema = document.querySelector("#product-jsonld");
  if (productSchema) {
    try {
      const schema = JSON.parse(productSchema.textContent);
      schema["@graph"]?.forEach(item => {
        if (item["@type"] === "Product" && item.offers) {
          item.offers.price = String(config.price);
        }
      });
      productSchema.textContent = JSON.stringify(schema);
    } catch (error) {
      console.warn("Kunde inte uppdatera produktens strukturerade data.", error);
    }
  }

  const priceLabel = config.price + " " + config.currencyLabel;

  function cleanSingleLine(value) {
    return String(value || "").replace(/[\r\n]+/g, " ").trim();
  }

  function buildInquiry(form) {
    const fields = new FormData(form);
    const name = cleanSingleLine(fields.get("name"));
    const email = cleanSingleLine(fields.get("email"));
    const message = String(fields.get("message") || "").trim().slice(0, 600);
    const subjectText = "Köpförfrågan – VeteRo (" + priceLabel + ")";
    const bodyLines = [
      "Hej!",
      "",
      "Jag vill göra en köpförfrågan för VeteRo-vetekudden (" + priceLabel + ").",
      "",
      "Namn: " + name,
      "E-post: " + email,
      message ? "" : null,
      message ? "Meddelande: " + message : null,
      "",
      "Kan ni återkomma med tillgänglighet, totalpris inklusive eventuell frakt, betalningssätt och beräknad leverans?",
      "",
      "Jag bekräftar köpet först när jag fått informationen.",
      "",
      "Hälsningar",
      name
    ].filter(line => line !== null);
    const bodyText = bodyLines.join("\n");
    const mailto = "mailto:" + config.email +
      "?subject=" + encodeURIComponent(subjectText) +
      "&body=" + encodeURIComponent(bodyText);
    const copyText = "Till: " + config.email + "\nÄmne: " + subjectText + "\n\n" + bodyText;
    return { name, email, subjectText, bodyText, mailto, copyText };
  }

  document.querySelectorAll("[data-order-request]").forEach(form => {
    const mailLink = form.parentElement?.querySelector("[data-order-mailto]") ||
      document.querySelector("[data-order-mailto]");
    const copyButton = document.querySelector("[data-copy-order]");
    const copyStatus = document.querySelector("[data-copy-order-status]");
    const status = form.querySelector("[data-order-status]");
    let currentInquiry = buildInquiry(form);

    function refreshFallback() {
      currentInquiry = buildInquiry(form);
      if (mailLink) mailLink.href = currentInquiry.mailto;
      if (copyButton) {
        copyButton.disabled = !(currentInquiry.name && currentInquiry.email);
        copyButton.dataset.copyText = currentInquiry.copyText;
      }
    }

    form.addEventListener("input", refreshFallback);
    form.addEventListener("change", refreshFallback);
    refreshFallback();

    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      refreshFallback();
      if (!currentInquiry.name || !currentInquiry.email) return;

      if (status) {
        status.textContent =
          "Förfrågan är förberedd. Om inget mejlutkast öppnas använder du reservlänken eller kopieringsknappen nedan. Tryck själv på Skicka i mejlet.";
      }

      // mailto opens the visitor's email app; it does not send anything by itself.
      window.location.href = currentInquiry.mailto;
    });

    async function copyInquiry() {
      if (!currentInquiry.name || !currentInquiry.email) {
        if (copyStatus) copyStatus.textContent = "Fyll i namn och e-postadress först.";
        return;
      }
      const textToCopy = currentInquiry.copyText;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(textToCopy);
        } else {
          const field = document.createElement("textarea");
          field.value = textToCopy;
          field.setAttribute("readonly", "");
          field.style.position = "fixed";
          field.style.opacity = "0";
          document.body.appendChild(field);
          field.select();
          const copied = document.execCommand("copy");
          field.remove();
          if (!copied) throw new Error("Kunde inte kopiera");
        }
        if (copyStatus) {
          copyStatus.textContent =
            "Förfrågan är kopierad. Klistra in den i ett nytt mejl till " + config.email + " och tryck på Skicka.";
        }
      } catch (error) {
        if (copyStatus) {
          copyStatus.textContent = "Kunde inte kopiera automatiskt. Mejla oss på " + config.email + ".";
        }
      }
    }

    copyButton?.addEventListener("click", copyInquiry);
  });

  // Reusable gift inquiry: both mailto and clipboard use the same verified template.
  const giftSubject = "Julklappsförfrågan – VeteRo";
  const giftBody = [
    "Hej VeteRo!", "",
    "Jag är intresserad av VeteRo som julklapp.", "",
    "Pris per kudde: " + priceLabel,
    "Antal: [fyll i]",
    "Namn: [fyll i]",
    "E-post: [fyll i]",
    "Meddelande: [valfritt]",
    "",
    "Kan ni återkomma med aktuell tillgänglighet, fraktkostnad, totalpris och beräknad leverans?",
    "",
    "Jag bekräftar köpet först när jag fått informationen.",
    "",
    "Vänliga hälsningar",
    "[ditt namn]"
  ].join("\n");
  const giftMailto = "mailto:" + config.email +
    "?subject=" + encodeURIComponent(giftSubject) +
    "&body=" + encodeURIComponent(giftBody);
  const giftCopyText = "Till: " + config.email + "\nÄmne: " + giftSubject + "\n\n" + giftBody;
  const giftLink = document.querySelector("[data-gift-mailto]");
  const giftCopyButton = document.querySelector("[data-copy-gift]");
  const giftCopyStatus = document.querySelector("[data-gift-copy-status]");

  if (giftLink) giftLink.href = giftMailto;
  if (giftCopyButton) {
    giftCopyButton.disabled = false;
    giftCopyButton.addEventListener("click", async () => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(giftCopyText);
        } else {
          const field = document.createElement("textarea");
          field.value = giftCopyText;
          field.setAttribute("readonly", "");
          field.style.position = "fixed";
          field.style.opacity = "0";
          document.body.appendChild(field);
          field.select();
          const copied = document.execCommand("copy");
          field.remove();
          if (!copied) throw new Error("Kunde inte kopiera");
        }
        if (giftCopyStatus) {
          giftCopyStatus.textContent = "Mejlmallen är kopierad. Klistra in den i ett nytt mejl till " + config.email + " och fyll i dina uppgifter.";
        }
      } catch (error) {
        if (giftCopyStatus) {
          giftCopyStatus.textContent = "Kunde inte kopiera automatiskt. Mejla oss på " + config.email + ".";
        }
      }
    });
  }

  document.querySelectorAll("[data-order-link]").forEach(link => {
    const subject = encodeURIComponent("Köpförfrågan – VeteRo (" + priceLabel + ")");
    const body = encodeURIComponent(
      "Hej!\n\nJag vill göra en köpförfrågan för VeteRo-vetekudden (" + priceLabel + ").\n\n" +
      "Kan ni återkomma med tillgänglighet, totalpris inklusive eventuell frakt, betalningssätt och beräknad leverans?\n\n" +
      "Jag bekräftar köpet först när jag fått informationen.\n\nHälsningar"
    );
    link.href = "mailto:" + config.email + "?subject=" + subject + "&body=" + body;
  });

  async function copyEmail(button) {
    const status = button.parentElement?.querySelector("[data-copy-status]") || button.nextElementSibling;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(config.email);
      } else {
        const field = document.createElement("textarea");
        field.value = config.email;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        const copied = document.execCommand("copy");
        field.remove();
        if (!copied) throw new Error("Kunde inte kopiera");
      }
      if (status) status.textContent = "E-postadressen är kopierad.";
    } catch (error) {
      if (status) status.textContent = "Kopiera adressen manuellt: " + config.email;
    }
  }
  document.querySelectorAll("[data-copy-email]").forEach(button => {
    button.addEventListener("click", () => copyEmail(button));
  });
})();