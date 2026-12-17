/* Shared signature wall. Uses the existing restricted guest_notes table and optional owned-write RPC. */
(() => {
  "use strict";
  const config = window.REVERIE_GUESTBOOK || {};
  const url = String(config.projectUrl || "").replace(/\/+$/, "");
  const key = String(config.anonKey || "").trim();
  const live = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url) && key.length > 10;
  const endpoint = url + "/rest/v1/guest_notes";
  const rpcEndpoint = url + "/rest/v1/rpc/guestbook_owned_write";
  const ownerPrefix = "joel-reverie-owner-v13:" + url + ":";
  const storageKey = "joel-reverie-board-v1";
  const headers = () => key.startsWith("eyJ") ? {apikey:key, Authorization:"Bearer " + key} : {apikey:key};
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const drawPrefix = "[[rv20:sig]]";
  const typePrefix = "[[rv20:typed]]";
  const legacyGlyphs = new Map(Object.entries({
    sticky:"✦", "sticky-blue":"✦", "sticky-yellow":"✦", "sticky-mint":"✦",
    dot:"●", star:"✦", heart:"♥", diamond:"◆", square:"■", triangle:"▲", circle:"○",
    coffee:"☕", music:"♫", cat:"🐈", dog:"🐕", bear:"🧸", flower:"🌷", plane:"✈️",
    book:"📖", moon:"🌙", smile:"😊", sparkles:"✨"
  }));
  const W = 480, H = 180, maxMessage = 320, maxStrokes = 24, maxPoints = 5000;
  const clamp = (n, min=0, max=1) => Math.min(max, Math.max(min, n));
  const validId = id => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(id));
  const validToken = token => typeof token === "string" && /^[0-9a-f]{64}$/.test(token);
  const isRow = row => row && typeof row.id === "string" && typeof row.message === "string";
  const displayName = name => String(name || "").toLowerCase() === "anonymous" ? "" : String(name || "").slice(0,40);

  function tokenFor(id) {
    if (!validId(id)) return null;
    try {
      const token = localStorage.getItem(ownerPrefix + id);
      return validToken(token) ? token : null;
    } catch (_) { return null; }
  }
  function newOwner() {
    if (!window.crypto?.randomUUID || !window.crypto?.getRandomValues) throw Error("Secure storage is unavailable.");
    const id = window.crypto.randomUUID();
    const token = Array.from(window.crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2,"0")).join("");
    localStorage.setItem(ownerPrefix + id, token);
    if (tokenFor(id) !== token) throw Error("Secure storage is unavailable.");
    return {id, token};
  }
  async function ownedWrite(args) {
    const response = await fetch(rpcEndpoint, {method:"POST", headers:{...headers(),"Content-Type":"application/json"}, body:JSON.stringify(args), cache:"no-store"});
    if (!response.ok) {
      let detail = {};
      try { detail = await response.json(); } catch (_) {}
      const error = Error("Ownership service unavailable (" + response.status + ")");
      error.missing = response.status === 404 && detail.code === "PGRST202";
      throw error;
    }
    const result = await response.json();
    if (result !== true && result !== false) throw Error("Unexpected ownership response.");
    return result;
  }

  // Douglas-Peucker simplification in pad coordinates. Quantized vector strokes fit
  // inside the existing 320-character message limit; no images or new DB columns needed.
  function distanceSquared(p, a, b, width=W, height=H) {
    const dx = (b[0]-a[0])*width, dy = (b[1]-a[1])*height;
    const px = (p[0]-a[0])*width, py = (p[1]-a[1])*height;
    const t = dx || dy ? clamp((px*dx+py*dy)/(dx*dx+dy*dy)) : 0;
    return (px-dx*t)**2 + (py-dy*t)**2;
  }
  function simplify(stroke, tolerance, width=W, height=H) {
    if (stroke.length < 3) return stroke;
    const keep = new Uint8Array(stroke.length);
    keep[0] = keep[stroke.length-1] = 1;
    const todo = [[0,stroke.length-1]], threshold = tolerance*tolerance;
    while (todo.length) {
      const [a,b] = todo.pop();
      let best = threshold, index = -1;
      for (let i=a+1;i<b;i++) {
        const d = distanceSquared(stroke[i], stroke[a], stroke[b],width,height);
        if (d > best) { best=d; index=i; }
      }
      if (index >= 0) { keep[index]=1; todo.push([a,index],[index,b]); }
    }
    return stroke.filter((_,i) => keep[i]);
  }
  function packPoint(point) {
    const n = Math.round(clamp(point[0])*511)*512 + Math.round(clamp(point[1])*511);
    return alphabet[(n>>12)&63] + alphabet[(n>>6)&63] + alphabet[n&63];
  }
  function encodeDrawing(strokes, {limit=maxMessage,width=W,height=H}={}) {
    if (!Array.isArray(strokes) || !strokes.length || strokes.length > maxStrokes) return null;
    const valid = strokes.filter(s => Array.isArray(s) && s.length).map(s => s.filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]))).filter(s => s.length);
    if (!valid.length) return null;
    for (let tolerance=.55;tolerance<=Math.max(34,Math.min(90,Math.max(width,height)*.06));tolerance*=1.35) {
      const packed = drawPrefix + valid.map(stroke => simplify(stroke,tolerance,width,height).map(packPoint).join("")).join(".");
      if (packed.length <= Math.min(limit,maxMessage)) return packed;
    }
    return null;
  }
  function decodeDrawing(message) {
    if (typeof message !== "string" || !message.startsWith(drawPrefix) || message.length > maxMessage) return null;
    const packed = message.slice(drawPrefix.length).split(".");
    if (!packed.length || packed.length > maxStrokes) return null;
    const strokes = [];
    for (const part of packed) {
      if (!part.length || part.length%3 || !/^[A-Za-z0-9_-]+$/.test(part)) return null;
      const stroke = [];
      for (let i=0;i<part.length;i+=3) {
        const n = (alphabet.indexOf(part[i])<<12) + (alphabet.indexOf(part[i+1])<<6) + alphabet.indexOf(part[i+2]);
        stroke.push([Math.floor(n/512)/511, (n%512)/511]);
      }
      strokes.push(stroke);
    }
    return strokes;
  }
  function parseSignature(row) {
    if (!isRow(row)) return null;
    if (row.message.startsWith(drawPrefix)) {
      const strokes = decodeDrawing(row.message);
      return strokes ? {kind:"draw",strokes} : null;
    }
    if (row.message.startsWith(typePrefix)) {
      const text = row.message.slice(typePrefix.length).trim();
      return text && [...text].length<=40 ? {kind:"type",text} : null;
    }
    return null;
  }
  function isSignatureRow(row) {
    return row.message.startsWith(drawPrefix) || row.message.startsWith(typePrefix);
  }
  function paint(canvas, strokes, {fit=false, color="#39425c"}={}) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    ctx.clearRect(0,0,W,H);
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = fit ? 3.9 : 2.75;
    ctx.lineJoin = ctx.lineCap = "round";
    let transform = p => [p[0]*W, p[1]*H];
    if (fit) {
      const points = strokes.flat();
      if (!points.length) return;
      const xs = points.map(p=>p[0]*W), ys=points.map(p=>p[1]*H);
      const left=Math.min(...xs), right=Math.max(...xs), top=Math.min(...ys), bottom=Math.max(...ys);
      const scale=Math.min(1.7,(W-46)/Math.max(1,right-left),(H-28)/Math.max(1,bottom-top));
      transform=p=>[W/2+(p[0]*W-(left+right)/2)*scale,H/2+(p[1]*H-(top+bottom)/2)*scale];
    }
    for (const stroke of strokes) {
      const points=stroke.map(transform);
      if (!points.length) continue;
      ctx.beginPath();
      if (points.length===1) { ctx.arc(points[0][0], points[0][1],ctx.lineWidth/2,0,Math.PI*2); ctx.fill(); continue; }
      ctx.moveTo(...points[0]);
      for(let i=1;i<points.length-1;i++){
        const a=points[i], b=points[i+1];
        ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);
      }
      ctx.lineTo(...points[points.length-1]);
      ctx.stroke();
    }
  }

  let dispose;
  function mount() {
    dispose?.();
    const root = document.querySelector(".signature-page");
    if (!root) return;
    const $ = id => root.querySelector("#"+id);
    const form=$("signature-form"), canvas=$("signature-canvas"), name=$("signature-name");
    const wall=$("signature-wall"), status=$("signature-status"), wallStatus=$("signature-wall-status");
    const submit=$("signature-submit"), undo=$("signature-undo"), clear=$("signature-clear");
    const controller=new AbortController(), {signal}=controller;
    const on=(el,event,handler,options={})=>el.addEventListener(event,handler,{...options,signal});
    let strokes=[], pointer=null, total=0, mode="draw", rows=[], posting=false, fetching=false, alive=true;
    let ready=!live, ownership=live?"checking":"local", pendingOwner=null, displayLimit=36;
    let writeVersion=0, refreshQueued=false;
    const setStatus=message=>{status.textContent=message;};
    const hasMark=()=>mode==="draw"?strokes.some(s=>s.length):!!name.value.trim();

    function redraw() {
      paint(canvas, strokes);
      $("signature-placeholder").hidden=strokes.length>0;
    }
    function sync() {
      submit.disabled=posting||pointer!==null||!ready||!hasMark()||["checking","unavailable"].includes(ownership);
      undo.disabled=clear.disabled=posting||!strokes.length||pointer!==null;
      name.disabled=posting;
      root.querySelectorAll("[data-sign-mode]").forEach(b=>b.disabled=posting||pointer!==null);
      canvas.style.pointerEvents=posting?"none":"";
    }
    function resize() {
      const rect=canvas.getBoundingClientRect();
      if (!rect.width||!rect.height) return;
      const dpr=Math.min(window.devicePixelRatio||1,3);
      canvas.width=Math.round(rect.width*dpr); canvas.height=Math.round(rect.height*dpr);
      redraw();
    }
    function setMode(next) {
      if (posting||pointer!==null||!["draw","type"].includes(next)) return;
      mode=next;
      root.querySelectorAll("[data-sign-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.signMode===mode)));
      $("signature-draw").hidden=mode!=="draw";
      $("signature-type").hidden=mode!=="type";
      $("signature-name-label").textContent=mode==="draw"?"Nickname (optional)":"Your nickname";
      name.placeholder=mode==="draw"?"What should I call you?":"Type what you want to sign";
      name.required=mode==="type";
      $("signature-type-preview").textContent=name.value.trim()||"your signature…";
      if (mode==="draw") resize(); else name.focus({preventScroll:true});
      sync();
    }
    function point(event) {
      const b=canvas.getBoundingClientRect();
      return [clamp((event.clientX-b.left)/Math.max(b.width,1)),clamp((event.clientY-b.top)/Math.max(b.height,1))];
    }
    function append(event) {
      if (total>=maxPoints) return;
      const p=point(event), stroke=strokes[strokes.length-1], last=stroke[stroke.length-1];
      if (!last||Math.hypot((p[0]-last[0])*W,(p[1]-last[1])*H)>.65) {stroke.push(p);total++;}
    }
    on(canvas,"pointerdown",event=>{
      if (posting||pointer!==null||event.button!==0||mode!=="draw") return;
      event.preventDefault();
      if (strokes.length>=maxStrokes||total>=maxPoints) {setStatus("This sketch is full. Undo a stroke or clear to start again.");return;}
      pointer=event.pointerId;
      strokes.push([point(event)]);total++;
      canvas.setPointerCapture(pointer);
      redraw();sync();
    });
    on(canvas,"pointermove",event=>{
      if (pointer!==event.pointerId) return;
      event.preventDefault();
      const samples=event.getCoalescedEvents?.() || [];
      if (samples.length) for (const sample of samples) append(sample);
      else append(event);
      redraw();
    });
    function end(event) {
      if (pointer!==event.pointerId) return;
      if (event.type==="pointerup") append(event);
      const id=pointer;pointer=null;
      if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
      redraw();sync();
    }
    for (const event of ["pointerup","pointercancel","lostpointercapture"]) on(canvas,event,end);
    on(undo,"click",()=>{const old=strokes.pop();if(old)total-=old.length;redraw();sync();});
    on(clear,"click",()=>{strokes=[];total=0;redraw();sync();});
    root.querySelectorAll("[data-sign-mode]").forEach(button=>on(button,"click",()=>setMode(button.dataset.signMode)));
    on(name,"input",()=>{$("signature-type-preview").textContent=name.value.trim()||"your signature…";sync();});

    function canRemove(row) {return live ? ownership==="ready"&&!!tokenFor(row.id) : true;}
    const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
    function date(row) {
      const value=new Date(row.created_at);
      if (!row.created_at||!Number.isFinite(value.getTime())) return "";
      return new Intl.DateTimeFormat("en-GB",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"}).format(value);
    }
    function addRemove(card,row) {
      if (!canRemove(row)) return;
      const button=make("button","signature-remove","Remove");
      button.type="button";button.dataset.signatureRemove=row.id;button.setAttribute("aria-label","Remove your guestbook entry");
      card.append(button);
    }
    function render() {
      if (!alive) return;
      const entries=rows.map(row=>({row,signature:parseSignature(row)})).filter(e=>e.signature);
      wall.replaceChildren();
      $("signature-count").textContent=entries.length ? entries.length+" signature"+(entries.length===1?"":"s"):"";
      for (const {row,signature} of entries.slice(0,displayLimit)) {
        const tone=[...row.id].reduce((n,c)=>n+c.charCodeAt(0),0)%3;
        const card=make("article","signature-card");card.dataset.tone=String(tone);
        const author=displayName(row.name);
        if (signature.kind==="draw") {
          const image=make("canvas");image.width=720;image.height=270;
          image.setAttribute("role","img");image.setAttribute("aria-label","Hand-drawn signature"+(author?" by "+author:""));
          paint(image,signature.strokes,{fit:true,color:tone===2?"#623e55":"#37435d"});card.append(image);
        } else card.append(make("div","signature-card-typed",signature.text));
        const meta=make("div","signature-card-meta");
        meta.append(make("span","",author||"Anonymous"));
        const formatted=date(row);
        if(formatted){const time=make("time","",formatted);time.dateTime=String(row.created_at);meta.append(time);}
        card.append(meta);addRemove(card,row);wall.append(card);
      }
      $("signature-more").hidden=entries.length<=displayLimit;
      const old=rows.filter(row=>!isSignatureRow(row));
      const archive=$("signature-archive"), list=$("signature-archive-list");
      archive.hidden=!old.length;$("signature-archive-count").textContent=old.length?"("+old.length+")":"";
      list.replaceChildren();
      for (const row of old) {
        const card=make("article","signature-archive-note");
        const match=row.message.match(/^\[\[rv12:([a-z-]+)\]\]/);
        const glyph=match&&legacyGlyphs.get(match[1]);
        const text=glyph?row.message.slice(match[0].length):row.message;
        card.append(make("strong","",displayName(row.name)||"Anonymous"));
        card.append(make("p","",(glyph?glyph+" ":"")+(text||(!glyph?"✦":""))));addRemove(card,row);list.append(card);
      }
      if(ready) wallStatus.textContent=entries.length?(live?"":"Saved on this browser only."):(live?"No signatures yet. Be the first to leave one.":"No signatures on this browser yet.");
    }
    async function probe() {
      if(!live||ownership==="ready"||ownership==="missing")return;
      try{ownership=await ownedWrite({p_action:"ready"})?"ready":"unavailable";}
      catch(error){ownership=error.missing?"missing":"unavailable";}
    }
    async function refresh() {
      if(!live||!alive||posting)return;
      if(fetching){refreshQueued=true;return;}
      fetching=true;const version=writeVersion;
      try {
        const response=await fetch(endpoint+"?select=id,name,message,stamp,kind,x,y,created_at&order=created_at.desc&limit=250",{headers:headers(),cache:"no-store",signal});
        if(!response.ok)throw Error("HTTP "+response.status);
        const data=await response.json();if(!Array.isArray(data))throw Error("Unexpected data");
        await probe();
        if(!alive||version!==writeVersion||posting)return;
        rows=data.filter(isRow);ready=true;render();
        if(ownership==="missing"&&!status.textContent) setStatus("The wall is public. Signatures cannot be removed from this browser until guestbook edit access is enabled.");
        else if(ownership==="unavailable")setStatus("Can't check posting access. Please wait a moment.");
      } catch(error) {
        if(alive&&!signal.aborted&&version===writeVersion&&!posting){ready=false;wallStatus.textContent="The shared wall is temporarily unavailable. We'll retry shortly.";}
      } finally {fetching=false;if(alive){sync();if(refreshQueued){refreshQueued=false;refresh();}}}
    }
    function saveLocal() {localStorage.setItem(storageKey,JSON.stringify(rows));}
    async function post(event) {
      event.preventDefault();
      if(posting||pointer!==null||!ready||!hasMark()||["checking","unavailable"].includes(ownership))return;
      const nickname=name.value.trim().slice(0,40);
      const message=mode==="draw"?encodeDrawing(strokes):typePrefix+nickname;
      if(!message||message.length>maxMessage){setStatus("That sketch is too detailed for the wall. Try a simpler signature.");return;}
      const payload={name:nickname||"anonymous",message,kind:"sticky",stamp:"star",x:500,y:400};
      ++writeVersion;posting=true;sync();setStatus("Adding your signature…");
      try {
        if(live) {
          if(ownership==="ready") {
            const owner=pendingOwner||(pendingOwner=newOwner());
            if(!await ownedWrite({p_action:"create",p_id:owner.id,p_token:owner.token,p_name:payload.name,p_message:payload.message,p_kind:payload.kind,p_stamp:payload.stamp,p_x:payload.x,p_y:payload.y}))throw Error("Signature not accepted.");
            if(!alive)return;
            rows=[{id:owner.id,...payload,created_at:new Date().toISOString()},...rows.filter(row=>row.id!==owner.id)];
          } else {
            const response=await fetch(endpoint,{method:"POST",headers:{...headers(),"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify(payload)});
            if(!response.ok)throw Error("HTTP "+response.status);
            if(!alive)return;
          }
        } else {
          const id=window.crypto?.randomUUID?.()||String(Date.now())+"-"+Math.random().toString(16).slice(2);
          const before=rows;rows=[{id,...payload,created_at:new Date().toISOString()},...rows];
          try{saveLocal();}catch(error){rows=before;throw error;}
        }
        if(!alive)return;
        strokes=[];total=0;name.value="";pendingOwner=null;posting=false;
        $("signature-type-preview").textContent="your signature…";
        redraw();render();sync();
        setStatus(live?"✦ Your signature is on the wall. Thank you!":"✦ Signature saved on this browser.");
        if(live)await refresh();
      } catch(error) {if(alive)setStatus("Couldn't save your signature. Your draft is still here; try again.");}
      finally {if(alive){posting=false;sync();}}
    }
    on(form,"submit",post);
    async function remove(event) {
      const target=event.target.closest("[data-signature-remove]");
      if(!target||posting)return;
      const row=rows.find(r=>r.id===target.dataset.signatureRemove);
      if(!row||!canRemove(row)||!window.confirm("Remove your guestbook entry?"))return;
      ++writeVersion;posting=true;target.disabled=true;sync();
      try{
        if(live) {
          const token=tokenFor(row.id);
          if(!token||!await ownedWrite({p_action:"delete",p_id:row.id,p_token:token}))throw Error("Removal not accepted.");
          try{localStorage.removeItem(ownerPrefix+row.id);}catch(_){}
          if(!alive)return;
          rows=rows.filter(r=>r.id!==row.id);
        } else {
          const before=rows;rows=rows.filter(r=>r.id!==row.id);
          try{saveLocal();}catch(error){rows=before;throw error;}
        }
        if(alive){render();setStatus("Your guestbook entry was removed.");}
      }catch(error){if(alive)setStatus("Couldn't remove the entry. Try again.");}
      finally{if(alive){posting=false;target.disabled=false;sync();if(live)refresh();}}
    }
    on(root,"click",remove);
    on($("signature-more"),"click",()=>{displayLimit+=36;render();});
    on(document,"visibilitychange",()=>{if(!document.hidden)refresh();});
    on(window,"hashchange",()=>{if(!root.isConnected)dispose?.();});
    const observer=typeof ResizeObserver==="function"?new ResizeObserver(resize):null;
    observer?.observe(canvas);
    on(window,"resize",resize);
    const timer=window.setInterval(()=>{if(!root.isConnected){dispose?.();return;}if(!document.hidden)refresh();},25000);
    dispose=()=>{alive=false;controller.abort();observer?.disconnect();clearInterval(timer);dispose=null;};
    resize();sync();
    if(live)refresh();
    else {
      try {const saved=JSON.parse(localStorage.getItem(storageKey)||"[]");rows=Array.isArray(saved)?saved.filter(isRow):[];}catch(_){}
      setStatus("Preview mode: signatures stay on this browser.");render();sync();
    }
  }
  window.ReverieSignatures=Object.freeze({mount,encodeDrawing,decodeDrawing,parseSignature,paint});
})();

