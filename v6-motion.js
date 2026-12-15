/* V6: native scrolling, softly damped photographic chapters. No scroll interception. */
(() => {
  'use strict';
  const root=document.documentElement;
  const header=document.querySelector('.site-header');
  const section=document.querySelector('.reverie-journey');
  const stage=section?.querySelector('.journey-stage');
  if(!header||!section||!stage)return;
  const scenes=[...section.querySelectorAll('.journey-scene')];
  const dots=[...section.querySelectorAll('[data-journey-go]')];
  const count=section.querySelector('.journey-count');
  const progress=section.querySelector('.journey-progress-fill');
  const currentLink=section.querySelector('.v6-current-chapter');
  if(!scenes.length)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const desktop=matchMedia('(min-width: 900px) and (min-height: 610px)');
  const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
  const smooth=n=>{const x=clamp(n);return x*x*(3-2*x);};
  let raf=0,last=0,target=0,value=0,active=-1,enabled=false,dirty=true,visible=false;
  let headerHeight=0,travel=1,start=0;
  function measure(){
    const h=Math.round(header.getBoundingClientRect().height);
    if(h!==headerHeight){headerHeight=h;root.style.setProperty('--v6-header-height',h+'px');}
    if(enabled&&document.body.dataset.route==='home'){
      travel=Math.max(1,section.offsetHeight-stage.offsetHeight);
      start=window.scrollY+section.getBoundingClientRect().top-headerHeight;
    }
    dirty=false;
  }
  function readProgress(){return clamp((window.scrollY-start)/travel);}
  function setActive(i){
    if(active===i)return;active=i;
    scenes.forEach((s,j)=>{s.inert=j!==i;s.setAttribute('aria-hidden',String(j!==i));});
    dots.forEach((b,j)=>{b.classList.toggle('is-current',j===i);b.setAttribute('aria-current',j===i?'step':'false');});
    if(count)count.textContent=String(i+1).padStart(2,'0')+' / '+String(scenes.length).padStart(2,'0');
    const a=scenes[i].querySelector('.journey-copy a');
    if(a&&currentLink){currentLink.href=a.getAttribute('href');currentLink.textContent=scenes[i].dataset.chapter+' ↗';}
  }
  function paint(p){
    const phase=clamp(p)*(scenes.length-1);
    const i=Math.min(scenes.length-1,Math.floor(phase));
    const next=Math.min(scenes.length-1,i+1);
    const local=phase-i;
    // Hold each scene long enough to read, then overlap the two photographs.
    const blend=smooth((local-.36)/.64);
    const isTransition=next!==i;
    const chosen=isTransition&&blend>=.5?next:i;
    scenes.forEach((s,j)=>{
      const outgoing=j===i,incoming=isTransition&&j===next;
      const alpha=outgoing?1:(incoming?blend:0);
      const textAlpha=outgoing?(isTransition?1-smooth(blend/.65):1):incoming?smooth((blend-.35)/.65):0;
      const photoAlpha=outgoing?1:incoming?blend:0;
      const distance=outgoing?local:incoming?local-1:0;
      s.style.setProperty('--v6-photo-opacity',photoAlpha.toFixed(4));
      s.style.setProperty('--v6-text-opacity',textAlpha.toFixed(4));
      s.style.setProperty('--v6-text-offset',((incoming?1-blend:outgoing?-blend:0)*12).toFixed(2)+'px');
      s.style.setProperty('--v6-img-y',(-distance*14).toFixed(2)+'px');
      s.style.setProperty('--v6-img-scale',(1.035+Math.abs(distance)*.035).toFixed(4));
      s.style.setProperty('--v6-caption-opacity',alpha.toFixed(4));
      s.style.zIndex=String(incoming?3:outgoing?2:0);
      s.style.visibility=(outgoing||incoming)?'visible':'hidden';
      // Text remains the active link even while an incoming photo overlaps it.
      s.classList.toggle('v6-active',j===chosen);
    });
    setActive(chosen);
    if(progress)progress.style.transform='scaleX('+p.toFixed(5)+')';
    stage.style.setProperty('--v6-phase',p.toFixed(5));
  }
  function tick(time){
    raf=0;
    if(dirty)measure();
    if(!enabled||document.body.dataset.route!=='home')return;
    target=readProgress();
    const dt=last?Math.min(50,time-last):16;last=time;
    // Time-based easing gives comparable motion on 60 and 120 Hz displays.
    const ease=1-Math.exp(-dt/105);
    value+= (target-value)*ease;
    if(Math.abs(target-value)<.0006)value=target;
    paint(value);
    if(Math.abs(target-value)>.0005)raf=requestAnimationFrame(tick);else last=0;
  }
  function queue(){if(!raf)raf=requestAnimationFrame(tick);}
  function refresh(){
    enabled=desktop.matches&&!motion.matches;
    section.classList.toggle('v6-pinned',enabled);
    active=-1;dirty=true;measure();
    if(!enabled){
      if(raf)cancelAnimationFrame(raf);raf=0;last=0;
      scenes.forEach(s=>{s.inert=false;s.removeAttribute('aria-hidden');for(const k of ['--v6-photo-opacity','--v6-text-opacity','--v6-text-offset','--v6-img-y','--v6-img-scale','--v6-caption-opacity','z-index','visibility'])s.style.removeProperty(k);s.classList.remove('v6-active');});
      return;
    }
    target=value=readProgress();last=0;paint(value);queue();
  }
  dots.forEach((dot,i)=>dot.addEventListener('click',()=>{
    if(!enabled)return;
    measure();window.scrollTo({top:start+travel*i/Math.max(1,scenes.length-1),behavior:'smooth'});
  }));
  window.addEventListener('scroll',()=>{if(enabled)queue();},{passive:true});
  window.addEventListener('resize',()=>{dirty=true;refresh();},{passive:true});
  window.addEventListener('hashchange',()=>requestAnimationFrame(refresh));
  desktop.addEventListener?.('change',refresh);motion.addEventListener?.('change',refresh);
  if('ResizeObserver' in window)new ResizeObserver(()=>{dirty=true;measure();queue();}).observe(header);
  // Update direct links without moving the visitor's viewport on desktop.
  const nav=document.querySelector('.v6-nav');
  function navActive(){const a=nav?.querySelector('.is-active');if(!a||nav.scrollWidth<=nav.clientWidth)return;const x=a.getBoundingClientRect().left-nav.getBoundingClientRect().left+nav.scrollLeft;nav.scrollTo({left:Math.max(0,x-(nav.clientWidth-a.offsetWidth)/2),behavior:motion.matches?'instant':'smooth'});}
  window.addEventListener('hashchange',()=>requestAnimationFrame(navActive));
  refresh();navActive();
})();
