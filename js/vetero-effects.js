/* VeteRo – små, fristående förbättringar utan externa bibliotek. */
const effects = window.VETERO_EFFECTS || {};
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isEnabled = name => effects[name] !== false;

if (!isEnabled("grainDemo")) {
  document.querySelector("[data-grain-demo]")?.classList.add("is-static");
}

if (isEnabled("stickyGallery")) document.documentElement.classList.add("effects-sticky-gallery");
if (isEnabled("faqMotion") && !reduceMotion) document.documentElement.classList.add("effects-faq-motion");

/* 2. Scroll-historien använder vanligt dokumentflöde och en sticky bildpanel.
   Ingen scroll-låsning, snap eller horisontell scrolltvingning. */
if (isEnabled("scrollStory")) {
  const story = document.querySelector("[data-material-story]");
  const steps = story ? [...story.querySelectorAll("[data-story-step]")] : [];
  const links = story ? [...story.querySelectorAll("[data-story-link]")] : [];
  const images = story ? [...story.querySelectorAll("[data-material-story-image]")] : [];
  const currentLabel = story?.querySelector("[data-material-story-current]");
  const progress = story?.querySelector("[data-material-story-progress]");

  if (steps.length && "IntersectionObserver" in window) {
    const activate = step => {
      const index = steps.indexOf(step);
      if (index < 0) return;
      const key = step.dataset.materialStoryStep;

      links.forEach(link => {
        if (link.getAttribute("href") === "#" + step.id) {
          link.setAttribute("aria-current", "step");
        } else {
          link.removeAttribute("aria-current");
        }
      });

      images.forEach(image => {
        const active = image.dataset.materialStoryImage === key;
        image.hidden = !active;
        image.classList.toggle("is-active", active);
        image.setAttribute("aria-hidden", String(!active));
      });

      if (currentLabel) currentLabel.textContent = String(index + 1).padStart(2, "0");
      if (progress) progress.style.width = ((index + 1) / steps.length * 100) + "%";
      story.dataset.activeStory = key;
    };

    links.forEach(link => {
      link.addEventListener("click", () => {
        const target = steps.find(step => "#" + step.id === link.getAttribute("href"));
        if (target) activate(target);
      });
    });

    const observer = new IntersectionObserver(entries => {
      const current = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (current) activate(current.target);
    }, { threshold: [0.2, 0.35, 0.5, 0.65], rootMargin: "-18% 0px -32% 0px" });

    steps.forEach(step => observer.observe(step));
  }
}

/* 3. Kornillustration – 2 × 6 fack i innerkudden.
   Det här är en tydlig principskiss, inte en fysiksimulering eller ett mått på varje söm. */
