/* JOEL'S REVERIE — the constellation wall.
   Browser-local prototype. A public shared wall needs a real backend, moderation,
   rate limiting, privacy policy and abuse controls before launch. */
(function () {
  'use strict';
  const KEY = 'joel-reverie-board-v1';
  const PREVIOUS_KEY = 'after-hours-guestbook-v1';
  const SIZE = {width: 2100, height: 1360};
  const MAP = {left:230,top:160,width:1640,height:1040,west:103.52,north:1.525,scale:2500};
  const toBoard=(lon,lat)=>({x:MAP.left+(lon-MAP.west)*MAP.scale,y:MAP.top+(MAP.north-lat)*MAP.scale});
  const MAX_NOTES = 60;
  const liveConfig = window.REVERIE_GUESTBOOK || {};
  const dbUrl = String(liveConfig.projectUrl || '').replace(/\/+$/, '');
  const dbKey = String(liveConfig.anonKey || '').trim();
  const liveMode = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(dbUrl) && dbKey.length > 10;
  const liveEndpoint = dbUrl + '/rest/v1/guest_notes';
  // New Supabase publishable keys are NOT JWTs: send on apikey, not Bearer.
  const liveHeaders = () => dbKey.startsWith('eyJ')
    ? {'apikey': dbKey, 'Authorization': 'Bearer ' + dbKey}
    : {'apikey': dbKey};
  let liveRefreshTimer = null;
  let posting = false;

  const glyphs = {star:'✦', heart:'♡', music:'♫', coffee:'☕'};
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const escape = str => String(str ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let notes = [];
  let viewport, world, layer, marker, form, bubble, panel;
  let scale = .68, tx = 0, ty = 0;
  let motion = null, pendingPosition = null, isChoosing = false;

  function load() {
    if (liveMode) { notes=[]; return; }
    try {
      let current = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!Array.isArray(current)) {
        const previous = JSON.parse(localStorage.getItem(PREVIOUS_KEY) || '[]');
        current = Array.isArray(previous) ? previous.map((n, i) => ({
          id: String(n.id || `old-${i}`), name: String(n.name || 'a guest'),
          message: String(n.message || ''), stamp: n.stamp === 'song' ? 'music' : n.stamp || 'star',
          kind: 'sticky', x: 810 + i % 4 * 210, y: 440 + Math.floor(i / 4) * 195
        })) : [];
      }
      notes = current.filter(n => n && typeof n.id === 'string' && typeof n.name === 'string' && typeof n.message === 'string')
        .slice(0, MAX_NOTES).map(n => ({
          id: n.id, name: n.name.slice(0,40), message:n.message.slice(0,320),
          stamp: glyphs[n.stamp] ? n.stamp : 'star', kind:n.kind === 'pin' ? 'pin' : 'sticky',
          x:clamp(Number(n.x) || 500,40,SIZE.width-40), y:clamp(Number(n.y) || 400,40,SIZE.height-40)
        }));
    } catch (e) { notes = []; }
  }
  function save() {
    if (liveMode) return true; // An open shared board is read-only except for new notes.
    try { localStorage.setItem(KEY, JSON.stringify(notes)); return true; }
    catch (e) { return false; }
  }
  function noteHTML(n, i) {
    const stamp = glyphs[n.stamp] || '✦';
    const deleteButton = liveMode ? '' : `<button type="button" class="pin-remove" data-board-remove="${escape(n.id)}" aria-label="Remove message from ${escape(n.name)}">×</button>`;
    if (n.kind === 'pin') {
      return `<article class="board-note board-note-pin tone-${i%4}" tabindex="0" data-board-id="${escape(n.id)}" aria-label="Map pin from ${escape(n.name)}. ${escape(n.message)}" style="left:${n.x}px;top:${n.y}px"><span class="pin-dot" aria-hidden="true"></span><div class="pin-popup" role="note"><strong>${escape(n.name)}</strong>${n.message?`<p>${escape(n.message)}</p>`:''}${deleteButton}</div></article>`;
    }
    return `<article class="board-note board-note-sticky tone-${i%4}" tabindex="0" data-board-id="${escape(n.id)}" aria-label="Note from ${escape(n.name)}: ${escape(n.message)}" style="left:${n.x}px;top:${n.y}px;--angle:${[-2,2,1,-1][i%4]}deg"><span class="note-pinhead" aria-hidden="true">${stamp}</span><p>${escape(n.message)}</p><footer><span>${escape(n.name)}</span>${deleteButton}</footer></article>`;
  }

  function render() {
    if (!layer) return;
    layer.innerHTML = notes.map(noteHTML).join('');
    const count = document.getElementById('board-count');
    if (count) count.textContent = notes.length ? `${notes.length} note${notes.length===1?'':'s'} ${liveMode?'shared with everyone':'on this device'}` : 'a sky waiting for the first note';
  }
  async function refreshLive() {
    if (!liveMode || !document.getElementById('pinboard-viewport')) return;
    try {
      const response=await fetch(liveEndpoint + '?select=id,name,message,stamp,kind,x,y,created_at&order=created_at.desc&limit=250', {
        headers:liveHeaders(),cache:'no-store'
      });
      if(!response.ok) throw new Error('Shared notes unavailable ('+response.status+').');
      const list=await response.json();
      if(!Array.isArray(list)) throw new Error('Unexpected shared notes response.');
      notes=list.filter(n=>n&&typeof n.id==='string'&&typeof n.name==='string'&&typeof n.message==='string').map(n=>({
        id:n.id,name:n.name.slice(0,40),message:n.message.slice(0,320),stamp:glyphs[n.stamp]?n.stamp:'star',kind:n.kind==='pin'?'pin':'sticky',
        x:clamp(Number(n.x)||500,40,SIZE.width-40),y:clamp(Number(n.y)||400,40,SIZE.height-40)
      }));
      render();
      const status=document.getElementById('board-mode-label');if(status)status.textContent='✦ LIVE / PUBLIC NOTES APPEAR AS SOON AS THEY ARE SENT';
      const notice=document.getElementById('board-data-notice');if(notice)notice.textContent='This is a public board: messages are visible to everyone as soon as they are posted. Please be kind. Joel can remove messages in the Supabase dashboard.';
    } catch (e) {
      const status=document.getElementById('board-mode-label');if(status)status.textContent='CAN’T REACH THE SHARED BOARD';
      setStatus('Could not load public notes. Please check the guestbook setup or try again.');
    }
  }
  function transform() {
    if (!world) return;
    const margin=Math.min(110,viewport.clientWidth*.3,viewport.clientHeight*.3);
    tx=clamp(tx,margin-SIZE.width*scale,viewport.clientWidth-margin);
    ty=clamp(ty,margin-SIZE.height*scale,viewport.clientHeight-margin);
    world.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${scale})`;
    world.style.setProperty('--pin-inverse',(1/scale).toFixed(4));
    const out=document.querySelector('[data-board-zoom="out"]');if(out)out.disabled=scale<=minScale()+.001;
    const inside=document.querySelector('[data-board-zoom="in"]');if(inside)inside.disabled=scale>=2.3-.001;
    const value = document.getElementById('board-zoom-value');
    if (value) value.textContent = `${Math.round(scale*100)}%`;
  }
  function minScale() {
    if (!viewport) return .5;
    return clamp(Math.min((viewport.clientWidth-24)/MAP.width,(viewport.clientHeight-24)/MAP.height),.14,1.05);
  }
  function recenter() {
    if (!viewport) return;
    const w=viewport.clientWidth, h=viewport.clientHeight;
    scale=minScale();
    tx=(w-SIZE.width*scale)/2;
    ty=(h-SIZE.height*scale)/2;
    transform();
  }
  function zoomTo(amount, screenX, screenY) {
    const cx=Number.isFinite(screenX)?screenX:viewport.clientWidth/2;
    const cy=Number.isFinite(screenY)?screenY:viewport.clientHeight/2;
    const wx=(cx-tx)/scale,wy=(cy-ty)/scale;
    scale=clamp(amount,minScale(),2.3);
    tx=cx-wx*scale;
    ty=cy-wy*scale;
    transform();
  }

  function point(event) {
    const r=viewport.getBoundingClientRect();
    return {x:clamp((event.clientX-r.left-tx)/scale,35,SIZE.width-35),y:clamp((event.clientY-r.top-ty)/scale,35,SIZE.height-35)};
  }
  function setStatus(s) {
    const node=document.getElementById('board-message');
    if (node) node.textContent=s;
  }
  function previewPosition(position) {
    if (!marker) return;
    marker.hidden = !position;
    if (!position) return;
    marker.style.left=position.x+'px';marker.style.top=position.y+'px';
  }
  function choosePosition() {
    isChoosing=!isChoosing;
    viewport.classList.toggle('choosing-position',isChoosing);
    document.getElementById('board-pick-location')?.setAttribute('aria-pressed',String(isChoosing));
    const label=document.getElementById('board-location-status');
    if(isChoosing){const select=document.getElementById('board-place-select');if(select)select.value='';}
    if (label) label.textContent=isChoosing?'Now tap a spot on the island or in the ocean to leave your note.':'Or just leave it to the stars.';
    if (!isChoosing) {pendingPosition=null;previewPosition(null);}
  }
  function onPointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target.closest('[data-board-remove]')) return;
    const noteElement=e.target.closest('[data-board-id]');
    if (isChoosing && !noteElement) {
      e.preventDefault();
      pendingPosition=point(e);previewPosition(pendingPosition);isChoosing=false;
      viewport.classList.remove('choosing-position');
      const label=document.getElementById('board-location-status');
      if(label) label.textContent='Spot selected. Write your note and pin it!';
      document.getElementById('board-pick-location')?.setAttribute('aria-pressed','false');
      return;
    }
    const note=!liveMode && noteElement && notes.find(n=>n.id===noteElement.dataset.boardId);
    motion={pointer:e.pointerId,x:e.clientX,y:e.clientY,startX:tx,startY:ty,note,
      noteX:note?.x||0,noteY:note?.y||0,el:noteElement,moved:false};
    try {viewport.setPointerCapture(e.pointerId);} catch (_) {}
    viewport.classList.add('is-panning');
    if (noteElement) noteElement.classList.add('is-dragging');
    e.preventDefault();
  }
  function onPointerMove(e) {
    if (!motion || motion.pointer!==e.pointerId) return;
    const dx=e.clientX-motion.x,dy=e.clientY-motion.y;
    if (Math.abs(dx)+Math.abs(dy) > 4) motion.moved=true;
    if (motion.note) {
      motion.note.x=clamp(motion.noteX+dx/scale,35,SIZE.width-35);
      motion.note.y=clamp(motion.noteY+dy/scale,35,SIZE.height-35);
      motion.el.style.left=motion.note.x+'px';motion.el.style.top=motion.note.y+'px';
    } else {tx=motion.startX+dx;ty=motion.startY+dy;transform();}
  }
  function onPointerEnd(e) {
    if (!motion || e.pointerId!==motion.pointer) return;
    if (motion.note && motion.moved) save();
    if (!motion.moved && motion.el?.classList.contains('board-note-pin')) {
      const wasOpen=motion.el.dataset.pinOpen==='true';
      layer.querySelectorAll('[data-pin-open]').forEach(n=>delete n.dataset.pinOpen);
      if(!wasOpen){motion.el.dataset.pinOpen='true';motion.el.focus({preventScroll:true});}else motion.el.blur();
    } else if(!motion.el && !motion.moved){layer.querySelectorAll('[data-pin-open]').forEach(n=>delete n.dataset.pinOpen);}

    motion.el?.classList.remove('is-dragging');
    motion=null;
    viewport.classList.remove('is-panning');
    try {viewport.releasePointerCapture(e.pointerId);} catch (_) {}
  }
  function onBoardKeyboard(e) {
    if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    const noteNode=e.target.closest('[data-board-id]');
    const note=noteNode && notes.find(n=>n.id===noteNode.dataset.boardId);
    const delta=e.shiftKey?95:38;
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault();
      const dx=e.key==='ArrowRight'?delta:e.key==='ArrowLeft'?-delta:0;
      const dy=e.key==='ArrowDown'?delta:e.key==='ArrowUp'?-delta:0;
      if (note && !liveMode) {
        note.x=clamp(note.x+dx/scale,35,SIZE.width-35);
        note.y=clamp(note.y+dy/scale,35,SIZE.height-35);
        noteNode.style.left=note.x+'px';noteNode.style.top=note.y+'px'; save();
      } else { tx+=dx;ty+=dy;transform(); }
    } else if (['+','='].includes(e.key)) { e.preventDefault();zoomTo(scale*1.14); }
    else if (e.key==='-') { e.preventDefault();zoomTo(scale/1.14); }
  }
  async function onSubmit(e) {
    e.preventDefault();
    if (!form.reportValidity() || posting) return;
    if (!liveMode && notes.length>=MAX_NOTES) {setStatus('This preview holds 60 notes. Remove an old one to add another.');return;}
    const data=new FormData(form);
    const name=String(data.get('name')||'').trim().slice(0,40);
    const message=String(data.get('message')||'').trim().slice(0,320);
    const kind=data.get('kind')==='pin'?'pin':'sticky';
    if (!name || (!message && kind==='sticky')) {setStatus('A name, and a few words for your sticky note, please.');return;}
    const worldCenter={x:(viewport.clientWidth/2-tx)/scale,y:(viewport.clientHeight/2-ty)/scale};
    const initial=pendingPosition || {x:worldCenter.x+(Math.random()-.5)*140,y:worldCenter.y+(Math.random()-.5)*100};
    const note={id:window.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name,message,kind,stamp:glyphs[data.get('stamp')]?data.get('stamp'):'star',
      x:clamp(initial.x,95,SIZE.width-95), y:clamp(initial.y,85,SIZE.height-85)};
    if (liveMode) {
      posting=true;
      const submit=form.querySelector('button[type="submit"]');if(submit)submit.disabled=true;
      setStatus('Pinning your note to the shared sky…');
      try {
        const response=await fetch(liveEndpoint, {method:'POST',headers:{...liveHeaders(),'Content-Type':'application/json','Prefer':'return=minimal'},
          body:JSON.stringify({name:note.name,message:note.message,kind:note.kind,stamp:note.stamp,x:Math.round(note.x),y:Math.round(note.y)})});
        if(!response.ok) throw new Error('Posting failed.');
        form.reset();previewPosition(null);pendingPosition=null;
        document.getElementById('board-char-count').textContent='0 / 320';
        setStatus('✦ Your note is live! Visitors can now see it.');
        await refreshLive();
        zoomTo(Math.max(scale,.55));tx=viewport.clientWidth/2-note.x*scale;ty=viewport.clientHeight/2-note.y*scale;transform();
      } catch (_) {setStatus('Could not publish that note. Nothing was posted — please check the connection and try again.');}
      finally {posting=false;if(submit)submit.disabled=false;}
      return;
    }
    notes.push(note);
    const stored=save();render();form.reset();previewPosition(null);pendingPosition=null;
    const chosen=document.getElementById('board-location-status');if(chosen)chosen.textContent='Or just leave it to the stars.';
    const count=document.getElementById('board-char-count');if(count)count.textContent='0 / 320';
    zoomTo(Math.max(scale,.55));
    tx=viewport.clientWidth/2-note.x*scale; ty=viewport.clientHeight/2-note.y*scale;
    transform();
    setStatus(stored?'✦ Your note is on this board, saved on this device.':'Your note is here for this visit; your browser blocked permanent storage.');
  }
  function mount() {
    pendingPosition=null;isChoosing=false;motion=null;
    viewport=document.getElementById('pinboard-viewport');
    world=document.getElementById('pinboard-world');
    layer=document.getElementById('pinboard-notes');
    marker=document.getElementById('board-placement');
    form=document.getElementById('reverie-note-form');
    bubble=document.getElementById('board-prompt-toggle');
    panel=document.getElementById('board-prompts');
    if (!viewport || !world || !form) return;
    load();render();recenter();
    const placeSelect=document.getElementById('board-place-select');
    if(placeSelect && Array.isArray(window.REVERIE_SG_PLACES)){
      window.REVERIE_SG_PLACES.forEach((place,i)=>{const opt=document.createElement('option');opt.value=String(i);opt.textContent=place.name;placeSelect.append(opt);});
      placeSelect.addEventListener('change',()=>{
        const place=placeSelect.value===''?null:window.REVERIE_SG_PLACES[Number(placeSelect.value)];
        if(!place){pendingPosition=null;previewPosition(null);return;}
        isChoosing=false;viewport.classList.remove('choosing-position');document.getElementById('board-pick-location')?.setAttribute('aria-pressed','false');
        pendingPosition=toBoard(place.lon,place.lat);previewPosition(pendingPosition);
        scale=Math.max(scale,Math.min(1.05,Math.max(minScale(),viewport.clientWidth/1250)));
        tx=viewport.clientWidth/2-pendingPosition.x*scale;ty=viewport.clientHeight/2-pendingPosition.y*scale;transform();
        const label=document.getElementById('board-location-status');if(label)label.textContent='Selected '+place.name+'. You can also pick any spot on the map.';
      });
    }
    if(liveRefreshTimer){clearInterval(liveRefreshTimer);liveRefreshTimer=null;}
    if(liveMode){
      const el=document.getElementById('board-mode-label');if(el)el.textContent='CONNECTING TO THE SHARED BOARD…';
      refreshLive();
      liveRefreshTimer=window.setInterval(()=>{if(document.getElementById('pinboard-viewport')===viewport)refreshLive();else {clearInterval(liveRefreshTimer);liveRefreshTimer=null;}},25000);
    } else {
      const el=document.getElementById('board-mode-label');if(el)el.textContent='PREVIEW MODE — THIS BROWSER ONLY';
    }
    viewport.addEventListener('pointerdown',onPointerDown);
    viewport.addEventListener('pointermove',onPointerMove);
    viewport.addEventListener('pointerup',onPointerEnd);
    viewport.addEventListener('pointercancel',onPointerEnd);
    viewport.addEventListener('keydown',onBoardKeyboard);
    viewport.addEventListener('wheel',e => {
      // Let normal page scrolling work. Ctrl/trackpad pinch zooms only this board.
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();const r=viewport.getBoundingClientRect();
      zoomTo(scale*(e.deltaY>0?.9:1.1),e.clientX-r.left,e.clientY-r.top);
    },{passive:false});
    document.querySelectorAll('[data-board-zoom]').forEach(button=>button.addEventListener('click',()=>{
      const action=button.dataset.boardZoom;
      action==='reset'?recenter():zoomTo(scale*(action==='in'?1.25:.8));
    }));
    document.getElementById('board-pick-location')?.addEventListener('click',choosePosition);
    layer.addEventListener('click',e=>{
      const btn=e.target.closest('[data-board-remove]'); if(!btn) return;
      if(liveMode)return;notes=notes.filter(n=>n.id!==btn.dataset.boardRemove);save();render();setStatus('That note was removed from this browser.');
    });
    const compose=document.getElementById('board-compose-panel');
    const composeButton=document.getElementById('board-compose-toggle');
    const closeCompose=()=>{if(compose)compose.hidden=true;composeButton?.setAttribute('aria-expanded','false');};
    const openCompose=()=>{if(compose)compose.hidden=false;composeButton?.setAttribute('aria-expanded','true');setTimeout(()=>document.getElementById('reverie-guest-name')?.focus({preventScroll:true}),30);};
    composeButton?.addEventListener('click',()=>{if(compose?.hidden)openCompose();else closeCompose();});
    document.getElementById('board-compose-close')?.addEventListener('click',closeCompose);
    bubble?.addEventListener('click',()=>{
      panel.hidden=!panel.hidden;
      bubble.setAttribute('aria-expanded',String(!panel.hidden));
    });
    panel?.querySelectorAll('[data-board-prompt]').forEach(button=>button.addEventListener('click',()=>{
      const input=document.getElementById('reverie-guest-message');
      input.value=button.dataset.boardPrompt;
      input.dispatchEvent(new Event('input',{bubbles:true}));
      openCompose();input.focus();panel.hidden=true;bubble.setAttribute('aria-expanded','false');
    }));
    form.addEventListener('input',e=>{
      if(e.target.name==='message') document.getElementById('board-char-count').textContent=`${e.target.value.length} / 320`;
    });
    const syncKind=()=>{const field=form.elements.message;field.required=form.elements.kind.value==='sticky';field.placeholder=field.required?'I was here, and…':'Leave a few words, or just a dot.';};
    form.addEventListener('change',syncKind);form.addEventListener('reset',()=>requestAnimationFrame(syncKind));syncKind();
    form.addEventListener('submit',onSubmit);
    window.addEventListener('resize',()=>{if(document.getElementById('pinboard-viewport')===viewport)recenter();},{passive:true});
  }
  window.ReverieBoard=Object.freeze({mount});
})();
