const form = document.querySelector("[data-order-request]");

if (form) {
  const submitButton = form.querySelector('button[type="submit"]');
  const status = document.createElement("div");
  status.className = "order-request-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  status.hidden = true;
  form.append(status);

  function createMailto(formData) {
    const quantity = Number(formData.get("antal") || 1);
    const lines = [
      "Hej VeteRo!",
      "",
      "Jag vill skicka en köpförfrågan:",
      "",
      `Namn: ${formData.get("name") || ""}`,
      `E-post: ${formData.get("email") || ""}`,
      `Antal: ${quantity}`,
      `Produkt: ${formData.get("produkt") || "VeteRo vetekudde"}`,
      `Produktpris: ${formData.get("varuvarde_exklusive_frakt") || (quantity * 249) + " kr"}`,
      "",
      "Meddelande:",
      formData.get("message") || "Inget extra meddelande.",
      "",
      "Jag har läst informationen om personuppgifter."
    ];
    const subject = "Köpförfrågan från veterouf.com";
    return "mailto:vetero.uf@gmail.com?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(lines.join("\n"));
  }

  function showFallback(mailto) {
    status.hidden = false;
    status.textContent = "";
    const message = document.createElement("p");
    message.textContent = "Formulärtjänsten svarar inte just nu. Vi kunde inte bekräfta att din förfrågan skickades. Öppna mejlutkastet nedan, kontrollera uppgifterna och tryck sedan på Skicka i din e-postapp.";
    const link = document.createElement("a");
    link.href = mailto;
    link.textContent = "Öppna köpförfrågan i mejl";
    link.className = "button";
    status.append(message, link);
    submitButton.disabled = false;
    submitButton.textContent = "Försök skicka igen";
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const mailto = createMailto(formData);
    const payload = Object.fromEntries(formData.entries());

    submitButton.disabled = true;
    submitButton.textContent = "Skickar…";
    status.hidden = true;

    try {
      const response = await fetch("https://formsubmit.co/ajax/vetero.uf@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json().catch(() => null);
      if (!response.ok || !result || !(result.success === true || result.success === "true")) {
        throw new Error("Formulärtjänsten bekräftade inte mottagandet.");
      }

      window.location.assign(form.querySelector('[name="_next"]')?.value || "./tack.html");
    } catch (error) {
      showFallback(mailto);
    }
  });
}
