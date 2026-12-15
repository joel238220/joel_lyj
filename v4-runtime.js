(() => {
  'use strict';
  // Subtle scroll tied colour movement. Runs even on inner pages.
  const root=document.documentElement;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf=0;
  function update() {
    raf=0;
    if(reduced.matches) return;
    const p=Math.min(1,window.scrollY/Math.max(1,document.documentElement.scrollHeight-window.innerHeight));
    root.style.setProperty('--reverie-scroll',p.toFixed(4));
    root.style.setProperty('--reverie-travel',(window.scrollY*.12).toFixed(1)+'px');
    root.style.setProperty('--reverie-drift-x', (Math.sin(p*Math.PI*2)*130).toFixed(1)+'px');
    root.style.setProperty('--reverie-drift-y',(Math.cos(p*Math.PI*2)*90-30).toFixed(1)+'px');
  }
  function queue(){if(!raf)raf=window.requestAnimationFrame(update)}
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue,{passive:true});
  window.addEventListener('hashchange',()=>setTimeout(queue,90));
  queue();
})();