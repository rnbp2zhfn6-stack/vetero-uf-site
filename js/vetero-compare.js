/* VeteRo – enkel jämförelse av vetefyllning med och utan sydda fack. */
(() => {
  "use strict";

  const root = document.querySelector("[data-vr-lab]");
  if (!root) return;

  const $ = (selector, scope = root) => scope.querySelector(selector);
  const $$ = (selector, scope = root) => [...scope.querySelectorAll(selector)];
  const svgNS = "http://www.w3.org/2000/svg";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const angleInput = $("[data-vr-angle]");
  const angleOutput = $("#vr-angle-output");
  const status = $("[data-vr-sim-status]");
  const grains = { plain: [], divided: [] };
  const rotors = new Map();

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const seed = (value) => {
    const n = Math.sin(value * 127.1 + 19.19) * 43758.5453;
    return n - Math.floor(n);
  };

  /* Move the drawing into its own group. The SVG viewBox can then grow around
     the rotated pillow instead of cropping the ends of the cushion and ties. */
  function prepareSvg(svg) {
    const rotor = document.createElementNS(svgNS, "g");
    rotor.setAttribute("class", "vr-rotor");

    [...svg.childNodes].forEach((node) => {
      if (node.nodeType === 1 && node.tagName.toLowerCase() === "defs") return;
      rotor.appendChild(node);
    });

    svg.appendChild(rotor);
    rotors.set(svg.dataset.vrSvg, { svg, rotor });
  }

  function rotateSvg(svg, angle) {
    const radians = angle * Math.PI / 180;
    const centerX = 400;
    const centerY = 110;
    const corners = [
      [0, 0],
      [800, 0],
      [800, 220],
      [0, 220]
    ].map(([x, y]) => {
      const dx = x - centerX;
      const dy = y - centerY;
      return [
        centerX + dx * Math.cos(radians) - dy * Math.sin(radians),
        centerY + dx * Math.sin(radians) + dy * Math.cos(radians)
      ];
    });

    const xs = corners.map((point) => point[0]);
    const ys = corners.map((point) => point[1]);
    const padding = 12;
    const minX = Math.min(...xs) - padding;
    const minY = Math.min(...ys) - padding;
    const width = Math.max(...xs) - Math.min(...xs) + padding * 2;
    const height = Math.max(...ys) - Math.min(...ys) + padding * 2;

    svg.setAttribute("viewBox", [minX, minY, width, height].join(" "));
    const parts = rotors.get(svg.dataset.vrSvg);
    if (parts) parts.rotor.setAttribute("transform", "rotate(" + angle + " 400 110)");
  }

  function createGrains(group, type) {
    if (!group) return;

    const fragment = document.createDocumentFragment();
    const entries = [];
    const left = 64;
    const right = 736;
    const top = 36;
    const middle = 110;
    const bottom = 184;
    const columns = 8;
    const grainsPerCell = 16;
    const count = columns * 2 * grainsPerCell;
    const cellWidth = (right - left) / columns;

    for (let i = 0; i < count; i += 1) {
      const a = seed(i + (type === "plain" ? 11 : 701));
      const b = seed(i + (type === "plain" ? 311 : 1101));
      const c = seed(i + (type === "plain" ? 611 : 1501));
      let minX;
      let maxX;
      let minY;
      let maxY;
      let column = -1;
      let row = -1;

      if (type === "divided") {
        const cell = Math.floor(i / grainsPerCell);
        column = Math.floor(cell / 2);
        row = cell % 2;
        minX = left + column * cellWidth + 8;
        maxX = left + (column + 1) * cellWidth - 8;
        minY = row === 0 ? top + 8 : middle + 8;
        maxY = row === 0 ? middle - 8 : bottom - 8;
      } else {
        minX = left + 9;
        maxX = right - 9;
        minY = top + 9;
        maxY = bottom - 9;
      }

      const x = minX + a * (maxX - minX);
      const y = minY + b * (maxY - minY);
      const grain = document.createElementNS(svgNS, "ellipse");
      grain.setAttribute("class", "vr-kernel");
      grain.setAttribute("cx", x.toFixed(2));
      grain.setAttribute("cy", y.toFixed(2));
      grain.setAttribute("rx", (3 + c * 1.1).toFixed(2));
      grain.setAttribute("ry", (1.9 + a * 0.8).toFixed(2));
      grain.setAttribute("transform", "rotate(" + Math.round((b - .5) * 42) + " " + x.toFixed(2) + " " + y.toFixed(2) + ")");
      fragment.appendChild(grain);
      entries.push({ node: grain, x, y, minX, maxX, minY, maxY, a, b, column, row });
    }

    group.replaceChildren(fragment);
    grains[type] = entries;
  }

  function movePlain(angle, shake = false) {
    const progress = Math.abs(angle) / 40;
    const lowEnd = angle >= 0 ? 705 : 95;

    grains.plain.forEach((grain, index) => {
      const pull = clamp(progress * (shake ? .96 : .9), 0, .94);
      const targetX = lowEnd + (grain.a - .5) * 66;
      const targetY = 110 + (grain.b - .5) * 58;
      const wobble = shake && !reduceMotion ? Math.sin(index * 1.7) * 3 : 0;
      const x = grain.x + (targetX - grain.x) * pull + wobble;
      const y = grain.y + (targetY - grain.y) * pull;

      grain.node.setAttribute("cx", clamp(x, grain.minX, grain.maxX).toFixed(2));
      grain.node.setAttribute("cy", clamp(y, grain.minY, grain.maxY).toFixed(2));
    });
  }

  function moveDivided(angle, shake = false) {
    const progress = Math.abs(angle) / 40;
    const towardRight = angle >= 0;

    grains.divided.forEach((grain, index) => {
      const edge = towardRight ? grain.maxX : grain.minX;
      const pull = progress * (shake ? .58 : .42);
      const wobble = shake && !reduceMotion ? Math.sin(index * 1.3) * .8 : 0;
      const x = grain.x + (edge - grain.x) * pull + wobble;
      const y = grain.y + (110 - grain.y) * progress * .06;

      grain.node.setAttribute("cx", clamp(x, grain.minX, grain.maxX).toFixed(2));
      grain.node.setAttribute("cy", clamp(y, grain.minY, grain.maxY).toFixed(2));
    });
  }

  function applyAngle(value, shake = false) {
    const angle = clamp(Number(value) || 0, -40, 40);
    movePlain(angle, shake);
    moveDivided(angle, shake);

    rotors.forEach(({ svg }) => rotateSvg(svg, angle));

    if (angleOutput) angleOutput.textContent = (angle > 0 ? "+" : "") + angle + "°";
    if (angleInput) {
      angleInput.setAttribute(
        "aria-valuetext",
        angle === 0 ? "0 grader, plant" : Math.abs(angle) + " grader åt " + (angle > 0 ? "höger" : "vänster")
      );
    }

    if (status) {
      if (angle === 0) {
        status.textContent = "Redo? Dra reglaget eller kör kornkaos.";
      } else {
        const lowerEnd = angle > 0 ? "höger" : "vänster";
        status.textContent = Math.abs(angle) >= 30
          ? "Kornkaos! Den " + lowerEnd + "a änden är lägst. Utan fack samlas vetet där, medan VeteRos håller fyllningen uppdelad."
          : "Den " + lowerEnd + "a änden är lägst. Se hur vetet rör sig i de två kuddarna.";
      }
    }
  }

  $$("[data-vr-svg]").forEach(prepareSvg);
  createGrains($("[data-vr-grains='plain']"), "plain");
  createGrains($("[data-vr-grains='divided']"), "divided");

  angleInput?.addEventListener("input", () => {
    root.classList.remove("is-shaking");
    applyAngle(angleInput.value);
  });

  $("[data-vr-reset]")?.addEventListener("click", () => {
    if (angleInput) angleInput.value = "0";
    root.classList.remove("is-shaking");
    applyAngle(0);
  });

  $("[data-vr-shake]")?.addEventListener("click", () => {
    const testAngle = 35;
    if (angleInput) angleInput.value = String(testAngle);
    root.classList.remove("is-shaking");
    void root.offsetWidth;
    if (!reduceMotion) root.classList.add("is-shaking");
    applyAngle(testAngle, true);
    if (status) status.textContent = "Kornkaos! Se hur vetet samlas utan fack och hur VeteRos håller det uppdelat.";
    window.setTimeout(() => root.classList.remove("is-shaking"), 520);
  });

  applyAngle(0);
})();