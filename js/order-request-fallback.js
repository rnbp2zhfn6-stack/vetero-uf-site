const form = document.querySelector("[data-order-request]");

if (form) {
  const submitButton = form.querySelector('button[type="submit"]');
  const status = document.createElement("section");
  status.className = "order-request-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  status.setAttribute("aria-label", "Skicka köpförfrågan via e-post");
  status.hidden = true;
  form.append(status);

  function createMessage(formData) {
    const quantity = Number(formData.get("antal") || 1);
    const subtotal = formData.get("varuvarde_exklusive_frakt") || (quantity * 249) + " kr";
    const shipping = formData.get("fraktkostnad") || "Meddelas efter förfrågan";
    const total = formData.get("totalpris_fore_bekraftelse") || "Bekräftas via mejl";
    return [
      "Hej VeteRo!",
      "",
      "Jag vill skicka en köpförfrågan:",
      "",
      "Namn: " + (formData.get("name") || ""),
      "E-post: " + (formData.get("email") || ""),
      "Antal kuddar: " + quantity,
      "Produkt: " + (formData.get("produkt") || "VeteRo vetekudde 15 × 60 cm"),
      "Leveranssätt: " + (formData.get("leverans") === "ulricehamn" ? "Gratis hemleverans i Ulricehamn" : "Frakt utanför Ulricehamn"),
      "Leveransadress: " + (formData.get("adress") || ""),
      "Postnummer: " + (formData.get("postnummer") || ""),
      "Ort: " + (formData.get("ort") || ""),
      "Produktpris: " + subtotal,
      "Frakt: " + shipping,
      "Summa: " + total,
      "",
      "Meddelande:",
      formData.get("message") || "Inget extra meddelande.",
      "",
      "Jag förstår att detta är en förfrågan och inte en bindande beställning."
    ].join("\n");
  }

  function createEmailUrls(subject, body) {
    const gmailParams = new URLSearchParams({
      view: "cm",
      fs: "1",
      to: "vetero.uf@gmail.com",
      su: subject,
      body
    });
    const mailtoParams = new URLSearchParams({
      subject,
      body
    });
    return {
      gmail: "https://mail.google.com/mail/?" + gmailParams.toString(),
      mailto: "mailto:vetero.uf@gmail.com?" + mailtoParams.toString()
    };
  }

  function addLink(parent, href, label, className, newTab = false) {
    const link = document.createElement("a");
    link.href = href;
    link.textContent = label;
    link.className = className;
    if (newTab) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    parent.append(link);
    return link;
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const subject = "Köpförfrågan – VeteRo UF";
    const message = createMessage(formData);
    const urls = createEmailUrls(subject, message);

    status.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = "Mejlet är klart";
    const explanation = document.createElement("p");
    explanation.textContent = "Gmail öppnas med uppgifterna ifyllda. Inget skickas till VeteRo förrän du själv trycker på Skicka.";
    const alternatives = document.createElement("p");
    alternatives.className = "order-request-alternative-label";
    alternatives.textContent = "Använder du inte Gmail? Välj ett annat e-postprogram eller kopiera mejlmallen.";

    const actions = document.createElement("div");
    actions.className = "order-request-status-actions";
    addLink(actions, urls.gmail, "Öppna i Gmail", "button", true);
    addLink(actions, urls.mailto, "Öppna i annat e-postprogram", "order-request-secondary-link");

    const templateLabel = document.createElement("label");
    templateLabel.className = "order-request-template-label";
    templateLabel.textContent = "Färdig mejlmall";
    const template = document.createElement("textarea");
    template.className = "order-request-template";
    template.rows = 10;
    template.readOnly = true;
    template.value = "Till: vetero.uf@gmail.com\nÄmne: " + subject + "\n\n" + message;
    templateLabel.append(template);

    const copyButton = document.createElement("button");
    copyButton.type = "button";
    copyButton.className = "order-request-copy-button";
    copyButton.textContent = "Kopiera mejlmallen";
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(template.value);
        copyButton.textContent = "Mejlmallen är kopierad";
      } catch {
        template.focus();
        template.select();
        copyButton.textContent = "Markera texten och kopiera";
      }
    });

    status.append(heading, explanation, actions, alternatives, templateLabel, copyButton);
    status.hidden = false;
    submitButton.textContent = "Öppna Gmail igen";
    status.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "nearest"
    });

    // Open Gmail as the first choice directly from the user's submit action.
    // The visible links remain available if the browser blocks the new tab.
    window.open(urls.gmail, "_blank", "noopener,noreferrer");
  });
}
