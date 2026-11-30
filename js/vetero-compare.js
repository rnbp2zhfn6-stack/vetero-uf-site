/* VeteRo – jämförelse av vetefyllning med och utan sydda fack. */
(() => {
  "use strict";
  const root = document.querySelector("[data-vr-lab]");
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const NS = "http://www.w3.org/2000/svg";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const slider = $("[data-vr-angle]");
  const output = $("#vr-angle-output");
  const status = $("[data-vr-sim-status]");
  const grains = { plain: [], divided: [] };
  const rotors = [];
  let animation = 0;
  let currentAngle = 0;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const seed = (v) => { const n = Math.sin(v * 127.1 + 19.19) * 43758.5453; return n - Math.floor(n); };

  function prepareSvg(svg) {
    const rotor = document.createElementNS(NS, "g");
    rotor.setAttribute("class", "vr-rotor");
    [...svg.childNodes].forEach((node) => {
      if (!(node.nodeType === 1 && node.tagName.toLowerCase() === "defs")) rotor.appendChild(node);
    });
    svg.appendChild(rotor);
    rotors.push({ svg, rotor });
  }

  function rotateSvg(svg, rotor, angle) {
    const rad = angle * Math.PI / 180, cx = 400, cy = 110;
    const points = [[0,0],[800,0],[800,220],[0,220]].map(([x,y]) => {
      const dx=x-cx, dy=y-cy;
      return [cx+dx*Math.cos(rad)-dy*Math.sin(rad), cy+dx*Math.sin(rad)+dy*Math.cos(rad)];
    });
    const xs=points.map(p=>p[0]), ys=points.map(p=>p[1]), pad=18;
    svg.setAttribute("viewBox", [Math.min(...xs)-pad,Math.min(...ys)-pad,Math.max(...xs)-Math.min(...xs)+pad*2,Math.max(...ys)-Math.min(...ys)+pad*2].join(" "));
    rotor.setAttribute("transform", "rotate("+angle+" 400 110)");
  }

  function createGrains(group, type) {
    if (!group) return;
    const fragment=document.createDocumentFragment(), entries=[];
    const left=64,right=736,top=36,mid=110,bottom=184,cols=8,perCell=16;
    const cellW=(right-left)/cols;
    for(let i=0;i<cols*2*perCell;i++){
      const a=seed(i+(type==="plain"?11:701)), b=seed(i+(type==="plain"?311:1101)), c=seed(i+(type==="plain"?611:1501));
      let minX,maxX,minY,maxY;
      if(type==="divided"){
        const cell=Math.floor(i/perCell), col=Math.floor(cell/2), row=cell%2;
        minX=left+col*cellW+9; maxX=left+(col+1)*cellW-9;
        minY=row===0?top+9:mid+9; maxY=row===0?mid-9:bottom-9;
      } else { minX=left+8; maxX=right-8; minY=top+8; maxY=bottom-8; }
      const x=minX+a*(maxX-minX), y=minY+b*(maxY-minY);
      const el=document.createElementNS(NS,"ellipse");
      el.setAttribute("class","vr-kernel");
      el.setAttribute("rx",(2.7+c*.85).toFixed(2)); el.setAttribute("ry",(1.6+a*.55).toFixed(2));
      el.setAttribute("cx",x.toFixed(2)); el.setAttribute("cy",y.toFixed(2));
      el.setAttribute("transform","rotate("+Math.round((b-.5)*38)+" "+x.toFixed(2)+" "+y.toFixed(2)+")");
      fragment.appendChild(el);
      entries.push({node:el,x,y,currentX:x,currentY:y,minX,maxX,minY,maxY,a,b});
    }
    group.replaceChildren(fragment); grains[type]=entries;
  }

  function destination(type, grain, angle, chaos) {
    const progress=Math.abs(angle)/40;
    if(type==="plain"){
      const end=angle>=0?704:96;
      const pull=clamp(progress*(chaos?.98:.94),0,.97);
      return {
        x:clamp(grain.x+(end+(grain.a-.5)*52-grain.x)*pull,grain.minX,grain.maxX),
        y:clamp(grain.y+(110+(grain.b-.5)*43-grain.y)*pull,grain.minY,grain.maxY)
      };
    }
    const edge=angle>=0?grain.maxX:grain.minX;
    const pull=progress*(chaos?.64:.52);
    return {
      x:clamp(grain.x+(edge-grain.x)*pull,grain.minX,grain.maxX),
      y:clamp(grain.y+(110-grain.y)*progress*.04,grain.minY,grain.maxY)
    };
  }

  function setGrain(grain,x,y){
    grain.currentX=x; grain.currentY=y;
    grain.node.setAttribute("cx",x.toFixed(2)); grain.node.setAttribute("cy",y.toFixed(2));
  }

  function animateTo(angle, chaos=false) {
    cancelAnimationFrame(animation);
    const starts={plain:grains.plain.map(g=>[g.currentX,g.currentY]),divided:grains.divided.map(g=>[g.currentX,g.currentY])};
    const targets={plain:[],divided:[]};
    for(const type of ["plain","divided"]) grains[type].forEach(g=>targets[type].push(destination(type,g,angle,chaos)));
    const fromAngle=currentAngle, duration=reduceMotion?0:(chaos?680:180), start=performance.now();
    const frame=(now)=>{
      const raw=duration?clamp((now-start)/duration,0,1):1, t=1-Math.pow(1-raw,3);
      for(const type of ["plain","divided"]) grains[type].forEach((g,i)=>{
        const [sx,sy]=starts[type][i], target=targets[type][i];
        setGrain(g,sx+(target.x-sx)*t,sy+(target.y-sy)*t);
      });
      const angleNow=fromAngle+(angle-fromAngle)*t;
      rotors.forEach(({svg,rotor})=>rotateSvg(svg,rotor,angleNow));
      if(raw<1) animation=requestAnimationFrame(frame);
      else currentAngle=angle;
    };
    animation=requestAnimationFrame(frame);
  }

  function updateLabel(angle) {
    if(output) output.textContent=(angle>0?"+":"")+angle+"°";
    if(slider) slider.setAttribute("aria-valuetext",angle===0?"0 grader, plant":Math.abs(angle)+" grader åt "+(angle>0?"höger":"vänster"));
    if(status){
      if(angle===0) status.textContent="Dra reglaget för att jämföra.";
      else status.textContent="Den "+(angle>0?"högra":"vänstra")+" änden är lägst. Utan fack samlas mer vete där. VeteRos håller fyllningen uppdelad.";
    }
  }

  $$("[data-vr-svg]").forEach(prepareSvg);
  createGrains($("[data-vr-grains='plain']"),"plain");
  createGrains($("[data-vr-grains='divided']"),"divided");
  slider?.addEventListener("input",()=>{
    root.classList.remove("is-shaking");
    const angle=clamp(Number(slider.value)||0,-40,40);
    animateTo(angle); updateLabel(angle);
  });
  $("[data-vr-reset]")?.addEventListener("click",()=>{
    if(slider) slider.value="0";
    root.classList.remove("is-shaking");
    animateTo(0); updateLabel(0);
  });
  $("[data-vr-shake]")?.addEventListener("click",()=>{
    const angle=35;
    if(slider) slider.value=String(angle);
    root.classList.remove("is-shaking");
    if(!reduceMotion){ void root.offsetWidth; root.classList.add("is-shaking"); }
    animateTo(angle,true); updateLabel(angle);
    if(status) status.textContent="Se skillnaden: vetet samlas i ena änden utan fack, men hålls uppdelat i VeteRo.";
    window.setTimeout(()=>root.classList.remove("is-shaking"),700);
  });
  animateTo(0); updateLabel(0);
})();