/* Timeline souvenirs, their scrapbook placements and ink drawings. */
(() => {
  'use strict';
  const c=window.SITE_CONTENT;
  if(!c||!Array.isArray(c.chapters)||!Array.isArray(c.stories))return;
  const storyKinds={
    'archive-bowling':'bowling','archive-venice':'flag-it','archive-alpine':'flag-ch',
    'archive-nyp-dog':'dog','archive-nyp-welcome':'flag-sg','archive-jeju':'flag-kr',
    'archive-portrait':'camera','archive-khao-yai':'flag-th',
    'piano-moment':'piano','cassette-memory':'snare','school-last-note':'trumpet',
    'backstage-awards':'guitar','jjlin-mum':'microphone','song-backstory':'vinyl',
    'changed-the-plot':'backpack','yep-2024':'flag-ph','germany-growth':'flag-de',
    'tp-global-studies':'flag-th','small-hill':'chocolate','places-that-stayed':'compass',
    'pomeranian-dream':'pomeranian','nyp-change':'book'
  };
  c.stories.forEach(s=>{if(storyKinds[s.id])s.kind=storyKinds[s.id];});
  // Each added sticker opens an existing chapter or a confirmed interest, not a fictional life event.
  function add(chapterId,kind,shortTitle,storyId){
    const ch=c.chapters.find(x=>x.id===chapterId);
    if(!ch)return;
    const id=storyId||'v8-'+chapterId+'-'+kind;
    if(!c.stories.some(x=>x.id===id)){
      c.stories.push({id,title:shortTitle,label:ch.date,body:ch.body,image:ch.imageFull||ch.image,kind});
    }
    const ids=ch.storyIds||(ch.storyIds=[]);
    if(!ids.includes(id))ids.push(id);
  }
  add('birthday-five','balloons','five little candles');
  add('birthday-five','teddy','a little birthday photo');
  add('little-sofa','cat','the orange sofa');
  add('family-2018','camera','a family moment');
  add('christmas-2018','tree','Christmas with the family');
  add('europe-2022','train','a winter in Europe');
  add('yep','flag-ph','a classroom in the Philippines');
  add('jjlin','saxophone','music with Mum');
  add('korea-2025','flag-kr','Seoul and Jeju');
  add('khao-yai-2025','flag-th','a little waterfall');
  add('ob-hk','flag-hk','nine days outdoors');
  add('last-band','snare','one last performance');
  add('global-studies','plane','the Global Studies trip');
  add('germany','train','somewhere new');
  // A decorative animal is not a claim that Joel owns it.
  const cute={id:'v8-cute-things',title:'anything cute',label:'little things I like',body:'I like anything cute, like stuffed toys and cute pets, dogs especially. I would love to have a Pomeranian one day, if I could give it the time it deserves.',kind:'capybara'};
  if(!c.stories.some(s=>s.id===cute.id))c.stories.push(cute);
  const now=c.chapters.find(ch=>ch.id==='now');
  if(now&&!now.storyIds.includes(cute.id))now.storyIds.push(cute.id);
  // Avoid repeating a flag in the same chapter when it already opens the same destination.
  for(const ch of c.chapters){
    const seen=new Set();
    ch.storyIds=(ch.storyIds||[]).filter(id=>{
      const s=c.stories.find(x=>x.id===id);if(!s)return false;
      if(s.kind?.startsWith('flag-')&&seen.has(s.kind)&&id.startsWith('v8-'))return false;
      if(s.kind)seen.add(s.kind);return true;
    });
  }
  // Stable irregular positions, rather than a new random layout on each render.
  const hash=s=>{let h=2166136261;for(const x of String(s)){h^=x.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
  function positions(chapter,i,count){
    const h=hash(chapter);
    const sets={
      1:[[[34,43]],[[66,58]],[[44,67]],[[61,34]]],
      2:[[[26,33],[73,69]],[[27,67],[74,28]],[[32,40],[70,60]],[[28,57],[73,38]]],
      3:[[[18,28],[51,70],[83,35]],[[17,68],[49,29],[82,61]],[[18,39],[50,66],[82,25]],[[18,61],[50,28],[82,68]]],
      4:[[[27,22],[72,31],[26,74],[74,77]],[[25,31],[76,23],[30,78],[71,70]],[[24,24],[75,35],[29,70],[73,82]],[[30,28],[73,22],[26,76],[75,72]]]
    };
    const options=sets[Math.min(4,Math.max(1,count))];
    const slots=options[h%options.length];
    const p=slots[i%slots.length];
    const w=hash(chapter+':'+i);
    const tilt=(w%17)-8;
    const scale=.86+((w>>>8)%23)/100;
    return 'left:'+p[0]+'%;top:'+p[1]+'%;--v8-tilt:'+tilt+'deg;--v8-size:'+scale.toFixed(2)+';';
  }
  function chapterStyle(id,i){
    const h=hash(id);
    return '--v8-wide:'+(395+(h%4)*19)+'px;--v8-narrow:'+(292+(h%3)*16)+'px;--v8-photo-shift:'+((h%35)-17)+'px;--v8-photo-tilt:'+((i%2?1:-1)*(2+(h%4)))+'deg;';
  }
  const inkDrawings = {
    book: '<path d="M7 17c10-4 18-3 25 3 7-6 15-7 25-3v29c-10-4-18-3-25 3-7-6-15-7-25-3zM32 20v29M13 25c5-1 9 0 14 2m-14 6c5-1 9 0 14 2m10-8c5-2 9-3 14-2m-14 10c5-2 9-3 14-2"/>',
    camera: '<rect x="7" y="18" width="50" height="32" rx="4"/><path d="m17 18 5-7h20l5 7m3 7h3"/><circle cx="32" cy="34" r="10"/><circle cx="32" cy="34" r="5"/>',
    cassette: '<rect x="6" y="15" width="52" height="34" rx="4"/><rect x="12" y="21" width="40" height="15" rx="3"/><circle cx="22" cy="28.5" r="4"/><circle cx="42" cy="28.5" r="4"/><path d="M26 29h12M16 49l5-8h22l5 8"/>',
    compass: '<circle cx="32" cy="32" r="21"/><path d="M32 8v7m0 34v7M8 32h7m34 0h7M24 40l4-13 13-4-4 13zM28 27l9 9"/><circle cx="32" cy="32" r="2"/>',
    cup: '<path d="M13 25h34v10a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14zm34 4h3a6 6 0 0 1 0 12h-4M7 53h48M23 18c-5-4 5-6 0-10m9 10c-5-4 5-6 0-10m9 10c-5-4 5-6 0-10"/>',
    flower: '<path d="M29 55c0-15 2-23 8-32m-6 22c-9 0-13-4-15-9 7 0 13 3 15 9zm3-10c2-7 8-11 15-10-4 6-8 9-15 10zM37 24c-7 1-11-3-9-7 1-3 4-4 7-3 1-4 5-6 8-4 4 2 3 6 1 9 4 2 4 6 1 8-3 2-6 0-8-3z"/><circle cx="37" cy="20" r="2"/>',
    gift: '<path d="M10 26h44v8H10zm4 8v17h36V34M32 26v25m-2-26c-13 0-17-4-15-9 3-6 11-2 17 10m2-1c13 0 17-4 15-9-3-6-11-2-17 10"/>',
    music: '<path d="M25 42V17l24-5v26M25 23l24-5"/><ellipse cx="19" cy="42" rx="6" ry="4"/><ellipse cx="43" cy="38" rx="6" ry="4"/><path d="M11 54h34"/>',
    paw: '<ellipse cx="13" cy="28" rx="4" ry="6" transform="rotate(-23 13 28)"/><ellipse cx="25" cy="18" rx="4.3" ry="6"/><ellipse cx="38" cy="18" rx="4.3" ry="6"/><ellipse cx="50" cy="28" rx="4" ry="6" transform="rotate(23 50 28)"/><path d="M16 43c2-6 6-8 8-12 3-5 12-5 16 0 3 4 7 7 8 12 3 8-4 11-11 7-3-2-7-2-10 0-7 4-14 1-11-7z"/>',
    piano: '<rect x="7" y="17" width="50" height="30" rx="3"/><path d="M7 22h50M17 33v14m10-14v14m10-14v14m10-14v14M15 22h4v11h-4zm10 0h4v11h-4zm10 0h4v11h-4zm10 0h4v11h-4z"/>',
    postage: '<rect x="8" y="10" width="37" height="42" rx="3" stroke-dasharray="2 3"/><path d="M13 42V17h27v25zm0-6 8-9 6 6 4-4 9 8m5-12h11m-9 6h12m-14 6h10"/><circle cx="33" cy="23" r="2"/>',
    record: '<circle cx="32" cy="32" r="23"/><circle cx="32" cy="32" r="17"/><circle cx="32" cy="32" r="8"/><circle cx="32" cy="32" r="2"/><path d="M13 26a20 20 0 0 1 10-11m28 22a20 20 0 0 1-10 11"/>',
    ticket: '<path d="M9 19h46v10a4 4 0 0 0 0 8v8H9v-8a4 4 0 0 0 0-8zm34 3v20" stroke-linecap="round"/><path d="m25 25 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>',
    train: '<rect x="13" y="11" width="38" height="38" rx="8"/><rect x="18" y="17" width="28" height="15" rx="3"/><path d="m23 49-7 8m25-8 7 8M20 53h24"/><circle cx="22" cy="40" r="2"/><circle cx="42" cy="40" r="2"/>'
  };

  const illustrationFor = {
    balloons: "gift", teddy: "gift", cat: "paw", dog: "paw", pomeranian: "paw", capybara: "paw",
    trumpet: "music", guitar: "music", saxophone: "music", microphone: "music", snare: "cassette",
    plane: "postage", backpack: "compass", chocolate: "cup", coffee: "cup", vinyl: "record",
    tree: "flower", bowling: "ticket"
  };

  function art(kind) {
    const key = kind.startsWith("flag-") ? "postage" : illustrationFor[kind] || kind;
    const drawing = inkDrawings[key] || inkDrawings.ticket;
    return `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${drawing}</svg>`;
  }

  function flourishes(id) {
    const side = hash(id) % 2 ? "left" : "right";
    return `<span aria-hidden="true" class="v8-flourish v8-flourish-${side}"><svg viewBox="0 0 76 112" fill="none"><path d="M24 91Q2 61 40 48T52 8" stroke="currentColor" stroke-width="1" stroke-dasharray="2 6"/><path d="M46 8h12m-6-6v12" stroke="currentColor" stroke-width="1"/></svg></span>`;
  }
  window.ReverieStickers = {art, positions, chapterStyle, flourishes};
})();
