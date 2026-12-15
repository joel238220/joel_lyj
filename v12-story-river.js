/* V12: a continuous little river of memories. Each story floats on its own current. */
(function(){
  "use strict";
  const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function layoutFor(ids,compact){
    const height=compact?360:430,lanes=compact?[70,180,290]:[88,215,342],items=[];
    const spacing=compact?91:112;
    const pattern=[1,0,2,0,1,2,1,2,0,2,1,0];
    let x=compact?80:95;
    for(let i=0;i<ids.length;i++){
      const h=hash(ids[i]),lane=pattern[i%pattern.length];
      const y=lanes[lane]+((h%15)-7);
      items.push({id:ids[i],x,y,size:.91+((h>>>5)%19)/100,tilt:((h>>>10)%15)-7,amplitude:5+((h>>>15)%6),drift:2+((h>>>19)%4),duration:4.7+((h>>>22)%31)/10,delay:-((h>>>2)%67)/10,lane});
      x+=spacing+(h%25)-8;
    }
    const width=Math.max(x+(compact?55:70),compact?550:700);
    return {items,width,height};
  }
  function riverArt(width,height){
    const tau=Math.PI*2;
    const wave=(x,base,amplitude,phase=0)=>base+amplitude*Math.sin(tau*x/width*3+phase)+amplitude*.42*Math.sin(tau*x/width*7+phase*.6);
    const line=(base,amp,phase=0,reverse=false)=>{
      const n=Math.max(36,Math.ceil(width/44)),pts=Array.from({length:n+1},(_,i)=>{const x=width*i/n;return [x,wave(x,base,amp,phase)].map(v=>v.toFixed(2)).join(" ");});
      if(reverse)pts.reverse();return pts.join("L");
    };
    const bed=`M${line(height*.105,18)}L${line(height*.895,16,1.2,true)}Z`;
    const centre=`M${line(height*.24,15,.55)}L${line(height*.76,12,1.6,true)}Z`;
    const banks=`M${line(height*.105,18)} M${line(height*.895,16,1.2)}`;
    const currents=[.20,.34,.50,.66,.80].map((p,i)=>`<path class="v12-current v12-current-${i}" d="M${line(height*p,9+(i%3)*3,i*.9)}"/>`).join("");
    const foam=Array.from({length:Math.floor(width/79)},(_,i)=>{
      const h=hash("foam"+i),x=30+i*79+(h%31),y=height*(.18+(h%65)/100),r=1+(h%10)/10;
      return `<circle class="v12-foam" cx="${x}" cy="${y.toFixed(1)}" r="${r}"/>`;
    }).join("");
    return `<svg class="v12-river-art" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path class="v12-river-bed" d="${bed}"/><path class="v12-river-centre" d="${centre}"/><path class="v12-river-bank" d="${banks}"/>${currents}${foam}</svg>`;
  }
  let cleanup=null;
  function mount(root){
    cleanup?.();
    if(!root||root.dataset.v12Mounted)return;
    const viewport=root.querySelector(".v9-story-viewport"),track=viewport?.querySelector(".v9-story-track"),original=track?.querySelector(".v9-story-set"),pause=root.querySelector("[data-v9-pause]");
    if(!viewport||!track||!original||!pause)return;
    root.dataset.v12Mounted="true";
    const ids=[...original.querySelectorAll("[data-story-id]")].map(b=>b.dataset.storyId);
    if(!ids.length)return;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const duplicate=()=>{const copy=original.cloneNode(true);copy.setAttribute("aria-hidden","true");copy.classList.add("v9-story-copy");copy.querySelectorAll("button,a,[tabindex]").forEach(el=>el.tabIndex=-1);return copy;};
    const before=duplicate(),after=duplicate();track.insertBefore(before,original);track.append(after);
    const sets=[before,original,after];
    let compact=null,period=0,playing=!reduced.matches,visible=true,last=0,carry=0,until=0,drag=null,suppressUntil=0,raf=0,observer=null,resize=null;
    function syncPause(){
      root.classList.toggle("v12-river-paused",!playing);
      pause.textContent=playing?"pause current":"let it flow";
      pause.setAttribute("aria-label",playing?"Pause the story river":"Resume the story river");
      pause.setAttribute("aria-pressed",String(!playing));
    }
    function measure(){
      const next=viewport.clientWidth<650;
      if(next===compact&&period)return;
      compact=next;
      const previous=period,offset=previous?((viewport.scrollLeft%previous)+previous)%previous/previous:0;
      const layout=layoutFor(ids,compact);
      period=layout.width;
      root.style.setProperty("--v12-river-height",layout.height+"px");
      root.classList.add("v12-river-ready");
      for(const set of sets){
        set.style.width=period+"px";set.style.height=layout.height+"px";
        set.querySelector(".v12-river-art")?.remove();
        set.insertAdjacentHTML("afterbegin",riverArt(period,layout.height));
        [...set.querySelectorAll("[data-story-id]")].forEach((el,i)=>{
          const p=layout.items[i];el.style.left=p.x+"px";el.style.top=p.y+"px";
          el.style.setProperty("--v12-float-size",p.size);el.style.setProperty("--v12-float-tilt",p.tilt+"deg");
          el.style.setProperty("--v12-bob",p.amplitude+"px");el.style.setProperty("--v12-drift",p.drift+"px");
          el.style.setProperty("--v12-float-time",p.duration+"s");el.style.setProperty("--v12-float-delay",p.delay+"s");
        });
      }
      viewport.scrollLeft=period+offset*period;carry=0;last=0;
    }
    function wrap(){if(!period)return;const x=viewport.scrollLeft;if(x<period||x>=period*2)viewport.scrollLeft=period+((x%period)+period)%period;}
    function tick(now){
      raf=0;if(!root.isConnected){cleanup?.();return;}
      const dt=last?Math.min(50,now-last):0;last=now;
      // Pointer hover and open stories do not stop the current. Only active
      // manual navigation, keyboard focus, reduced motion or Pause can hold it.
      const keyboardFocus=viewport.contains(document.activeElement)&&document.activeElement?.matches?.(":focus-visible");
      if(playing&&visible&&!document.hidden&&!drag&&!keyboardFocus&&now>=until&&period>viewport.clientWidth){
        carry+=dt*(compact?.024:.033);const step=Math.floor(carry);
        if(step){wrap();viewport.scrollLeft+=step;carry-=step;wrap();}
      }else carry=0;
      raf=requestAnimationFrame(tick);
    }
    function hold(ms=900){until=performance.now()+ms;last=0;carry=0;}
    function step(direction){hold(950);wrap();viewport.scrollBy({left:direction*Math.max(205,viewport.clientWidth*.68),behavior:reduced.matches?"auto":"smooth"});}
    pause.addEventListener("click",()=>{playing=!playing;until=0;last=0;syncPause();});
    root.querySelectorAll("[data-v9-direction]").forEach(b=>b.addEventListener("click",()=>step(Number(b.dataset.v9Direction))));
    viewport.addEventListener("keydown",e=>{if(e.target===viewport&&["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();step(e.key==="ArrowRight"?1:-1);}});
    viewport.addEventListener("wheel",()=>hold(700),{passive:true});
    viewport.addEventListener("pointerdown",e=>{
      if(e.button!==0&&e.pointerType!=="touch")return;
      drag={id:e.pointerId,x:e.clientX,from:viewport.scrollLeft,moved:false,touch:e.pointerType==="touch"};suppressUntil=0;
    });
    viewport.addEventListener("pointermove",e=>{
      if(!drag||drag.id!==e.pointerId||drag.touch)return;
      const dx=e.clientX-drag.x;if(!drag.moved&&Math.abs(dx)<6)return;
      if(!drag.moved){drag.moved=true;viewport.classList.add("is-dragging");try{viewport.setPointerCapture(e.pointerId);}catch(_){}}
      e.preventDefault();viewport.scrollLeft=drag.from-dx;
    });
    function end(e){
      if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;viewport.classList.remove("is-dragging");
      if(d.moved)suppressUntil=performance.now()+350;
      try{if(viewport.hasPointerCapture(e.pointerId))viewport.releasePointerCapture(e.pointerId);}catch(_){}
      if(d.moved||d.touch)hold(700);else{until=0;last=0;}
    }
    viewport.addEventListener("pointerup",end);viewport.addEventListener("pointercancel",end);viewport.addEventListener("lostpointercapture",end);
    viewport.addEventListener("pointerleave",e=>{if(drag&&!drag.moved&&!drag.touch)end(e);});
    viewport.addEventListener("click",e=>{if(performance.now()<suppressUntil){suppressUntil=0;e.preventDefault();e.stopPropagation();}},true);
    function onMotion(e){if(e.matches){playing=false;syncPause();}}
    reduced.addEventListener?.("change",onMotion);
    if("IntersectionObserver" in window){observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;last=0;},{threshold:.02});observer.observe(viewport);}
    if("ResizeObserver" in window){resize=new ResizeObserver(measure);resize.observe(viewport);}
    const onResize=()=>measure();window.addEventListener("resize",onResize,{passive:true});
    cleanup=()=>{if(raf)cancelAnimationFrame(raf);observer?.disconnect();resize?.disconnect();reduced.removeEventListener?.("change",onMotion);window.removeEventListener("resize",onResize);cleanup=null;};
    measure();syncPause();raf=requestAnimationFrame(tick);
  }
  window.ReverieStoryRail={mount,layoutFor,riverArt};
})();
