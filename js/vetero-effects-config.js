/* VeteRo – effekter som går att slå av var för sig. */
(function () {
  "use strict";

  const settings = {
    scrollStory: false,
    grainDemo: false,
    stickyPurchaseBar: true,
    stickyGallery: true,
    headerShrink: true,
    scrollProgress: true,
    faqMotion: true,
    scrollStoryPin: false,
    smoothScroll: false,
    deviceTilt: false
  };

  window.VETERO_EFFECTS = Object.freeze(settings);
  document.documentElement.classList.remove("no-js");
  document.documentElement.classList.add("js");
})();
