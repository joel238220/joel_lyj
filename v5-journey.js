/* An original, lightweight photographic flight through Joel's reverie. */
(() => {
  'use strict';
  const section = document.querySelector('.reverie-journey');
  if (!section) return;
  const stage = section.querySelector('.journey-stage');
  const canvas = section.querySelector('.journey-stars');
  const ctx = canvas.getContext('2d');
  const scenes = [...section.querySelectorAll('.journey-scene')];
  const dots = [...section.querySelectorAll('[data-journey-go]')];
  const count = section.querySelector('.journey-count');
  const progress = section.querySelector('.journey-progress-fill');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = x => Math.max(0, Math.min(1, x));
  const smooth = x => { x = clamp(x); return x*x*(3-2*x); };
  let frame=0, width=0, height=0, ratio=1, pointerX=0, pointerY=0;
  const stars=Array.from({length:92},(_,i)=>({x:(Math.sin(i*127.1+4)*43758.5453)%1,y:(Math.cos(i*269.5+9)*18731.17)%1,z:.25+((i*17)%91)/100,r:.4+((i*7)%9)/10}));
  function resize(){
    const rect=stage.getBoundingClientRect();width=Math.max(1,rect.width);height=Math.max(1,rect.height);ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);if(ctx)ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  function drawStars(phase){
    if(!ctx)return;ctx.clearRect(0,0,width,height);ctx.lineWidth=.8;
    for(const s of stars){
      const z=1+((s.z+phase*.28)%1.3)*2.1;
      const x=width/2+s.x*width*.52*z+pointerX*18*s.z,y=height/2+s.y*height*.52*z+pointerY*15*s.z;
      if(x<0||x>width||y<0||y>height)continue;
      ctx.fillStyle=`rgba(${s.z>.8?'241,135,166':'181,204,255'},${.22+.27*s.z})`;
      ctx.beginPath();ctx.arc(x,y,s.r*z*.55,0,Math.PI*2);ctx.fill();
      if(s.z>.91){ctx.strokeStyle='rgba(180,200,255,.14)';ctx.beginPath();ctx.moveTo(x-3*z,y);ctx.lineTo(x+3*z,y);ctx.moveTo(x,y-3*z);ctx.lineTo(x,y+3*z);ctx.stroke();}
    }
  }
  function update(){
    frame=0;if(document.body.dataset.route && document.body.dataset.route!=='home')return;
    if(reduced.matches){scenes.forEach(s=>{s.removeAttribute('inert');s.removeAttribute('aria-hidden');s.style.cssText='';});return;}
    const rect=section.getBoundingClientRect();const stickyTop=parseFloat(getComputedStyle(stage).top)||0;const travel=Math.max(1,section.offsetHeight-stage.offsetHeight);
    const p=clamp((stickyTop-rect.top)/travel),phase=p*(scenes.length-1+.64);
    const active=Math.min(scenes.length-1,Math.floor(phase+.22));
    scenes.forEach((scene,i)=>{
      const d=phase-i;
      const fadeIn=i===0?1:smooth((d+.46)/.46);
      const fadeOut=i===scenes.length-1?1:1-smooth((d-.60)/.42);
      const opacity=fadeIn*fadeOut;
      const approach=smooth((d+.30)/.96);
      const exit=smooth((d-.62)/.42);
      scene.style.setProperty('--scene-opacity',opacity.toFixed(3));
      scene.style.setProperty('--scene-scale',(0.78+approach*.46+exit*1.35).toFixed(3));
      scene.style.setProperty('--scene-towards',`${(exit*(width>760?width*.205:0)).toFixed(1)}px`);
      scene.style.setProperty('--scene-up',`${(exit*(width>760?0:height*.24)).toFixed(1)}px`);
      scene.style.setProperty('--scene-radius',`${Math.max(0,36-approach*12-exit*29).toFixed(1)}px`);
      scene.style.setProperty('--scene-drift-x',`${(pointerX*18*(1-exit)).toFixed(1)}px`);
      scene.style.setProperty('--scene-drift-y',`${(pointerY*13*(1-exit)).toFixed(1)}px`);
      scene.style.setProperty('--copy-opacity',((i===0?1:smooth((d+.16)/.30))*(i===scenes.length-1?1:1-smooth((d-.48)/.34))).toFixed(3));
      scene.style.setProperty('--copy-shift',`${(1-fadeIn)*25-exit*28}px`);
      scene.style.zIndex=String(i+1);
      scene.inert=i!==active;
      scene.setAttribute('aria-hidden',String(i!==active));
    });
    dots.forEach((dot,i)=>{dot.classList.toggle('is-current',i===active);dot.setAttribute('aria-current',i===active?'step':'false');});
    count.textContent=String(active+1).padStart(2,'0')+' / '+String(scenes.length).padStart(2,'0');
    progress.style.width=(p*100)+'%';
    stage.style.setProperty('--scene-light-x',`${50+pointerX*12}%`);
    stage.style.setProperty('--scene-light-y',`${46+pointerY*10}%`);
    drawStars(phase);
  }
  function queue(){if(!frame)frame=requestAnimationFrame(update);}
  stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();pointerX=clamp((e.clientX-r.left)/r.width)*2-1;pointerY=clamp((e.clientY-r.top)/r.height)*2-1;queue();},{passive:true});
  stage.addEventListener('pointerleave',()=>{pointerX=pointerY=0;queue();});
  dots.forEach((dot,i)=>dot.addEventListener('click',()=>{
    const top=window.scrollY+section.getBoundingClientRect().top-(parseFloat(getComputedStyle(stage).top)||0);
    const length=section.offsetHeight-stage.offsetHeight;
    window.scrollTo({top:top+length*(i/(scenes.length-1+.64)),behavior:reduced.matches?'instant':'smooth'});
  }));
  window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',()=>{resize();queue();},{passive:true});
  window.addEventListener('hashchange',()=>requestAnimationFrame(()=>{resize();queue();}));
  reduced.addEventListener?.('change',()=>{resize();queue();});
  resize();queue();
})();
