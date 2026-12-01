/* VeteRo – stabil, synkroniserad jämförelse av vetefyllning. */
(() => {
  "use strict";
  const root=document.querySelector("[data-vr-lab]");
  if(!root) return;
  const $=s=>root.querySelector(s), $$=s=>[...root.querySelectorAll(s)];
  const NS="http://www.w3.org/2000/svg";
  const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const slider=$("[data-vr-angle]"), output=$("#vr-angle-output"), status=$("[data-vr-sim-status]");
  const grains={plain:[],divided:[]}, rotors=[];
  let angle=0, targetAngle=0, frame=0, renderFrame=0, chaos=false;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const seed=v=>{const n=Math.sin(v*127.1+19.19)*43758.5453;return n-Math.floor(n);};

  function prepareSvg(svg){
    const rotor=document.createElementNS(NS,"g");
    rotor.setAttribute("class","vr-rotor");
    [...svg.childNodes].forEach(node=>{
      if(!(node.nodeType===1&&node.tagName.toLowerCase()==="defs")) rotor.appendChild(node);
    });
    svg.appendChild(rotor);
    // A fixed viewBox prevents the SVG's aspect ratio changing while it tilts.
    svg.setAttribute("viewBox","0 0 800 340");
    rotor.setAttribute("transform","translate(0 60)");
    rotors.push(rotor);
  }

  function createGrains(group,type){
    if(!group) return;
    const frag=document.createDocumentFragment(), entries=[];
    const left=64,right=736,top=36,mid=110,bottom=184,cols=8,perCell=8,cellW=(right-left)/cols;
    for(let i=0;i<cols*2*perCell;i++){
      const a=seed(i+(type==="plain"?11:701)),b=seed(i+(type==="plain"?311:1101)),c=seed(i+(type==="plain"?611:1501));
      let minX,maxX,minY,maxY;
      if(type==="divided"){
        const cell=Math.floor(i/perCell),col=Math.floor(cell/2),row=cell%2;
        minX=left+col*cellW+9;maxX=left+(col+1)*cellW-9;
        minY=row===0?top+9:mid+9;maxY=row===0?mid-9:bottom-9;
      }else{minX=left+8;maxX=right-8;minY=top+8;maxY=bottom-8;}
      const x=minX+a*(maxX-minX),y=minY+b*(maxY-minY);
      const el=document.createElementNS(NS,"ellipse");
      el.setAttribute("class","vr-kernel");
      el.setAttribute("rx",(2.7+c*.85).toFixed(2));el.setAttribute("ry",(1.6+a*.55).toFixed(2));
      el.setAttribute("cx",x.toFixed(2));el.setAttribute("cy",y.toFixed(2));
      const rotation=Math.round((b-.5)*38);
      el.setAttribute("transform","rotate("+rotation+" "+x.toFixed(2)+" "+y.toFixed(2)+")");
      frag.appendChild(el);entries.push({node:el,x,y,minX,maxX,minY,maxY,a,b,rotation});
    }
    group.replaceChildren(frag);grains[type]=entries;
  }

  function render(){
    const rawProgress=Math.abs(angle)/12, progress=1-Math.pow(1-clamp(rawProgress,0,1),1.25), rightward=angle>=0;
    for(const type of ["plain","divided"]){
      grains[type].forEach(g=>{
        let x=g.x,y=g.y;
        if(type==="plain"){
          const end=rightward?704:96,pull=progress*.94;
          x=g.x+(end+(g.a-.5)*52-g.x)*pull;
          y=g.y+(110+(g.b-.5)*43-g.y)*pull;
        }else{
          const edge=rightward?g.maxX:g.minX,pull=progress*.52;
          x=g.x+(edge-g.x)*pull;
          y=g.y+(110-g.y)*progress*.04;
        }
        const dx=clamp(x,g.minX,g.maxX)-g.x;
        const dy=clamp(y,g.minY,g.maxY)-g.y;
        g.node.setAttribute("transform","translate("+dx.toFixed(2)+" "+dy.toFixed(2)+") rotate("+g.rotation+" "+g.x.toFixed(2)+" "+g.y.toFixed(2)+")");
      });
    }
    rotors.forEach(rotor=>rotor.setAttribute("transform","translate(0 60) rotate("+angle+" 400 110)"));
  }

  function tick(){
    const diff=targetAngle-angle;
    angle=Math.abs(diff)<.12?targetAngle:angle+diff*(reduceMotion?1:.24);
    render();
    if(Math.abs(targetAngle-angle)>.12) frame=requestAnimationFrame(tick);
    else{angle=targetAngle;render();frame=0;}
  }
  function setTarget(value,instant=false){
    targetAngle=clamp(Number(value)||0,-12,12);
    if(instant||reduceMotion){
      cancelAnimationFrame(frame);frame=0;
      if(renderFrame){cancelAnimationFrame(renderFrame);renderFrame=0;}
      angle=targetAngle;render();
    }else if(!frame) frame=requestAnimationFrame(tick);
    updateLabel(targetAngle);
  }
  function setFromSlider(value){
    targetAngle=clamp(Number(value)||0,-12,12);
    cancelAnimationFrame(frame);frame=0;
    angle=targetAngle;
    updateLabel(targetAngle);
    if(!renderFrame) renderFrame=requestAnimationFrame(()=>{
      renderFrame=0;
      render();
    });
  }
  function updateLabel(value){
    if(output) output.textContent=(value>0?"+":"")+value+"°";
    if(slider) slider.setAttribute("aria-valuetext",value===0?"0 grader, plant":Math.abs(value)+" grader åt "+(value>0?"höger":"vänster"));
    if(status) status.textContent=value===0?"Dra reglaget för att jämföra.":"Den "+(value>0?"högra":"vänstra")+" änden är lägst. Utan fack samlas vetet där. VeteRo håller det uppdelat.";
  }

  $$("[data-vr-svg]").forEach(prepareSvg);
  createGrains($("[data-vr-grains='plain']"),"plain");
  createGrains($("[data-vr-grains='divided']"),"divided");
  let demoTimers=[];
  function stopDemo(){
    demoTimers.forEach(window.clearTimeout);
    demoTimers=[];
    root.classList.remove("is-shaking");
  }
  slider?.addEventListener("input",()=>{
    stopDemo();chaos=false;setFromSlider(slider.value);
  });
  $("[data-vr-reset]")?.addEventListener("click",()=>{
    stopDemo();
    if(slider) slider.value="0";
    chaos=false;setTarget(0,true);
  });
  $("[data-vr-shake]")?.addEventListener("click",()=>{
    stopDemo();chaos=true;
    if(!reduceMotion){void root.offsetWidth;root.classList.add("is-shaking");}
    if(slider) slider.value="12";
    setTarget(12);
    if(status) status.textContent="Utan fack glider vetet mot den lägre änden. VeteRos håller vetet fördelat mellan facken.";
    if(!reduceMotion){
      demoTimers.push(window.setTimeout(()=>{
        if(slider) slider.value="-12";
        setTarget(-12);
      },1050));
      demoTimers.push(window.setTimeout(()=>{
        if(slider) slider.value="0";
        setTarget(0);
        root.classList.remove("is-shaking");
        chaos=false;
      },2300));
    }
  });
  setTarget(0,true);
})();