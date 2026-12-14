/* VeteRo product explorer — genuine photos and accessible controls. */
(() => {
  "use strict";
  const root = document.querySelector("[data-product-explorer]");
  if (!root) return;
  const image = root.querySelector("[data-explorer-image]");
  const frame = root.querySelector("[data-explorer-frame]");
  const point = root.querySelector("[data-explorer-point]");
  const zoom = root.querySelector("[data-explorer-zoom]");
  const options = root.querySelector("[data-explorer-options]");
  const caption = root.querySelector("[data-explorer-caption]");
  const number = root.querySelector("[data-explorer-number]");
  const title = root.querySelector("[data-explorer-title]");
  const lede = root.querySelector("[data-explorer-lede]");
  const description = root.querySelector("[data-explorer-description]");
  const buttons = [...root.querySelectorAll("[data-explorer-detail]")];

  const details = {
    fabric: {
      number:"01 / 06", title:"Örngott av restmaterial",
      lede:"Yttertyget sys och färdigställs i Ulricehamn.",
      description:"Örngotten sys av restmaterial från flera företag. Vilka textilier som finns tillgängliga kan variera, så tyg och mönster kan skilja sig mellan olika kuddar.",
      image:"./assets/vetero-product-main.webp", alt:"VeteRo-vetekudde med knytband i två olika yttertyger, fotograferad i hemmiljö",
      width:720,height:1280,x:"68%",y:"70%",caption:"Originalfoto av VeteRos örngott. Tyger och mönster kan variera."
    },
    inner: {
      number:"02 / 06",title:"En separat innerkudde",
      lede:"Innerkudden kommer från Andersson & Hjalmarsson.",
      description:"Innerkudden ligger separat inuti örngottet och kan tas ut. Det är innerkudden som innehåller vetefyllningen.",
      image:"./assets/vetero-innerkudde-detail.webp",alt:"VeteRos svarta separata innerkudde fotograferad uppifrån",
      width:320,height:427,x:"50%",y:"57%",caption:"Originalfoto av den separata innerkudden."
    },
    compartments: {
      number:"03 / 06",title:"Två rader med sex fack",
      lede:"Innerkudden har exakt 2 × 6 sydda fack.",
      description:"Innerkudden är indelad i 2 × 6 sydda fack. De tolv facken delar upp vetet i mindre avdelningar och begränsar hur mycket det kan förflytta sig längs kudden.",
      image:"./assets/vetero-innerkudde-detail.webp",alt:"Närbild av VeteRos innerkudde där de sydda facken syns",
      width:320,height:427,x:"50%",y:"39%",caption:"Originalfoto som visar innerkuddens sydda indelning."
    },
    ties: {
      number:"04 / 06",title:"Knytband i båda ändar",
      lede:"Band sitter vid båda kortsidorna.",
      description:"Knytbanden gör att vetekudden kan fästas där den används. Formen och placeringen visas på VeteRos egna produktbilder.",
      image:"./assets/vetero-knytband-detail.webp",alt:"VeteRo-örngott med tygband knutna vid kortsidan",
      width:400,height:533,x:"50%",y:"51%",caption:"Originalfoto av knytbanden på örngottet."
    },
    dimensions: {
      number:"05 / 06",title:"15 × 60 centimeter",
      lede:"En långsmal vetekudde.",
      description:"VeteRo mäter 15 cm på bredden och 60 cm på längden. Måttskissen och förhållandet visas också i produktinformationen.",
      image:"./assets/vetero-product-main.webp",alt:"VeteRo-vetekudde fotograferad i hemmiljö",
      width:720,height:1280,x:"36%",y:"45%",caption:"Originalfoto. Se även den separata måttskissen längre upp."
    },
    care: {
      number:"06 / 06",title:"Så sköter du delarna",
      lede:"Ta ut innerkudden innan du tvättar eller värmer.",
      description:"Örngottet kan tvättas i 40 °C enligt bruksanvisningen. Innerkudden innehåller vete och ska inte tvättas eller blötas. Ta ut den före uppvärmning och följ alltid den medföljande bruksanvisningen.",
      image:"./assets/vetero-product-main.webp",alt:"VeteRo-vetekudde med avtagbart yttertyg",
      width:720,height:1280,x:"70%",y:"82%",caption:"Yttertyget och innerkudden är två separata delar."
    }
  };

  function showDetail(key) {
    const detail = details[key];
    if (!detail || !image || !frame || !point || !options) return;
    frame.classList.add("is-changing");
    image.onerror = () => {
      frame.classList.add("has-image-error");
      point.hidden = true;
      if (zoom) zoom.hidden = true;
      if (caption) caption.textContent = "Bilden kunde inte visas. Produktinformationen finns kvar i texten.";
    };
    image.onload = () => frame.classList.remove("has-image-error");
    image.src = detail.image;
    image.alt = detail.alt;
    image.width = detail.width;
    image.height = detail.height;
    frame.style.setProperty("--explorer-aspect",String(detail.width / detail.height));
    point.style.setProperty("--point-x",detail.x);
    point.style.setProperty("--point-y",detail.y);
    point.textContent = detail.number.slice(0,2);
    point.setAttribute("aria-label",detail.number.slice(0,2) + ". Visa detalj: " + detail.title);
    point.hidden = false;
    if (zoom) zoom.hidden = false;
    if (caption) caption.textContent = detail.caption;
    if (number) number.textContent = detail.number;
    if (title) title.textContent = detail.title;
    if (lede) lede.textContent = detail.lede;
    if (description) description.textContent = detail.description;
    buttons.forEach(button => {
      const selected = button.dataset.explorerDetail === key;
      button.setAttribute("aria-pressed",String(selected));
      button.classList.toggle("is-active",selected);
    });
    root.dataset.activeDetail = key;
    requestAnimationFrame(() => frame.classList.remove("is-changing"));
  }
  if (image && frame && point && options && buttons.length === 6) {
    options.hidden = false;
    point.hidden = false;
    if (zoom) zoom.hidden = false;
    buttons.forEach(button => button.addEventListener("click",() => showDetail(button.dataset.explorerDetail)));
    point.addEventListener("click",() => showDetail(root.dataset.activeDetail || "fabric"));
    showDetail("fabric");
    root.classList.add("is-ready");
  }

  const construction = document.querySelector("[data-construction-visual]");
  if (construction) {
    const controls = construction.querySelector("[data-construction-controls]");
    const layerButtons = [...construction.querySelectorAll("[data-construction-layer-button]")];
    const layers = [...construction.querySelectorAll("[data-construction-visual-layer]")];
    const status = construction.querySelector("[data-construction-status]");
    if (controls && layerButtons.length === 3 && layers.length === 3) {
      controls.hidden = false;
      function selectLayer(key) {
        const next = construction.dataset.selectedLayer === key ? "" : key;
        if (next) construction.dataset.selectedLayer = next;
        else delete construction.dataset.selectedLayer;
        layerButtons.forEach(button => button.setAttribute("aria-pressed",String(button.dataset.constructionLayerButton === next)));
        layers.forEach(layer => {
          const selected = Boolean(next) && layer.dataset.constructionVisualLayer === next;
          layer.classList.toggle("is-highlighted",selected);
          layer.classList.toggle("is-muted",Boolean(next) && !selected);
        });
        const labels = {
          cover:"Örngottet visas som det yttre lagret runt innerkudden.",
          inner:"Innerkudden visas separat innanför örngottet.",
          compartments:"De tolv sydda facken visas: två rader med sex fack i varje."
        };
        if (status) status.textContent = next ? labels[next] : "Alla lager visas samtidigt: örngott, separat innerkudde och två rader med sex fack.";
      }
      layerButtons.forEach(button => button.addEventListener("click",() => selectLayer(button.dataset.constructionLayerButton)));
    }
  }
})();
