(() => {
  const gallery = document.querySelector("[data-product-gallery]");
  if (!gallery) return;

  const main = gallery.querySelector("[data-product-main]");
  const imageButton = gallery.querySelector(".product-gallery-image-button");
  const thumbs = [...gallery.querySelectorAll("[data-gallery-index]")];
  const count = gallery.querySelector("[data-gallery-count]");
  const previous = gallery.querySelector("[data-gallery-prev]");
  const next = gallery.querySelector("[data-gallery-next]");
  const stage = gallery.querySelector(".product-gallery-stage");
  if (!main || !thumbs.length || !stage) return;

  const slides = [
    { src: "./assets/vetero-product-main.webp", alt: "VeteRo-vetekudde med knytband fotograferad i hemmiljö", width: 720, height: 1280 },
    { src: "./assets/vetero-innerkudde-detail.webp", alt: "Den svarta separata innerkudden med sydda fack", width: 320, height: 427 },
    { src: "./assets/vetero-knytband-detail.webp", alt: "VeteRo-örngott i ljust tyg med knytband", width: 400, height: 533 }
  ];
  let active = 0;
  let pointerStart = null;
  let suppressClick = false;

  function show(index) {
    active = (index + slides.length) % slides.length;
    main.src = slides[active].src;
    main.alt = slides[active].alt;
    main.width = slides[active].width;
    main.height = slides[active].height;
    thumbs.forEach((thumb, i) => {
      const selected = i === active;
      thumb.classList.toggle("is-active", selected);
      thumb.setAttribute("aria-pressed", String(selected));
    });
    if (count) count.textContent = (active + 1) + " / " + slides.length;
  }

  thumbs.forEach((thumb, index) => thumb.addEventListener("click", () => show(index)));
  previous?.addEventListener("click", () => show(active - 1));
  next?.addEventListener("click", () => show(active + 1));

  stage.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" || event.isPrimary === false) return;
    pointerStart = { x: event.clientX, y: event.clientY };
  }, { passive: true });

  stage.addEventListener("pointerup", event => {
    if (!pointerStart || event.pointerType === "mouse") return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
    show(active + (dx < 0 ? 1 : -1));
    suppressClick = true;
  }, { passive: true });

  stage.addEventListener("pointercancel", () => { pointerStart = null; }, { passive: true });

  imageButton?.addEventListener("click", event => {
    if (!suppressClick) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClick = false;
  }, true);

  imageButton?.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(active - 1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      show(active + 1);
    }
  });

  show(0);
})();
