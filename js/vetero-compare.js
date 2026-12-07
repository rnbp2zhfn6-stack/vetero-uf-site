/* VeteRo – lättviktig och synkroniserad principillustration. */
(() => {
  "use strict";
  const root = document.querySelector("[data-vr-lab]");
  if (!root) return;

  const $ = selector => root.querySelector(selector);
  const $$ = selector => [...root.querySelectorAll(selector)];
  const NS = "http://www.w3.org/2000/svg";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const slider = $("[data-vr-angle]");
  const output = $("#vr-angle-output");
  const status = $("[data-vr-sim-status]");
  const grains = { plain: [], divided: [] };
  const rotors = [];
  let angle = 0;
  let targetAngle = 0;
  let frame = 0;
  let renderFrame = 0;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const seed = value => {
    const n = Math.sin(value * 127.1 + 19.19) * 43758.5453;
    return n - Math.floor(n);
  };

  function prepareSvg(svg) {
    const rotor = document.createElementNS(NS, "g");
    rotor.setAttribute("class", "vr-rotor");
    [...svg.childNodes].forEach(node => {
      if (!(node.nodeType === 1 && node.tagName.toLowerCase() === "defs")) {
        rotor.appendChild(node);
      }
    });
    svg.appendChild(rotor);
    svg.setAttribute("viewBox", "0 0 800 340");
    rotor.setAttribute("transform", "translate(0 60)");
    rotors.push(rotor);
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
    const columns = 6;
    const grainsPerCompartment = 8;
    const cellWidth = (right - left) / columns;

    for (let i = 0; i < columns * 2 * grainsPerCompartment; i += 1) {
      const a = seed(i + (type === "plain" ? 11 : 701));
      const b = seed(i + (type === "plain" ? 311 : 1101));
      const c = seed(i + (type === "plain" ? 611 : 1501));
      let minX;
      let maxX;
      let minY;
      let maxY;

      if (type === "divided") {
        const cell = Math.floor(i / grainsPerCompartment);
        const column = Math.floor(cell / 2);
        const row = cell % 2;
        minX = left + column * cellWidth + 9;
        maxX = left + (column + 1) * cellWidth - 9;
        minY = row === 0 ? top + 9 : middle + 9;
        maxY = row === 0 ? middle - 9 : bottom - 9;
      } else {
        minX = left + 8;
        maxX = right - 8;
        minY = top + 8;
        maxY = bottom - 8;
      }

      const x = minX + a * (maxX - minX);
      const y = minY + b * (maxY - minY);
      const ellipse = document.createElementNS(NS, "ellipse");
      const rotation = Math.round((b - 0.5) * 38);
      ellipse.setAttribute("class", "vr-kernel");
      ellipse.setAttribute("rx", (2.9 + c * 0.9).toFixed(2));
      ellipse.setAttribute("ry", (1.8 + a * 0.55).toFixed(2));
      ellipse.setAttribute("cx", x.toFixed(2));
      ellipse.setAttribute("cy", y.toFixed(2));
      ellipse.setAttribute("transform", `rotate(${rotation} ${x.toFixed(2)} ${y.toFixed(2)})`);
      fragment.appendChild(ellipse);
      entries.push({ node: ellipse, x, y, minX, maxX, minY, maxY, a, b, rotation });
    }

    group.replaceChildren(fragment);
    grains[type] = entries;
  }

  function render() {
    const progress = 1 - Math.pow(1 - clamp(Math.abs(angle) / 12, 0, 1), 1.25);
    const rightward = angle >= 0;

    ["plain", "divided"].forEach(type => {
      grains[type].forEach(grain => {
        let x = grain.x;
        let y = grain.y;

        if (type === "plain") {
          const edge = rightward ? 704 : 96;
          const pull = progress * 0.94;
          x += (edge + (grain.a - 0.5) * 52 - x) * pull;
          y += (110 + (grain.b - 0.5) * 43 - y) * pull;
        } else {
          const edge = rightward ? grain.maxX : grain.minX;
          const pull = progress * 0.52;
          x += (edge - x) * pull;
          y += (110 - y) * progress * 0.04;
        }

        const dx = clamp(x, grain.minX, grain.maxX) - grain.x;
        const dy = clamp(y, grain.minY, grain.maxY) - grain.y;
        grain.node.setAttribute(
          "transform",
          `translate(${dx.toFixed(2)} ${dy.toFixed(2)}) rotate(${grain.rotation} ${grain.x.toFixed(2)} ${grain.y.toFixed(2)})`
        );
      });
    });

    rotors.forEach(rotor => {
      rotor.setAttribute("transform", `translate(0 60) rotate(${angle} 400 110)`);
    });
  }

  function updateLabel(value) {
    if (output) output.textContent = `${value > 0 ? "+" : ""}${value}°`;
    if (slider) {
      const direction = value === 0 ? "plant" : value > 0 ? "höger sida nedåt" : "vänster sida nedåt";
      slider.setAttribute("aria-valuetext", `${Math.abs(value)} grader, ${direction}`);
    }
    if (status) {
      if (value === 0) {
        status.textContent = "Kuddarna ligger plant. Dra reglaget för att jämföra hur fyllningen rör sig.";
      } else {
        const direction = value > 0 ? "höger" : "vänster";
        status.textContent = `När kuddarna lutar åt ${direction} kan vetet i kudden utan fack samlas mot den lägre änden. VeteRos fack delar upp fyllningen och begränsar hur långt den kan förflyttas.`;
      }
    }
  }

  function tick() {
    const difference = targetAngle - angle;
    angle = Math.abs(difference) < 0.12 ? targetAngle : angle + difference * 0.24;
    render();
    if (Math.abs(targetAngle - angle) > 0.12) {
      frame = requestAnimationFrame(tick);
    } else {
      angle = targetAngle;
      render();
      frame = 0;
    }
  }

  function setTarget(value, instant = false) {
    targetAngle = clamp(Number(value) || 0, -12, 12);
    if (instant || reduceMotion) {
      cancelAnimationFrame(frame);
      frame = 0;
      if (renderFrame) cancelAnimationFrame(renderFrame);
      renderFrame = 0;
      angle = targetAngle;
      render();
    } else if (!frame) {
      frame = requestAnimationFrame(tick);
    }
    updateLabel(targetAngle);
  }

  function setFromSlider(value) {
    targetAngle = clamp(Number(value) || 0, -12, 12);
    cancelAnimationFrame(frame);
    frame = 0;
    angle = targetAngle;
    updateLabel(targetAngle);
    if (!renderFrame) {
      renderFrame = requestAnimationFrame(() => {
        renderFrame = 0;
        render();
      });
    }
  }

  $$("[data-vr-svg]").forEach(prepareSvg);
  createGrains($("[data-vr-grains='plain']"), "plain");
  createGrains($("[data-vr-grains='divided']"), "divided");
  slider?.addEventListener("input", () => setFromSlider(slider.value));
  $("[data-vr-reset]")?.addEventListener("click", () => {
    if (slider) slider.value = "0";
    setTarget(0, true);
  });
  setTarget(0, true);
})();