if (isEnabled("grainDemo")) {
  const demo = document.querySelector("[data-grain-demo]");

  if (demo) {
    const slider = demo.querySelector("[data-grain-tilt]");
    const plainGroup = demo.querySelector("[data-grains='plain']");
    const dividedGroup = demo.querySelector("[data-grains='divided']");
    const plainSvg = demo.querySelector("[data-grain-svg='plain']");
    const dividedSvg = demo.querySelector("[data-grain-svg='divided']");
    const reset = demo.querySelector("[data-grain-reset]");
    const status = demo.querySelector("[data-grain-status]");
    const angleOutput = demo.querySelector("[data-grain-angle]");
    const namespace = "http://www.w3.org/2000/svg";
    const particles = { plain: [], divided: [] };
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

    function makeGrains(group, type) {
      if (!group) return;
      const fragment = document.createDocumentFragment();
      const createdParticles = [];
      const left = 14;
      const right = 626;
      const top = 18;
      const middle = 90;
      const bottom = 162;
      const columns = 6;
      const grainsPerCompartment = 8;
      const count = columns * 2 * grainsPerCompartment;

      for (let i = 0; i < count; i += 1) {
        const seedA = ((i * 37 + 17) % 97) / 97;
        const seedB = ((i * 53 + 29) % 89) / 89;
        let baseX;
        let baseY;
        let minX;
        let maxX;
        let minY;
        let maxY;

        if (type === "divided") {
          const compartment = Math.floor(i / grainsPerCompartment);
          const column = Math.floor(compartment / 2);
          const row = compartment % 2;
          const cellWidth = (right - left) / columns;
          minX = left + column * cellWidth + 9;
          maxX = left + (column + 1) * cellWidth - 9;
          minY = row === 0 ? top + 10 : middle + 8;
          maxY = row === 0 ? middle - 8 : bottom - 10;
          baseX = minX + 6 + seedA * Math.max(6, maxX - minX - 12);
          baseY = minY + 5 + seedB * Math.max(6, maxY - minY - 10);
        } else {
          minX = left + 10;
          maxX = right - 10;
          minY = top + 10;
          maxY = bottom - 10;
          baseX = minX + seedA * (maxX - minX);
          baseY = minY + seedB * (maxY - minY);
        }

        const circle = document.createElementNS(namespace, "circle");
        circle.setAttribute("cx", String(baseX));
        circle.setAttribute("cy", String(baseY));
        circle.setAttribute("r", String(4 + (i % 3) * 0.45));
        circle.setAttribute("fill", i % 3 === 0 ? "#b88a4e" : "#d3b47d");
        circle.setAttribute("stroke", "#785c38");
        circle.setAttribute("stroke-width", "0.8");
        fragment.appendChild(circle);

        createdParticles.push({
          node: circle,
          x: baseX,
          y: baseY,
          minX,
          maxX,
          minY,
          maxY,
          seedA,
          seedB
        });
      }

      group.replaceChildren(fragment);
      particles[type] = createdParticles;
    }

    function setTilt(rawValue) {
      const value = clamp(Number(rawValue) || 0, -100, 100);
      const progress = Math.abs(value) / 100;
      const angle = value * 0.30;
      const toRight = value >= 0;
      const targetX = toRight ? 586 : 54;

      particles.plain.forEach(particle => {
        const x = particle.x + (targetX - particle.x) * progress * 0.88;
        const y = 90 + (particle.y - 90) * (1 - progress * 0.72);
        const smallScatter = (particle.seedB - 0.5) * 18 * progress;
        particle.node.setAttribute("cx", String(clamp(x + (particle.seedA - 0.5) * 18 * progress, 32, 608)));
        particle.node.setAttribute("cy", String(clamp(y + smallScatter, 34, 146)));
      });

      particles.divided.forEach(particle => {
        const edge = toRight ? particle.maxX : particle.minX;
        const x = particle.x + (edge - particle.x) * progress * 0.78;
        const y = particle.y + (particle.maxY - particle.y) * progress * 0.12;
        particle.node.setAttribute("cx", String(clamp(x, particle.minX, particle.maxX)));
        particle.node.setAttribute("cy", String(clamp(y, particle.minY, particle.maxY)));
      });

      if (plainSvg) plainSvg.style.setProperty("--grain-angle", angle + "deg");
      if (dividedSvg) dividedSvg.style.setProperty("--grain-angle", angle + "deg");
      if (angleOutput) angleOutput.textContent = (angle > 0 ? "+" : "") + Math.round(angle) + "°";
      if (slider) slider.setAttribute("aria-valuetext", value === 0
        ? "Kuddarna ligger plant."
        : "Båda kuddarna lutar " + Math.abs(Math.round(angle)) + " grader åt " + (toRight ? "höger" : "vänster") + ".");
      const countSide = type => {
        const grains = particles[type];
        const left = grains.filter(particle => Number(particle.node.getAttribute("cx")) < 320).length;
        const percent = Math.round(left / Math.max(1, grains.length) * 100);
        return "Vänster " + percent + "% · Höger " + (100 - percent) + "%";
      };
      demo.querySelector('[data-grain-meter="plain"]')?.replaceChildren(document.createTextNode(countSide("plain")));
      demo.querySelector('[data-grain-meter="divided"]')?.replaceChildren(document.createTextNode(countSide("divided")));
      if (status) {
        status.textContent = value === 0
          ? "Kuddarna ligger plant. Dra reglaget åt vänster eller höger för att jämföra."
          : "Kuddarna lutar " + Math.abs(Math.round(angle)) + "° åt " + (toRight ? "höger" : "vänster") + ". Jämför hur vetet samlas i den öppna kudden medan det stannar i de separata facken.";
      }
    }

    makeGrains(plainGroup, "plain");
    makeGrains(dividedGroup, "divided");
    slider?.addEventListener("input", () => setTilt(slider.value));
    reset?.addEventListener("click", () => {
      if (slider) slider.value = "0";
      setTilt(0);
    });
    setTilt(slider?.value || 0);
  }
}

/* 4. Mobilens köpfält visas först efter att ordinarie köpknapp passerats.
   Det döljs när köpknappen eller sidfoten är synlig. */
if (isEnabled("stickyPurchaseBar") && "IntersectionObserver" in window) {
  const bar = document.querySelector("[data-mobile-buy-bar]");
  const buyButton = document.querySelector(".buy-button");
  const footer = document.querySelector(".site-footer");

  if (bar && buyButton && footer && window.matchMedia("(max-width: 760px)").matches) {
    let buyVisible = false;
    let footerVisible = false;

    const updateBar = () => {
      const passedButton = buyButton.getBoundingClientRect().bottom < 0;
      const shouldShow = passedButton && !buyVisible && !footerVisible;
      bar.hidden = !shouldShow;
      document.body.classList.toggle("has-mobile-buy-bar", shouldShow);
    };

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.target === buyButton) buyVisible = entry.isIntersecting;
        if (entry.target === footer) footerVisible = entry.isIntersecting;
      });
      updateBar();
    }, { threshold: 0.05 });

    observer.observe(buyButton);
    observer.observe(footer);
    window.addEventListener("scroll", updateBar, { passive: true });
    window.addEventListener("resize", updateBar);
    updateBar();
  }
}

/* 5. Sidans läsprogress. */
if (isEnabled("scrollProgress")) {
  const progress = document.querySelector("[data-page-progress]");

  if (progress) {
    const supportsNativeTimeline = window.CSS &&
      typeof window.CSS.supports === "function" &&
      window.CSS.supports("animation-timeline: scroll(root block)");

    if (supportsNativeTimeline) {
      document.documentElement.classList.add("native-scroll-progress");
    } else {
      let scheduled = false;
      const updateProgress = () => {
        const root = document.documentElement;
        const max = root.scrollHeight - window.innerHeight;
        const amount = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
        progress.style.transform = "scaleX(" + amount + ")";
        scheduled = false;
      };

      const schedule = () => {
        if (scheduled) return;
        scheduled = true;
        window.requestAnimationFrame(updateProgress);
      };

      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      updateProgress();
    }
  }
}
