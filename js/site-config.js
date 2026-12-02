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

  const orderForm = document.querySelector("[data-order-request]");
  if (orderForm) {
    const quantity = orderForm.querySelector("[data-order-quantity]");
    const subtotalField = orderForm.querySelector("[data-order-subtotal]");
    const subtotalLabel = orderForm.querySelector("[data-order-subtotal-label]");
    const updateSubtotal = () => {
      const count = Math.max(1, Math.min(4, Number(quantity?.value) || 1));
      const subtotal = count * config.price;
      if (subtotalField) subtotalField.value = subtotal + " kr";
      if (subtotalLabel) subtotalLabel.textContent = subtotal + " kr";
    };
    quantity?.addEventListener("change", updateSubtotal);
    updateSubtotal();
  }

  const giftSubject = "Julklappsförfrågan – VeteRo";
  const giftBody = [
    "Hej VeteRo!",
    "",
    "Jag är intresserad av att köpa en VeteRo-vetekudde som julklapp.",
    "",
    "Kan ni återkomma med information om:",
    "- om produkten finns tillgänglig just nu",
    "- totalpris inklusive eventuell frakt",
    "- beräknad leverans eller möjlighet till upphämtning",
    "- om presentinslagning eller en personlig hälsning kan ordnas",
    "",
    "Produkt: VeteRo vetekudde med knytband, 15 × 60 cm",
    "Pris: 249 kr",
    "",
    "Jag vill gärna få informationen innan jag bestämmer mig.",
    "",
    "Namn:",
    "Vänliga hälsningar"
  ].join("\n");
  const giftMailto = "mailto:" + config.email +
    "?subject=" + encodeURIComponent(giftSubject) +
    "&body=" + encodeURIComponent(giftBody);
  const giftCopyText = "Till: " + config.email + "\nÄmne: " + giftSubject + "\n\n" + giftBody;

  document.querySelectorAll("[data-gift-mailto]").forEach(link => {
    link.href = giftMailto;
  });

  document.querySelectorAll("[data-copy-gift]").forEach(button => {
    const status = document.querySelector("[data-gift-status]");
    button.addEventListener("click", async () => {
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
          if (!copied) throw new Error("Kunde inte kopiera mejlmallen");
        }
        if (status) status.textContent = "Mejlmallen är kopierad. Klistra in den i ett nytt mejl och fyll i ditt namn innan du skickar.";
      } catch (error) {
        if (status) status.textContent = "Kunde inte kopiera automatiskt. Mejla oss på " + config.email + ".";
      }
    });
  });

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