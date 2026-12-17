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
    freeDeliveryLocality: "ulricehamn",
    shippingTime: null,
    paymentMethods: [],
    pickupDetails: null,
    responseTime: null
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
    const delivery = orderForm.querySelector("[data-order-delivery]");
    const city = orderForm.querySelector("[name='ort']");
    const subtotalField = orderForm.querySelector("[data-order-subtotal]");
    const subtotalLabel = orderForm.querySelector("[data-order-subtotal-label]");
    const shippingField = orderForm.querySelector("[data-order-shipping]");
    const shippingLabel = orderForm.querySelector("[data-order-shipping-label]");
    const totalField = orderForm.querySelector("[data-order-total]");
    const totalLabel = orderForm.querySelector("[data-order-total-label]");
    const updateSubtotal = () => {
      const count = Math.max(1, Math.min(4, Number(quantity?.value) || 1));
      const subtotal = count * config.price;
      const isLocalDelivery = delivery?.value === "ulricehamn";
      const shippingText = isLocalDelivery ? "0 kr" : "Meddelas efter förfrågan";
      const totalText = isLocalDelivery ? subtotal + " kr" : "Bekräftas via mejl";
      if (subtotalField) subtotalField.value = subtotal + " kr";
      if (subtotalLabel) subtotalLabel.textContent = subtotal + " kr";
      if (shippingField) shippingField.value = shippingText;
      if (shippingLabel) shippingLabel.textContent = isLocalDelivery ? "0 kr" : "Meddelas via mejl";
      if (totalField) totalField.value = totalText;
      if (totalLabel) totalLabel.textContent = totalText;
    };
    const syncDeliveryToCity = () => {
      if (!city || !delivery) return;
      const isLocal = city.value.trim().toLocaleLowerCase("sv-SE") === config.freeDeliveryLocality;
      if (city.value.trim()) delivery.value = isLocal ? "ulricehamn" : "sweden";
      updateSubtotal();
    };
    quantity?.addEventListener("change", updateSubtotal);
    delivery?.addEventListener("change", updateSubtotal);
    city?.addEventListener("input", syncDeliveryToCity);
    updateSubtotal();
  }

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