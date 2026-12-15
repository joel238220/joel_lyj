/* V8: little illustrated souvenirs, scattered around the chronological photo rail. */
(() => {
  'use strict';
  const c=window.SITE_CONTENT;
  if(!c||!Array.isArray(c.chapters)||!Array.isArray(c.stories))return;
  const storyKinds={
    'archive-bowling':'bowling','archive-venice':'flag-it','archive-alpine':'flag-ch',
    'archive-nyp-dog':'dog','archive-nyp-welcome':'flag-sg','archive-jeju':'flag-kr',
    'archive-portrait':'camera','archive-kobe':'flag-jp','archive-khao-yai':'flag-th',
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
  add('japan-2025','flag-jp','Osaka after dark');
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
  const svg=(body)=>'<svg viewBox="0 0 160 110" xmlns="http://www.w3.org/2000/svg" fill="none" aria-hidden="true" focusable="false">'+body+'</svg>';
  const stroke='#efd9bc',ink='#303750',red='#c92e53',blue='#a9bfe6',cream='#f2e7d4',gold='#e4b979';
  const flagData={
    it:'<path fill="#009246" d="M0 0h35v70H0z"/><path fill="#fff" d="M35 0h35v70H35z"/><path fill="#ce2b37" d="M70 0h35v70H70z"/>',
    de:'<path fill="#171717" d="M0 0h105v23.34H0z"/><path fill="#dd0000" d="M0 23.33h105v23.34H0z"/><path fill="#ffce00" d="M0 46.66h105V70H0z"/>',
    ch:'<path fill="#da291c" d="M0 0h70v70H0z"/><path fill="white" d="M28 15h14v13h13v14H42v13H28V42H15V28h13z"/>',
    jp:'<path fill="#fff" d="M0 0h105v70H0z"/><circle cx="52.5" cy="35" r="21" fill="#bc002d"/>',
    th:'<path fill="#a51931" d="M0 0h105v70H0z"/><path fill="#fff" d="M0 11.67h105v46.66H0z"/><path fill="#2d2a4a" d="M0 23.33h105v23.34H0z"/>',
    sg:'<path fill="#ef3340" d="M0 0h105v35H0z"/><path fill="#fff" d="M0 35h105v35H0z"/><path fill="#fff" d="M24 7a12 12 0 1 0 0 22 11 11 0 0 1 0-22z"/>'+[[31,9],[39,15],[36,25],[26,25],[23,15]].map(([x,y])=>star(x,y,3,'#fff')).join(''),
    ph:'<path fill="#0038a8" d="M0 0h105v35H0z"/><path fill="#ce1126" d="M0 35h105v35H0z"/><path fill="white" d="M0 0l60.6 35L0 70z"/><circle cx="20" cy="35" r="6" fill="#fcd116"/>'+Array.from({length:8},(_,i)=>'<path d="M20 24v4" stroke="#fcd116" stroke-width="2.4" transform="rotate('+(i*45)+' 20 35)"/>').join('')+[[7,11],[7,59],[47,35]].map(([x,y])=>star(x,y,3.8,'#fcd116')).join(''),
    hk:'<path fill="#de2910" d="M0 0h105v70H0z"/>'+Array.from({length:5},(_,i)=>'<g transform="rotate('+(i*72)+' 52.5 35)"><path fill="white" d="M52.5 35c-15-6-15-21 0-27-5 10 5 13 3 19-1 4-2 6-3 8z"/>'+star(49,20,3,'#de2910')+'<path d="M49 24q-2 8 3.5 11" stroke="#de2910" stroke-width=".7"/></g>').join(''),
    kr:'<path fill="#fff" d="M0 0h105v70H0z"/><g transform="rotate(33.7 52.5 35)"><circle cx="52.5" cy="35" r="14" fill="#0047a0"/><path d="M38.5 35a14 14 0 0 1 28 0 7 7 0 0 1-14 0 7 7 0 0 0-14 0z" fill="#cd2e3a"/></g>'+trigram(18,15,-56,[0,0,0])+trigram(87,55,-56,[1,1,1])+trigram(87,15,56,[1,0,1])+trigram(18,55,56,[0,1,0])
  };
  function star(x,y,r,fill){return '<polygon points="'+Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.42:r;return (x+Math.cos(a)*d).toFixed(2)+','+(y+Math.sin(a)*d).toFixed(2)}).join(' ')+'" fill="'+fill+'"/>';}
  function trigram(x,y,rot,broken){return '<g transform="translate('+x+' '+y+') rotate('+rot+')" fill="#111">'+broken.map((b,i)=>b?'<rect x="-10" y="'+(-6+i*5)+'" width="8.5" height="3"/><rect x="1.5" y="'+(-6+i*5)+'" width="8.5" height="3"/>':'<rect x="-10" y="'+(-6+i*5)+'" width="20" height="3"/>').join('')+'</g>';}
  function flag(code){const d=flagData[code];if(!d)return '';const w=code==='ch'?70:105;return svg('<path d="M22 100V12" stroke="'+gold+'" stroke-width="5" stroke-linecap="round"/><circle cx="22" cy="10" r="5" fill="'+cream+'"/><g class="v8-flag-cloth" transform="translate(24 17)">'+d+'<rect width="'+w+'" height="70" rx="1" stroke="#d7ccbd" stroke-width="1.2"/><path d="M8 1V69" stroke="#000" opacity=".12" stroke-width="5"/><path d="M'+(w-7)+' 0V70" stroke="white" opacity=".22" stroke-width="4"/></g>');}
  const artworks={
    balloons:'<g class="v8-balloon"><path d="M50 47q17 30 27 54M105 41q-21 31-28 60M78 53v48" stroke="#c6d3e6" stroke-width="1.8"/><ellipse cx="46" cy="28" rx="23" ry="27" fill="#df7791" stroke="#f3c1cd" stroke-width="2"/><ellipse cx="107" cy="26" rx="22" ry="26" fill="#9bb6df" stroke="#d7e5ff" stroke-width="2"/><ellipse cx="77" cy="46" rx="22" ry="26" fill="#e1bb83" stroke="#f6dfbd" stroke-width="2"/><path d="M35 15q-8 9-5 17M98 11q-7 9-4 17M68 34q-6 7-5 14" stroke="#fff4e8" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="m75 102-8-7 12 3 8-3-7 7" fill="#c92e53"/></g>',
    teddy:'<g class="v8-animal"><circle cx="51" cy="23" r="14" fill="#a97a64" stroke="#ead2b6" stroke-width="2"/><circle cx="109" cy="23" r="14" fill="#a97a64" stroke="#ead2b6" stroke-width="2"/><ellipse cx="80" cy="81" rx="32" ry="25" fill="#b98e72" stroke="#ead2b6" stroke-width="2"/><ellipse cx="49" cy="76" rx="14" ry="21" transform="rotate(30 49 76)" fill="#b98e72"/><ellipse cx="111" cy="76" rx="14" ry="21" transform="rotate(-30 111 76)" fill="#b98e72"/><ellipse cx="80" cy="45" rx="39" ry="34" fill="#c49b7b" stroke="#ead2b6" stroke-width="2"/><ellipse cx="80" cy="54" rx="20" ry="14" fill="#e5c7a6"/><circle cx="66" cy="40" r="3" fill="#303750"/><circle cx="94" cy="40" r="3" fill="#303750"/><path d="m73 49 7 5 7-5q-7-7-14 0z" fill="#303750"/><path d="M80 53v6m-7 0q7 8 14 0" stroke="#303750" stroke-width="2" stroke-linecap="round"/><path d="m80 76-16-9v17l16-7 16 7V67z" fill="#b9314f"/></g>',
    cat:'<g class="v8-animal"><path class="v8-tail" d="M119 83q24-9 17-28-4-10-13-5" stroke="#e1c4a4" stroke-width="9" stroke-linecap="round"/><ellipse cx="90" cy="79" rx="36" ry="25" fill="#d0a580" stroke="#f0ddc4" stroke-width="2"/><path d="m26 40 4-30 27 17q13-5 25 0l24-17 2 31q9 31-40 34T26 40z" fill="#e4c09c" stroke="#f0ddc4" stroke-width="2"/><path d="m35 23 2-6 12 13m43 0 9-12 1 13" fill="#df8b9b"/><path d="M47 46q6 7 12 0m18 0q6 7 12 0" stroke="#514354" stroke-width="2.8" stroke-linecap="round"/><path d="m65 52 5 4 5-4z" fill="#ba7180"/><path d="M70 56v4m-6 0q6 5 12 0M40 56l-13-3m14 8-14 3m59-8 13-3m-14 8 14 3" stroke="#514354" stroke-width="1.5" stroke-linecap="round"/><path d="M61 94v9m30-10v10" stroke="#efd6b5" stroke-width="8" stroke-linecap="round"/></g>',
    pomeranian:'<g class="v8-animal"><path class="v8-tail" d="M110 85q42-9 28-36-14-17-31 6" fill="#ddb284" stroke="#f1dfc5" stroke-width="2.5"/><path d="M44 70q-7-24 13-31-5-21 13-23 13-9 27 5 24-4 30 16 13 7 5 26 15 13 2 31-12 15-27 6-16 13-32 1-22 8-35-9-9-12 4-22z" fill="#d9aa77" stroke="#f0d7b3" stroke-width="2"/><path d="m45 44-1-26 24 15m30-1 24-14-2 28" fill="#b78665" stroke="#efd0ac" stroke-width="2"/><path d="M52 51q8-11 20-9 12-10 26 0 23-5 24 20-1 24-35 24T51 62z" fill="#edcba3"/><path d="M64 57q6-7 13 0m18 0q6-7 13 0" stroke="#3b3544" stroke-width="3" stroke-linecap="round"/><ellipse cx="87" cy="66" rx="7" ry="5" fill="#403543"/><path d="M87 71v5m-8 0q8 6 16 0" stroke="#403543" stroke-width="2" stroke-linecap="round"/><path d="M86 81q8 11 13-1" fill="#d96c84"/></g>',
    capybara:'<g class="v8-animal"><path d="M37 68q2-36 46-37 47 0 57 33 4 21-14 31H45q-15-7-8-27z" fill="#b38b6b" stroke="#e5cba9" stroke-width="2.3"/><path d="M22 36q0-24 29-24 27 0 35 25l9 23q-6 24-38 27H30Q13 78 13 61l2-15z" fill="#c49b78" stroke="#ead2b2" stroke-width="2.4"/><ellipse cx="38" cy="18" rx="9" ry="12" fill="#a87e62" stroke="#e4c4a3" stroke-width="1.6"/><ellipse cx="65" cy="18" rx="8" ry="11" fill="#a87e62" stroke="#e4c4a3" stroke-width="1.6"/><path d="M35 40q8-7 16 0" stroke="#463949" stroke-width="3" stroke-linecap="round"/><ellipse cx="20" cy="55" rx="5" ry="3" fill="#463949"/><path d="M20 66q10 6 20 0" stroke="#463949" stroke-width="2" stroke-linecap="round"/><path d="M48 91v11h16m42-10v10h15" stroke="#b38b6b" stroke-width="8" stroke-linecap="round"/><circle cx="95" cy="28" r="13" fill="#e9a76e" stroke="#f4d0a6" stroke-width="2"/><path d="M95 15q3-10 13-8-1 9-13 8" fill="#789c84"/></g>',
    trumpet:'<g class="v8-instrument"><path d="M18 45h74q12 0 12 14t-13 14H52q-11 0-11-10t12-10h31" stroke="#9e673c" stroke-width="13" stroke-linecap="round"/><path d="M18 43h74q12 0 12 14t-13 14H52q-11 0-11-10t12-10h31" stroke="#e5bc7b" stroke-width="8" stroke-linecap="round"/><path d="M88 43q22-2 49-18v43Q110 52 88 51z" fill="#d5a45c" stroke="#f5dba7" stroke-width="2"/><ellipse cx="137" cy="46" rx="5" ry="22" fill="#815530" stroke="#f5dba7" stroke-width="3"/><path d="M12 38v10m7-5h-7" stroke="#f5dfb9" stroke-width="6" stroke-linecap="round"/><g stroke="#f5dba7" stroke-width="5" stroke-linecap="round"><path class="v8-valve" d="M56 31v21m-7-21h14"/><path class="v8-valve" d="M69 27v25m-7-25h14"/><path class="v8-valve" d="M82 31v21m-7-21h14"/></g></g>',
    snare:'<g class="v8-instrument"><ellipse cx="80" cy="75" rx="46" ry="18" fill="#872e48" stroke="#e3c2a3" stroke-width="3"/><path d="M34 43v30q46 30 92 0V43" fill="#bb3f5d" stroke="#f2d8be" stroke-width="2.5"/><ellipse cx="80" cy="42" rx="46" ry="18" fill="#e9dfd0" stroke="#b8bbca" stroke-width="4"/><path d="m39 49 8 34 14-29 12 36 15-35 12 32 17-37" stroke="#eed5bb" stroke-width="3" stroke-linejoin="round"/><path d="M34 72q46 31 92 0" stroke="#d9d7de" stroke-width="4"/><g class="v8-drumstick"><path d="m20 9 61 38" stroke="#e9bc80" stroke-width="6" stroke-linecap="round"/><ellipse cx="83" cy="48" rx="5" ry="3" transform="rotate(31 83 48)" fill="#f3d9ac"/></g><g class="v8-drumstick second"><path d="m140 11-63 39" stroke="#e9bc80" stroke-width="6" stroke-linecap="round"/></g></g>',
    guitar:'<g class="v8-instrument" transform="rotate(19 82 56)"><path d="M70 62q-25-16-32 4-12 29 24 38 41 8 47-20 1-19-22-20V16H73z" fill="#9db8d9" stroke="#dce8f8" stroke-width="3"/><path d="M72 12h16V69H72z" fill="#bd9069" stroke="#e7caaa" stroke-width="2"/><path d="m69 3 22 1-3 15H72z" fill="#bb3e58" stroke="#f3b2c4" stroke-width="2"/><ellipse cx="77" cy="80" rx="13" ry="12" fill="#25324d" stroke="#e4d7cc" stroke-width="2"/><rect x="64" y="94" width="31" height="5" rx="2" fill="#26334d"/><path d="M76 7v89m4-89v89m4-89v89M73 30h14m-14 10h14m-14 9h14m-14 9h14" stroke="#e9dbca" stroke-width="1"/></g>',
    saxophone:'<g class="v8-instrument"><path d="M51 12q-23-8-22 9l8 46q2 27 33 26 26 0 30-28l2-21" stroke="#9c6941" stroke-width="20" stroke-linecap="round"/><path d="M51 12q-23-8-22 9l8 46q2 27 33 26 26 0 30-28l2-21" stroke="#e2b772" stroke-width="14" stroke-linecap="round"/><path d="m88 48-5-27h41l-14 27z" fill="#d8a85f" stroke="#f4d9a5" stroke-width="2.5"/><ellipse cx="103" cy="22" rx="22" ry="6" fill="#835533" stroke="#f5dba5" stroke-width="3"/><path d="m51 12 13 5" stroke="#353748" stroke-width="7" stroke-linecap="round"/><g fill="#f4e3bf" stroke="#a37546" stroke-width="1">'+[31,44,57,70].map((y,i)=>'<circle class="v8-valve" cx="'+(38+i*2)+'" cy="'+y+'" r="4.3"/>').join('')+'</g></g>',
    microphone:'<g class="v8-instrument" transform="rotate(30 80 55)"><rect x="69" y="41" width="22" height="59" rx="9" fill="#454b68" stroke="#c6d5f1" stroke-width="2.6"/><ellipse cx="80" cy="30" rx="23" ry="25" fill="#ccd6ea" stroke="#f0e2e4" stroke-width="2.5"/><path d="M59 20h42M57 28h46M59 36h42M63 44h34M70 8v44m10-47v48m10-45v44" stroke="#71819c" stroke-width="1.3"/><rect x="69" y="49" width="22" height="5" fill="#ca3e60"/><circle cx="80" cy="64" r="3" fill="#eaaec3"/></g><path class="v8-spark" d="m112 15 8-6m0 18 14-1M49 20l-7-7" stroke="#eaa6bb" stroke-width="2.8" stroke-linecap="round"/>',
    bowling:'<circle class="v8-bowling-ball" cx="47" cy="71" r="29" fill="#7694c5" stroke="#d2e0fa" stroke-width="2.5"/><g class="v8-bowling-holes" fill="#364b74"><circle cx="36" cy="57" r="4"/><circle cx="49" cy="52" r="4"/><circle cx="55" cy="66" r="4"/></g><g transform="translate(75 9)"><path d="M20 2q-10 0-10 11 1 10 6 19Q3 51 3 69q0 12 17 12t17-12q0-18-13-37 5-9 6-19Q30 2 20 2z" fill="#f2e7df" stroke="#c8cedb" stroke-width="2"/><path d="M13 21h14m-13 5h12" stroke="#c92e53" stroke-width="4"/></g><g transform="translate(106 12) scale(.8) rotate(12 20 45)"><path d="M20 2q-10 0-10 11 1 10 6 19Q3 51 3 69q0 12 17 12t17-12q0-18-13-37 5-9 6-19Q30 2 20 2z" fill="#f2e7df" stroke="#c8cedb" stroke-width="2"/><path d="M13 21h14m-13 5h12" stroke="#c92e53" stroke-width="4"/></g>',
    tree:'<path d="M74 81h12v22H74z" fill="#ad886c"/><path d="M80 12 49 47h14L35 71h20L25 90h110l-30-19h20L97 47h14z" fill="#71948b" stroke="#b6cebd" stroke-width="2.5"/>'+star(80,13,13,'#e5bf7d')+'<g class="v8-tree-lights"><circle cx="65" cy="43" r="4" fill="#eaa1b7"/><circle cx="90" cy="56" r="4" fill="#e5bf7d"/><circle cx="51" cy="77" r="4" fill="#eaa1b7"/><circle cx="106" cy="78" r="4" fill="#c7dbfa"/><circle cx="77" cy="70" r="4" fill="#e5bf7d"/></g>',
    train:'<g class="v8-train"><path d="M25 35q0-18 17-18h65q19 0 19 18v48H25z" fill="#acbfdc" stroke="#e0eafa" stroke-width="2.5"/><rect x="34" y="28" width="37" height="30" rx="4" fill="#3c5071"/><rect x="79" y="28" width="37" height="30" rx="4" fill="#3c5071"/><path d="M35 63h82" stroke="#c73557" stroke-width="6"/><rect x="20" y="77" width="111" height="9" rx="4" fill="#5c6e8e"/><g fill="#26354f" stroke="#b7c8e3" stroke-width="3"><circle cx="45" cy="89" r="10"/><circle cx="106" cy="89" r="10"/></g><circle cx="37" cy="71" r="3" fill="#ffdfaa"/><circle cx="115" cy="71" r="3" fill="#ffdfaa"/></g><path d="M13 104h134M35 101v6m34-6v6m33-6v6m34-6v6" stroke="#a2b3d2" stroke-width="2" stroke-linecap="round"/>',
    backpack:'<path d="M56 22V10q24-14 48 0v12" stroke="#a0b7d0" stroke-width="5" stroke-linecap="round"/><path d="M45 22q35-16 70 0l12 74q-47 20-94 0z" fill="#758f99" stroke="#bbd3d9" stroke-width="3"/><path d="M46 23q34 12 68 0l8 26q-42 18-84 0z" fill="#a0b7b7" stroke="#c6d7d4" stroke-width="2"/><rect x="49" y="60" width="62" height="34" rx="9" fill="#526f84" stroke="#a9c5d5" stroke-width="2"/><path d="M57 69h46" stroke="#e6c18a" stroke-width="2.5" stroke-linecap="round"/><path d="M59 31v30m42-30v30" stroke="#354d65" stroke-width="5"/><rect x="53" y="44" width="12" height="9" rx="2" fill="#dfbb81"/><rect x="95" y="44" width="12" height="9" rx="2" fill="#dfbb81"/>',
    compass:'<circle cx="80" cy="55" r="43" fill="#a58d69" stroke="#f0d6aa" stroke-width="3"/><circle cx="80" cy="55" r="35" fill="#25344f" stroke="#c8d6ed" stroke-width="2"/><path d="M80 24v62M49 55h62" stroke="#a6b8d2" stroke-width="1.5" opacity=".65"/><g class="v8-needle"><path d="m80 24 10 31-10 31-10-31z" fill="#e4c89e"/><path d="M80 24 90 55 80 51 70 55z" fill="#d54a66"/></g><circle cx="80" cy="55" r="3.5" fill="#e9d8bd"/><text x="80" y="18" fill="#f5ead8" font-size="9" font-family="Georgia" text-anchor="middle">N</text>',
    chocolate:'<g transform="rotate(-11 80 55)"><rect x="48" y="8" width="64" height="94" rx="5" fill="#8f5a4a" stroke="#caa08c" stroke-width="2.5"/>'+Array.from({length:9},(_,i)=>'<rect x="'+(55+(i%3)*17)+'" y="'+(15+Math.floor(i/3)*18)+'" width="14" height="15" rx="2" fill="#684038" stroke="#b08067" stroke-width="1"/>').join('')+'<path d="m46 58 16-9 12 9 15-9 11 9 14-7v51H46z" fill="#a83c58" stroke="#e4a5b8" stroke-width="2"/><text x="80" y="83" fill="#fae8d4" font-family="Georgia" font-size="12" font-style="italic" text-anchor="middle">chocolate</text></g>'
  };
  function art(kind){
    if(kind.startsWith('flag-'))return flag(kind.slice(5));
    return artworks[kind]?svg(artworks[kind]):'';
  }
  // A few hand-drawn, non-interactive flourishes occupy the free space around the photos.
  function flourishes(id){
    const h=hash(id), side=h%2?'left':'right';
    return '<span aria-hidden="true" class="v8-flourish v8-flourish-'+side+'"><svg viewBox="0 0 76 112" fill="none"><path d="M24 91Q2 61 40 48T52 8" stroke="currentColor" stroke-width="1" stroke-dasharray="2 6" stroke-linecap="round"/><path d="m52 3 2 8 8 2-8 2-2 8-2-8-8-2 8-2z" fill="currentColor" opacity=".8"/><circle cx="24" cy="91" r="2" fill="currentColor"/><circle cx="61" cy="70" r="1.6" fill="currentColor"/><path d="m12 30 1.5 4.5L18 36l-4.5 1.5L12 42l-1.5-4.5L6 36l4.5-1.5z" fill="currentColor" opacity=".7"/></svg></span>';
  }
  window.ReverieStickers={art,positions,chapterStyle,flourishes};
})();
