/* V11: a little atlas of Joel's confirmed travels. Coordinates mark approximate city or area centres. */
(function(){
  "use strict";
  const c=window.SITE_CONTENT;if(!c)return;
  const raw=[
    ["CN","China","Asia",[["Shenzhen",22.5431,114.0579],["Wuhan",30.5928,114.3055]]],
    ["HK","Hong Kong","Asia",[["Hong Kong",22.3193,114.1694,"area","hongkong"]]],
    ["ID","Indonesia","Asia",[["Bintan",1.10,104.525,"island"],["Batam",1.130,104.053,"island"]]],
    ["PH","Philippines","Asia",[["Balanga",14.6761,120.5361]]],
    ["AU","Australia","Oceania",[["Perth",-31.9523,115.8613]]],
    ["JP","Japan","Asia",[["Tokyo",35.6762,139.6503],["Osaka",34.6937,135.5023],["Kyoto",35.0116,135.7681]]],
    ["KR","South Korea","Asia",[["Jeju",33.36,126.53,"island"],["Busan",35.1796,129.0756],["Seoul",37.5665,126.978]]],
    ["SG","Singapore","Asia",[["Singapore",1.3521,103.8198,"area","singapore"]]],
    ["MY","Malaysia","Asia",[["Johor Bahru",1.4927,103.7414],["Penang",5.414,100.329,"area"]]],
    ["TH","Thailand","Asia",[["Phuket",7.98,98.34,"island"],["Krabi",8.0863,98.9063],["Bangkok",13.7563,100.5018,"city","bangkok"],["Khao Yai",14.43,101.37,"area"],["Nakhon Pathom",13.8196,100.0622]]],
    ["VN","Vietnam","Asia",[["Phu Quoc",10.227,103.965,"island"],["Ho Chi Minh City",10.8231,106.6297]]],
    ["DE","Germany","Europe",[["Kaiserslautern",49.4447,7.769,"city","germany"],["Homburg",49.3204,7.3387],["Mainz",49.9929,8.2473],["Frankfurt",50.1109,8.6821],["Berlin",52.52,13.405],["Heidelberg",49.3988,8.6724],["Mannheim",49.4875,8.466],["Bad Dürkheim",49.4618,8.1724],["Deidesheim",49.4078,8.1857],["Otterberg",49.504,7.77],["Sankt Wendel",49.4672,7.1685],["Bernkastel-Kues",49.9147,7.0769],["Cologne",50.9375,6.9603],["Düsseldorf",51.2277,6.7735],["Munich",48.1351,11.582]]],
    ["CZ","Czechia","Europe",[["Prague",50.0755,14.4378]]],
    ["AT","Austria","Europe",[["Vienna",48.2082,16.3738]]],
    ["SK","Slovakia","Europe",[["Bratislava",48.1486,17.1077]]],
    ["HU","Hungary","Europe",[["Budapest",47.4979,19.0402]]],
    ["PL","Poland","Europe",[["Warsaw",52.2297,21.0122],["Krakow",50.0647,19.945],["Zakopane",49.2992,19.9496]]],
    ["NL","Netherlands","Europe",[["Amsterdam",52.3676,4.9041]]],
    ["LU","Luxembourg","Europe",[["Luxembourg",49.6116,6.1319,"area"]]],
    ["FR","France","Europe",[["Paris",48.8566,2.3522]]],
    ["CH","Switzerland","Europe",[["Geneva",46.2044,6.1432],["Interlaken",46.6863,7.8632],["Grindelwald",46.624,8.04],["St. Moritz",46.4908,9.8355]]],
    ["IT","Italy","Europe",[["Venice",45.4408,12.3155],["Florence",43.7696,11.2558],["Pisa",43.7228,10.4017],["Rome",41.9028,12.4964]]],
    ["VA","Vatican City","Europe",[["Vatican City",41.9029,12.4534,"area"]]],
    ["ES","Spain","Europe",[["Valencia",39.4699,-0.3763],["Barcelona",41.3851,2.1734]]],
    ["US","United States","North America",[["New York",40.7128,-74.006],["Orlando",28.5383,-81.3792]]]
  ];
  const esc=v=>String(v??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
  const fold=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  const slug=s=>fold(s).replace(/ /g,"-");
  const old=new Map((c.places||[]).map(p=>[p.id,p]));
  const regions=["Asia","Europe","Oceania","North America"];
  const groups=raw.map(([code,name,region,stops])=>{
    const places=stops.map(([city,latitude,longitude,kind="city",previousId])=>{
      const id=previousId||code.toLowerCase()+"-"+slug(city);
      const previous=old.get(id)||{};
      return {...previous,id,name,city,code,region,kind,latitude,longitude,isSample:false,colour:previous.colour||"blue",note:previous.note||"",photos:previous.photos||[]};
    });
    return {code,name,region,places};
  });
  const places=groups.flatMap(g=>g.places);
  const byPlace=new Map(places.map(p=>[p.id,p]));
  const byGroup=new Map(groups.map(g=>[g.code,g]));
  const get=(code,name)=>groups.find(g=>g.code===code)?.places.find(p=>p.city===name);
  const photo=(src,caption,alt=caption)=>({src,caption,alt});
  const set=(code,name,info)=>{const p=get(code,name);if(p)Object.assign(p,info);};
  set("US","Orlando",{note:"I was at Walt Disney World in Orlando because my sister was doing her internship there, and we celebrated her 21st there."});
  set("PH","Balanga",{note:"Balanga, Bataan. My Youth Expedition Project in September 2024 took place in nearby Abucay.",photos:[photo("assets/photos/stories/yep-abucay-group.webp","YEP in Abucay, Bataan, 15 to 27 September 2024","Group photograph from the Youth Expedition Project in Abucay")],dates:"Bataan, 2024"});
  set("KR","Jeju",{note:"A little time by the sea, from the Seoul and Jeju family album.",dates:"March 2025",photos:[photo("assets/photos/timeline/jeju-coast.webp","a little view of Jeju","A coastal view from the Jeju album")]});
  set("IT","Venice",{note:"A little evening view over the canal, from our Europe album.",dates:"December 2022",photos:[photo("assets/photos/timeline/venice-evening.webp","Venice after sunset","A canal in Venice at dusk")]});
  set("TH","Khao Yai",{note:"Somewhere near a waterfall.",dates:"October 2025",photos:[photo("assets/photos/timeline/khao-yai-waterfall.webp","somewhere near a waterfall"),photo("assets/photos/timeline/khao-yai-green.webp","all this green")]});
  // Earlier German portraits belong to the chapter, not necessarily the city in which they were taken.
  const germany=get("DE","Kaiserslautern");
  if(germany)germany.photos=germany.photos.map(p=>({...p,caption:p.caption+" (from my Germany chapter)"}));
  set("DE","Bernkastel-Kues",{dates:"5 December 2026",note:"A December visit to Bernkastel-Kues, with the old town, the Moselle valley and the lights after dark.",photos:[photo("assets/photos/joel-mountain-view.webp","Bernkastel-Kues, 5 December 2026","Joel on a viewing platform above Bernkastel-Kues")]});
  c.places=places;
  const count=places.length;
  const point=p=>({x:(p.longitude+180)*1000/360,y:(90-p.latitude)*500/180});
  const regionCentres={"Asia":[115,24],"Europe":[13,50],"Oceania":[115.86,-31.95],"North America":[-77,35]};
  const flag=code=>[...code].map(l=>String.fromCodePoint(0x1f1e6+l.charCodeAt(0)-65)).join("");
  const groupCard=(g,i)=>`<button type="button" class="v11-passport" data-atlas-group="${g.code}" data-atlas-card="${g.code}" data-atlas-region-value="${esc(g.region)}" aria-pressed="false" style="--stamp-tilt:${[-4,3,-2,4,0][i%5]}deg"><span class="v11-passport-top"><span>${esc(g.region)}</span><span>✦</span></span><span class="v11-stamp"><span class="v11-flag" aria-hidden="true">${flag(g.code)}</span><b>${g.code}</b><small>been here</small></span><span class="v11-passport-name">${esc(g.name)}</span><span class="v11-passport-count">${g.places.length} ${g.places.length===1?"little stop":"little stops"}</span></button>`;
  function render(){
    return `<section class="v11-atlas" id="reverie-travel-atlas" aria-labelledby="v11-atlas-title">
      <div class="v11-atlas-title"><div><p class="eyebrow">MY LITTLE TRAVEL ATLAS</p><h2 id="v11-atlas-title">somewhere, <em>out there.</em></h2><p class="handwritten">more stamps, less sitting still.</p></div><div class="v11-statline"><div><b>${count}</b><span>places</span></div><div><b>${groups.length}</b><span>destination groups</span></div><div><b>${regions.length}</b><span>regions</span></div></div></div>
      <div class="v11-atlas-toolbar"><div class="v11-region-filters" role="group" aria-label="Filter atlas by region">${["World",...regions].map(region=>`<button type="button" data-atlas-region="${esc(region)}" aria-pressed="${region==="World"}">${esc(region)}</button>`).join("")}</div><div class="v11-atlas-search"><label for="v11-place-search" class="v11-visually-hidden">Find a country or place</label><span aria-hidden="true" class="v11-search-icon">⌕</span><input id="v11-place-search" type="search" placeholder="find a place…" autocomplete="off" aria-controls="v11-search-results"><div class="v11-search-results" id="v11-search-results" aria-live="polite" hidden></div></div></div>
      <div class="v11-atlas-layout">
        <div class="v11-map-paper"><div class="v11-map-header"><div><span class="v11-map-kicker">A CONSTELLATION OF PLACES</span><h3 id="v11-map-title">the whole world.</h3></div><div class="v11-map-controls" role="group" aria-label="Map controls"><button type="button" data-atlas-zoom="in" aria-label="Zoom in">+</button><button type="button" data-atlas-zoom="out" aria-label="Zoom out">−</button><button type="button" data-atlas-reset aria-label="Reset map to world view">◎</button></div></div>
          <div class="v11-map-shell"><svg class="v11-atlas-map" id="v11-atlas-map" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Interactive map of Joel's visited places. Choose a region or country to explore."><image href="./assets/travel-atlas.svg" width="1000" height="500" x="0" y="0" class="v14-base-map" /><image width="1000" height="500" x="0" y="0" class="v14-detail-map" visibility="hidden" /><g class="v11-map-grid" aria-hidden="true"></g><g class="v11-map-stars" aria-hidden="true"></g><g class="v11-map-markers"></g></svg><span class="v11-compass" aria-hidden="true">N<br>✧</span></div>
          <div class="v11-map-caption"><span><i></i> places I've been</span><span>tap a star · drag to wander · zoom in to see more</span></div>
        </div>
        <aside class="v11-atlas-detail" id="v11-atlas-detail" aria-live="polite"><div class="v11-detail-kicker">MY PASSPORT, SO FAR</div><h3>pick a little <em>detour.</em></h3><p>Choose a region on the map or a stamp below. Every dot is somewhere I've been.</p><div class="v11-region-summary">${regions.map(r=>`<button type="button" data-atlas-region="${esc(r)}"><span>${esc(r)}</span><b>${places.filter(p=>p.region===r).length} ↗</b></button>`).join("")}</div><span class="handwritten v11-detail-aside">still finding the next thing to do.</span></aside>
      </div>
      <div class="v11-passport-section"><div class="v11-passport-heading"><div><p class="eyebrow">STAMPS FROM ELSEWHERE</p><h3>my little <em>passport.</em></h3></div><div class="v11-rail-arrows" role="group" aria-label="Scroll passport collection"><button type="button" data-atlas-rail="-1" aria-label="Previous passport stamps">←</button><button type="button" data-atlas-rail="1" aria-label="Next passport stamps">→</button></div></div><p class="v11-rail-hint" id="v11-rail-hint">Swipe or scroll sideways. Pick a stamp to open the places in it.</p><div class="v11-passport-rail" role="group" aria-label="Visited countries and territories" tabindex="0">${groups.map(groupCard).join("")}</div></div>
      <p class="v11-map-attribution">A personal travel record, not a navigation map. Pins use approximate city or area centres. No dates are assumed for the undated trips. Map outlines: 1:110m world overview and 1:10m regional detail. <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a>.</p>
    </section>`;
  }
  function searchItems(){return [...groups.map(g=>({title:g.name,description:g.places.map(p=>p.city).join(", "),route:"travel"})),...places.map(p=>({title:p.city,description:p.name+" · my travel atlas",route:"travel"}))];}
  let cleanup=null;
  function mount(root=document.getElementById("reverie-travel-atlas")){
    if(cleanup){cleanup();cleanup=null;}if(!root)return;
    const map=root.querySelector("#v11-atlas-map"),stars=map.querySelector(".v11-map-stars"),markers=map.querySelector(".v11-map-markers"),grid=map.querySelector(".v11-map-grid"),detail=root.querySelector("#v11-atlas-detail"),title=root.querySelector("#v11-map-title"),rail=root.querySelector(".v11-passport-rail"),input=root.querySelector("#v11-place-search"),results=root.querySelector("#v11-search-results");
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    const world={x:0,y:0,w:1000,h:500};
    const baseMap=map.querySelector(".v14-base-map"),detailMap=map.querySelector(".v14-detail-map");
    const detailFiles={"Asia":"asia","Europe":"europe","Oceania":"oceania","North America":"america"};
    let detailRegion="",detailSerial=0;
    function switchMap(){
      if(region===detailRegion)return;
      detailRegion=region;const serial=++detailSerial;
      baseMap.setAttribute("visibility","visible");detailMap.setAttribute("visibility","hidden");
      if(!detailFiles[region]){detailMap.removeAttribute("href");return;}
      const src="./assets/atlas-detail-"+detailFiles[region]+".svg?v=14";
      const preload=new Image();
      preload.onload=()=>{if(serial!==detailSerial||!root.isConnected)return;detailMap.setAttribute("href",src);detailMap.setAttribute("visibility","visible");baseMap.setAttribute("visibility","hidden");};
      preload.onerror=()=>{if(serial===detailSerial){baseMap.setAttribute("visibility","visible");detailMap.setAttribute("visibility","hidden");}};
      preload.src=src;
    }
    const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
    let region="World",group=null,city=null,view={...world},goal={...world},raf=0,pan=null,railDrag=null,suppressClick=false;
    const ratio=()=>map.clientWidth&&map.clientHeight?clamp(map.clientWidth/map.clientHeight,1,2.5):1.9;
    const fit=(list,minW=18,minH=12,pad=1.35)=>{
      const pts=list.map(point);if(!pts.length)return {...world};
      const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
      const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
      let w=Math.max(minW,(Math.max(...xs)-Math.min(...xs))*pad),h=Math.max(minH,(Math.max(...ys)-Math.min(...ys))*pad);
      const r=ratio();if(w/h<r)w=h*r;else h=w/r;
      if(w>1000||h>500)return {...world};
      return bounded({x:cx-w/2,y:cy-h/2,w,h});
    };
    function bounded(v){
      let w=clamp(v.w,.10,1000),h=clamp(v.h,.055,500);
      return {x:clamp(v.x,0,1000-w),y:clamp(v.y,0,500-h),w,h};
    }
    function unit(){return Math.max(view.w/Math.max(1,map.clientWidth),view.h/Math.max(1,map.clientHeight));}
    function paintView(){
      map.setAttribute("viewBox",[view.x,view.y,view.w,view.h].map(n=>n.toFixed(5)).join(" "));
      const s=unit();
      stars.querySelectorAll("circle").forEach(el=>el.setAttribute("r",String(1.7*s)));
      markers.querySelectorAll("[data-map-x]").forEach(el=>el.setAttribute("transform",`translate(${el.dataset.mapX} ${el.dataset.mapY}) scale(${s})`));
    }
    function move(next,animate=true){
      if(raf)cancelAnimationFrame(raf);raf=0;goal=bounded(next);
      if(!animate||reduced.matches){view={...goal};paintView();return;}
      const start={...view},begin=performance.now();
      const frame=now=>{if(!root.isConnected)return;const t=clamp((now-begin)/430,0,1),e=1-Math.pow(1-t,3);view={x:start.x+(goal.x-start.x)*e,y:start.y+(goal.y-start.y)*e,w:start.w+(goal.w-start.w)*e,h:start.h+(goal.h-start.h)*e};paintView();if(t<1)raf=requestAnimationFrame(frame);else raf=0;};
      raf=requestAnimationFrame(frame);
    }
    function visiblePlaces(){return group?group.places:region==="World"?places:places.filter(p=>p.region===region);}
    function mark(p,attrs,label,number,type,selected=false){
      const xy=point(p),text=esc(label);
      return `<g class="v11-map-marker v11-marker-${type}${selected?" is-selected":""}" role="button" tabindex="0" aria-label="${text}" ${attrs} data-map-x="${xy.x}" data-map-y="${xy.y}"><title>${text}</title><circle class="v11-marker-hit" r="15"/><circle class="v11-marker-halo" r="${type==="city"?9:15}"/><circle class="v11-marker-dot" r="${type==="city"?4.3:12}"/>${number!==null?`<text class="v11-marker-count" text-anchor="middle" y="3.5">${number}</text>`:""}<text class="v11-marker-label" text-anchor="middle" y="-19">${text}</text></g>`;
    }
    function paintMarkers(){
      switchMap();
      stars.innerHTML=visiblePlaces().map(p=>{const xy=point(p);return `<circle cx="${xy.x}" cy="${xy.y}" r="1.5" class="v11-visited-star"/>`;}).join("");
      if(group){markers.innerHTML=group.places.map(p=>mark(p,`data-atlas-city="${esc(p.id)}"`,p.city,null,"city",city?.id===p.id)).join("");}
      else if(region==="World"){markers.innerHTML=regions.map(r=>{const a=regionCentres[r];return mark({longitude:a[0],latitude:a[1]},`data-atlas-region="${esc(r)}"`,r,places.filter(p=>p.region===r).length,"region");}).join("");}
      else {markers.innerHTML=groups.filter(g=>g.region===region).map(g=>mark(g.places[0],`data-atlas-group="${g.code}"`,g.name,g.places.length,"group")).join("");}
      paintView();
    }
    function updatePressed(){
      root.querySelectorAll(".v11-region-filters [data-atlas-region]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.atlasRegion===region)));
      rail.querySelectorAll("[data-atlas-card]").forEach(b=>{b.hidden=region!=="World"&&b.dataset.atlasRegionValue!==region;b.setAttribute("aria-pressed",String(b.dataset.atlasGroup===group?.code));});
      root.querySelector("#v11-rail-hint").textContent=region==="World"?"Swipe or scroll sideways. Pick a stamp to open the places in it.":`${groups.filter(g=>g.region===region).length} stamps in ${region}. Pick one to see its places.`;
    }
    const regionSummary=()=>`<div class="v11-region-summary">${regions.map(r=>`<button type="button" data-atlas-region="${esc(r)}"><span>${esc(r)}</span><b>${places.filter(p=>p.region===r).length} ↗</b></button>`).join("")}</div>`;
    function paintDetail(){
      if(!group){
        if(region==="World"){
          detail.innerHTML=`<div class="v11-detail-kicker">MY PASSPORT, SO FAR</div><h3>pick a little <em>detour.</em></h3><p>Choose a region on the map or a stamp below. Every dot is somewhere I've been.</p>${regionSummary()}<span class="handwritten v11-detail-aside">still finding the next thing to do.</span>`;
        }else{
          const list=groups.filter(g=>g.region===region);
          detail.innerHTML=`<div class="v11-detail-kicker">${list.length} DESTINATION GROUPS · ${visiblePlaces().length} PLACES</div><h3>${esc(region)}<em>.</em></h3><p>Pick a country or territory to open its little collection.</p><div class="v11-region-summary">${list.map(g=>`<button type="button" data-atlas-group="${g.code}"><span><span aria-hidden="true">${flag(g.code)}</span> ${esc(g.name)}</span><b>${g.places.length} ↗</b></button>`).join("")}</div>`;
        }
        return;
      }
      const placesHTML=group.places.map(p=>`<button type="button" data-atlas-city="${esc(p.id)}" aria-pressed="${city?.id===p.id}"><span class="v11-city-dot" aria-hidden="true">✦</span>${esc(p.city)}</button>`).join("");
      const p=city,first=p?.photos?.[0],safe=first&&/^(?:assets\/)[a-zA-Z0-9_./ -]+$/.test(first.src)&&!first.src.includes("..");
      const story=p?`<div class="v11-place-memory"><p class="v11-detail-kicker">${p.kind==="city"?"A LITTLE STOP":"A LITTLE PLACE"}${p.dates?" · "+esc(p.dates):""}</p><h4>${esc(p.city)}</h4>${safe?`<figure><img src="${esc(first.src)}" alt="${esc(first.alt||first.caption||p.city)}" loading="lazy"><figcaption>${esc(first.caption||"")}</figcaption></figure>`:""}${p.note?`<p>${esc(p.note)}</p>`:`<p class="muted">A pin for now. Photos and stories to come.</p>`}${p.photos.length?`<button type="button" class="text-link v11-open-album" data-place-album="${esc(p.id)}">open the little album ↗</button>`:""}</div>`:"<p class=\"handwritten v11-detail-aside\">pick a place for a closer look.</p>";
      detail.innerHTML=`<div class="v11-detail-kicker"><button type="button" data-atlas-region="${esc(region)}">‹ ${esc(region)}</button><span>${group.places.length} ${group.places.length===1?"STOP":"STOPS"}</span></div><div class="v11-detail-country"><span class="v11-detail-flag" aria-hidden="true">${flag(group.code)}</span><h3>${esc(group.name)}<em>.</em></h3></div><div class="v11-city-list" role="group" aria-label="Places in ${esc(group.name)}">${placesHTML}</div>${story}`;
    }
    function sync(){title.textContent=city?city.city+".":group?group.name+".":region==="World"?"the whole world.":region+".";paintMarkers();paintDetail();updatePressed();}
    function setRegion(r){if(r!=="World"&&!regions.includes(r))return;region=r;group=null;city=null;sync();rail.scrollLeft=0;move(r==="World"?world:fit(visiblePlaces(),r==="Oceania"?170:85,r==="Oceania"?95:38,1.48));}
    function setGroup(code,keepCity=false){const g=byGroup.get(code);if(!g)return;region=g.region;group=g;city=keepCity?city:(g.places.length===1?g.places[0]:null);sync();move(fit(g.places,1.8,1.0,1.8));const card=rail.querySelector(`[data-atlas-card="${code}"]`);if(card){const x=card.getBoundingClientRect().left-rail.getBoundingClientRect().left+rail.scrollLeft;rail.scrollTo({left:Math.max(0,x-(rail.clientWidth-card.offsetWidth)/2),behavior:reduced.matches?"auto":"smooth"});}}
    function setCity(id){const p=byPlace.get(id);if(!p)return;group=byGroup.get(p.code);region=p.region;city=p;sync();move(fit([p],p.kind==="island"?1.8:.65,p.kind==="island"?1.0:.36,1));results.hidden=true;}
    function zoom(factor){const a=city?point(city):{x:view.x+view.w/2,y:view.y+view.h/2};const w=view.w*factor,h=view.h*factor;if(w>=1000||h>=500){move(world);return;}if(w<.10||h<.055)return;const fx=clamp((a.x-view.x)/view.w,0,1),fy=clamp((a.y-view.y)/view.h,0,1);move({x:a.x-w*fx,y:a.y-h*fy,w,h});}
    function search(){
      const q=fold(input.value);if(!q){results.hidden=true;results.innerHTML="";return;}
      const aliases={"bintang":"bintan","america":"united states","shen zhen":"shenzhen","nakhom pathom":"nakhon pathom","ho chi minh":"ho chi minh city","kraków":"krakow"};
      const needle=aliases[q]||q;
      const matchingGroups=groups.filter(g=>fold(g.name).includes(needle)||fold(g.code)===needle);
      const matchingPlaces=places.filter(p=>fold(p.city).includes(needle));
      const items=[...matchingGroups.map(g=>`<button type="button" data-atlas-group="${g.code}"><span>${esc(g.name)}</span><small>${g.places.length} places</small></button>`),...matchingPlaces.map(p=>`<button type="button" data-atlas-city="${esc(p.id)}"><span>${esc(p.city)}</span><small>${esc(p.name)}</small></button>`)];
      results.innerHTML=items.length?`<p class="v11-search-count">${items.length} ${items.length===1?"match":"matches"}</p>${items.join("")}`:`<p>No places found.</p>`;results.hidden=false;
    }
    function handleAction(el){
      if(!el)return false;
      if(el.hasAttribute("data-atlas-region"))setRegion(el.dataset.atlasRegion);
      else if(el.hasAttribute("data-atlas-group"))setGroup(el.dataset.atlasGroup);
      else if(el.hasAttribute("data-atlas-city"))setCity(el.dataset.atlasCity);
      else if(el.hasAttribute("data-atlas-reset"))setRegion("World");
      else if(el.hasAttribute("data-atlas-zoom"))zoom(el.dataset.atlasZoom==="in"?.60:1.55);
      else if(el.hasAttribute("data-atlas-rail"))rail.scrollBy({left:Number(el.dataset.atlasRail)*Math.max(250,rail.clientWidth*.75),behavior:reduced.matches?"auto":"smooth"});
      else return false;
      if(results.contains(el)){input.value="";results.hidden=true;}
      return true;
    }
    const actionSelector="[data-atlas-region],[data-atlas-group],[data-atlas-city],[data-atlas-reset],[data-atlas-zoom],[data-atlas-rail]";
    root.addEventListener("click",e=>{if(suppressClick){suppressClick=false;e.preventDefault();e.stopPropagation();return;}const target=e.target.closest(actionSelector);if(target){handleAction(target);}if(!e.target.closest(".v11-atlas-search"))results.hidden=true;},true);
    root.addEventListener("keydown",e=>{if(e.key==="Escape"){results.hidden=true;return;}if(e.target instanceof SVGElement&&(e.key==="Enter"||e.key===" ")){const target=e.target.closest(actionSelector);if(target){e.preventDefault();handleAction(target);}}});
    input.addEventListener("input",search);input.addEventListener("focus",()=>{if(input.value)search();});input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!results.hidden){const first=results.querySelector("button");if(first){e.preventDefault();handleAction(first);}}});
    grid.innerHTML=Array.from({length:11},(_,i)=>`<path d="M${i*100} 0v500"/>`).join("")+Array.from({length:6},(_,i)=>`<path d="M0 ${i*100}h1000"/>`).join("");
    map.addEventListener("pointerdown",e=>{if(e.button!==0||e.target.closest(actionSelector))return;if(raf){cancelAnimationFrame(raf);raf=0;}pan={id:e.pointerId,x:e.clientX,y:e.clientY,view:{...view},scale:unit()};map.setPointerCapture(e.pointerId);map.classList.add("is-dragging");});
    map.addEventListener("pointermove",e=>{if(!pan||pan.id!==e.pointerId)return;view=bounded({...pan.view,x:pan.view.x-(e.clientX-pan.x)*pan.scale,y:pan.view.y-(e.clientY-pan.y)*pan.scale});goal={...view};paintView();});
    function endPan(e){if(!pan||pan.id!==e.pointerId)return;pan=null;map.classList.remove("is-dragging");try{map.releasePointerCapture(e.pointerId);}catch(_){}}
    map.addEventListener("pointerup",endPan);map.addEventListener("pointercancel",endPan);
    map.addEventListener("wheel",e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();zoom(e.deltaY<0?.75:1.33);}},{passive:false});
    // Native touch scrolling for the passport rail; mouse dragging doesn't accidentally open a stamp.
    rail.addEventListener("pointerdown",e=>{if(e.pointerType==="touch"||e.button!==0)return;railDrag={id:e.pointerId,x:e.clientX,left:rail.scrollLeft,moved:false};});
    rail.addEventListener("pointermove",e=>{if(!railDrag||railDrag.id!==e.pointerId)return;const dx=e.clientX-railDrag.x;if(Math.abs(dx)>7&&!railDrag.moved){railDrag.moved=true;rail.setPointerCapture(e.pointerId);rail.classList.add("is-dragging");}if(railDrag.moved){rail.scrollLeft=railDrag.left-dx;e.preventDefault();}});
    function endRail(e){if(!railDrag||railDrag.id!==e.pointerId)return;const moved=railDrag.moved;railDrag=null;rail.classList.remove("is-dragging");if(moved){suppressClick=true;setTimeout(()=>{suppressClick=false;},0);}try{rail.releasePointerCapture(e.pointerId);}catch(_){}}
    rail.addEventListener("pointerup",endRail);rail.addEventListener("pointercancel",endRail);rail.addEventListener("pointerleave",e=>{if(railDrag&&!railDrag.moved)railDrag=null;});
    rail.addEventListener("keydown",e=>{if(e.target===rail&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();rail.scrollBy({left:e.key==="ArrowRight"?230:-230,behavior:reduced.matches?"auto":"smooth"});}});
    const resize=()=>{if(!root.isConnected){cleanup?.();return;}paintView();};
    const obs=typeof ResizeObserver==="function"?new ResizeObserver(resize):null;obs?.observe(map);
    const routeChange=()=>{if(!root.isConnected)cleanup?.();};
    window.addEventListener("hashchange",routeChange);window.addEventListener("resize",resize,{passive:true});
    cleanup=()=>{if(raf)cancelAnimationFrame(raf);obs?.disconnect();window.removeEventListener("hashchange",routeChange);window.removeEventListener("resize",resize);cleanup=null;};
    sync();move(world,false);
  }
  window.ReverieAtlas={render,mount,searchItems,groups,places,point,regions};
})();
