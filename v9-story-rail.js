/* V9: native horizontal story carousel with continuous, accessible drift. */
(() => {
  'use strict';
  function mount(root){
    if(!root||root.dataset.v9Mounted)return;
    const viewport=root.querySelector('.v9-story-viewport');
    const track=viewport?.querySelector('.v9-story-track');
    const original=track?.querySelector('.v9-story-set');
    const pause=root.querySelector('[data-v9-pause]');
    if(!viewport||!track||!original||!pause)return;
    root.dataset.v9Mounted='true';
    // Three identical runs let visitors move in either direction without hitting a visual seam.
    function duplicate(){
      const copy=original.cloneNode(true);
      copy.setAttribute('aria-hidden','true');
      copy.classList.add('v9-story-copy');
      copy.querySelectorAll('button,a,[tabindex]').forEach(el=>el.tabIndex=-1);
      return copy;
    }
    const before=duplicate(),after=duplicate();
    track.insertBefore(before,original);track.append(after);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let playing=!reduced.matches,hover=false,inView=true,period=0,carry=0,last=0,until=0;
    let drag=null,suppressClick=false,raf=0,observer,resize;
    function syncPause(){
      pause.textContent=playing?'pause drift':'play drift';
      pause.setAttribute('aria-label',playing?'Pause automatic story scrolling':'Resume automatic story scrolling');
      pause.setAttribute('aria-pressed',String(!playing));
      root.classList.toggle('v9-paused',!playing);
    }
    function measure(){
      const next=original.getBoundingClientRect().width;
      if(next<=0||Math.abs(next-period)<.5)return;
      const ratio=period?((viewport.scrollLeft%period)+period)%period/period:0;
      period=next;
      viewport.scrollLeft=period+ratio*period;
      carry=0;
    }
    function wait(ms=4000){until=performance.now()+ms;last=0;carry=0;}
    function wrap(){
      if(!period)return;
      const x=viewport.scrollLeft;
      if(x>=period*2||x<period)viewport.scrollLeft=period+((x%period)+period)%period;
    }
    function tick(now){
      if(!viewport.isConnected){
        observer?.disconnect();resize?.disconnect();
        reduced.removeEventListener?.('change',onMotion);
        return;
      }
      const dt=last?Math.min(50,now-last):0;last=now;
      const focused=viewport.contains(document.activeElement);
      const modal=!!document.querySelector('dialog[open]');
      if(playing&&inView&&!hover&&!drag&&!focused&&!modal&&now>=until&&!document.hidden&&period>viewport.clientWidth){
        // Accumulate subpixel time so the drift stays smooth even in browsers that round scrollLeft.
        carry+=dt*.033;
        const step=Math.floor(carry);
        if(step>0){wrap();viewport.scrollLeft+=step;carry-=step;wrap();}
      } else carry=0;
      raf=requestAnimationFrame(tick);
    }
    function onMotion(e){if(e.matches){playing=false;syncPause();}}
    reduced.addEventListener?.('change',onMotion);
    pause.addEventListener('click',()=>{playing=!playing;until=0;last=0;syncPause();});
    function step(direction){
      wait(5000);
      if(period){const x=viewport.scrollLeft;if(x<period*.35||x>period*2.65)wrap();}
      viewport.scrollBy({left:direction*Math.max(200,viewport.clientWidth*.68),behavior:reduced.matches?'auto':'smooth'});
    }
    root.querySelectorAll('[data-v9-direction]').forEach(b=>b.addEventListener('click',()=>step(Number(b.dataset.v9Direction))));
    viewport.addEventListener('keydown',e=>{
      if(e.target!==viewport||!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();step(e.key==='ArrowRight'?1:-1);
    });
    viewport.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hover=true;});
    viewport.addEventListener('pointerleave',()=>{hover=false;wait(850);});
    viewport.addEventListener('wheel',()=>wait(3000),{passive:true});
    viewport.addEventListener('pointerdown',e=>{
      wait();
      if(e.pointerType==='touch'||e.button!==0)return;
      suppressClick=false;
      drag={id:e.pointerId,x:e.clientX,from:viewport.scrollLeft,moved:false};
    });
    viewport.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x;
      if(!drag.moved&&Math.abs(dx)<6)return;
      if(!drag.moved){
        drag.moved=true;
        viewport.classList.add('is-dragging');
        try{viewport.setPointerCapture(e.pointerId);}catch(_){}
      }
      e.preventDefault();
      viewport.scrollLeft=drag.from-dx;
    });
    function endDrag(e){
      if(!drag||drag.id!==e.pointerId)return;
      suppressClick=drag.moved;drag=null;viewport.classList.remove('is-dragging');
      try{if(viewport.hasPointerCapture(e.pointerId))viewport.releasePointerCapture(e.pointerId);}catch(_){}
      wait();
    }
    viewport.addEventListener('pointerup',endDrag);
    viewport.addEventListener('pointercancel',endDrag);
    viewport.addEventListener('lostpointercapture',endDrag);
    viewport.addEventListener('pointerleave',e=>{if(drag&&!drag.moved)endDrag(e);});
    viewport.addEventListener('click',e=>{
      if(suppressClick){suppressClick=false;e.preventDefault();e.stopPropagation();}
      else wait(5000);
    },true);
    if('IntersectionObserver' in window){
      observer=new IntersectionObserver(entries=>{inView=entries[0]?.isIntersecting??true;last=0;},{threshold:.03});
      observer.observe(viewport);
    }
    if('ResizeObserver' in window){resize=new ResizeObserver(measure);resize.observe(original);}
    measure();syncPause();raf=requestAnimationFrame(tick);
  }
  window.ReverieStoryRail={mount};
})();
