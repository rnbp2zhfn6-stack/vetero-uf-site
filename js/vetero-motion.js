/* VeteRo – soft, one-time motion across the site. No external libraries. */
(() => {
  "use strict";

  const root = document.documentElement;
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (motionPreference.matches || !("IntersectionObserver" in window)) {
    return;
  }

  const targets = new Set();
  const addTarget = (node, delay = 0) => {
    if (!node || targets.has(node)) return;
    targets.add(node);
    node.classList.add("motion-reveal");
    node.style.setProperty("--motion-delay", Math.min(delay, 280) + "ms");
  };

  const addAll = (selector) => {
    document.querySelectorAll(selector).forEach(node => addTarget(node));
  };

  const stagger = (selector, step = 58) => {
    document.querySelectorAll(selector).forEach(group => {
      [...group.children].forEach((node, index) => addTarget(node, index * step));
    });
  };

  // Hero and main section introductions.
  stagger(".hero-copy > *", 64);
  [
    ".hero-product-photo",
    ".vr-lab-heading",
    ".vr-sim-controls",
    ".material-story-heading",
    ".material-story-link",
    ".partners-heading",
    ".partners-closing",
    ".about-intro .section-heading",
    ".team-photo",
    ".customer-reviews-heading",
    ".social-grid > div",
    ".contact-grid > div",
    ".product-intro-explainer-top > div",
    ".product-photo-gallery",
    ".product-explorer-intro",
    ".product-explorer-visual",
    ".product-explorer-panel",
    ".product-construction-figure",
    ".buy-panel",
    ".customer-reviews-heading",
    ".product-care-panel",
    ".product-details-section .detail-intro",
    ".product-material-block .detail-intro",
    ".product-faq-section .detail-intro",
    ".product-event-photo",
    ".product-final-cta-section .product-bottom-cta",
    ".legal-page .breadcrumbs",
    ".legal-page h1",
    ".legal-page .legal-intro",
    ".legal-page > .wrap > p",
    ".footer-brand-block",
    ".footer-main > .footer-links"
  ].forEach(addAll);

  // Small, coordinated entrances for repeated content.
  [
    [".vr-sim-grid", 62],
    [".material-story-steps", 62],
    [".partners-grid", 70],
    [".team-list", 56],
    [".customer-reviews-grid", 70],
    [".product-benefit-grid", 52],
    [".product-explorer-options", 42],
    [".product-construction-controls", 42],
    [".product-material-grid", 58],
    [".product-care-grid", 58],
    [".faq-list", 52],
    [".product-faq-list", 48],
    [".social-links", 65],
    [".footer-links", 34],
    [".thanks-inner", 64]
  ].forEach(([selector, step]) => stagger(selector + " > *", step));

  addAll(".faq-list > details, .product-faq-list > details, .legal-page .legal-section");

  // Add restrained pointer interactions only to genuine content cards.
  document.querySelectorAll(
    ".partner-card, .material-story-step, .team-person, .product-benefit, " +
    ".product-care-grid article, .customer-review-card, .vr-sim-card, " +
    ".product-explorer-options button, .product-construction-controls button"
  ).forEach(node => node.classList.add("motion-hover"));

  // Product photography gets a very small hover response on pointer devices.
  document.querySelectorAll(
    ".hero-product-photo img, .team-photo img, .product-gallery-stage img, " +
    ".product-explorer-image-frame img, .product-event-photo img"
  ).forEach(node => node.classList.add("motion-media"));

  if (!targets.size) return;
  root.classList.add("motion-ready");

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-motion-visible");
      observer.unobserve(entry.target);
    });
  }, {
    root: null,
    rootMargin: "0px 0px -7% 0px",
    threshold: 0.08
  });

  targets.forEach(node => observer.observe(node));

  // If the preference changes while the page is open, reveal everything immediately.
  const respectPreferenceChange = event => {
    if (!event.matches) return;
    observer.disconnect();
    root.classList.remove("motion-ready");
    targets.forEach(node => {
      node.classList.remove("motion-reveal");
      node.classList.add("is-motion-visible");
      node.style.removeProperty("--motion-delay");
    });
  };

  if (typeof motionPreference.addEventListener === "function") {
    motionPreference.addEventListener("change", respectPreferenceChange, { once: true });
  }
})();
