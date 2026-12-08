(() => {
  const gallery = document.querySelector("[data-product-gallery]");
  if (!gallery) return;

  const main = gallery.querySelector("[data-product-main]");
  const thumbs = [...gallery.querySelectorAll("[data-gallery-index]")];
  const count = gallery.querySelector("[data-gallery-count]");
  const previous = gallery.querySelector("[data-gallery-prev]");
  const next = gallery.querySelector("[data-gallery-next]");
  if (!main || !thumbs.length) return;

  const slides = [
    {
      src: "./assets/vetero-product-main.webp",
      alt: "VeteRo-vetekudde med knytband fotograferad i hemmiljö"
    },
    {
      src: "./assets/vetero-innerkudde-detail.webp",
      alt: "Den svarta separata innerkudden med sydda fack"
    },
    {
      src: "./assets/vetero-knytband-detail.webp",
      alt: "VeteRo-örngott i ljust tyg med knytband"
    }
  ];
  let active = 0;
  let startX = null;

  function show(index) {
    active = (index + slides.length) % slides.length;
    main.src = slides[active].src;
    main.alt = slides[active].alt;
    thumbs.forEach((thumb, i) => {
      const selected = i === active;
      thumb.classList.toggle("is-active", selected);
      thumb.setAttribute("aria-pressed", String(selected));
    });
    if (count) count.textContent = (active + 1) + " / " + slides.length;
  }

  thumbs.forEach((thumb, index) => {
    thumb.addEventListener("click", () => show(index));
  });
  previous?.addEventListener("click", () => show(active - 1));
  next?.addEventListener("click", () => show(active + 1));

  const stage = gallery.querySelector(".product-gallery-stage");
  stage?.addEventListener("touchstart", event => {
    startX = event.changedTouches[0]?.clientX ?? null;
  }, { passive: true });
  stage?.addEventListener("touchend", event => {
    if (startX === null) return;
    const delta = event.changedTouches[0].clientX - startX;
    if (Math.abs(delta) > 45) show(active + (delta < 0 ? 1 : -1));
    startX = null;
  }, { passive: true });

  stage?.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") show(active - 1);
    if (event.key === "ArrowRight") show(active + 1);
  });

  show(0);
})();
