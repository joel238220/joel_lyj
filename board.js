/* Freeform guestbook: shared movable notes, signatures and objects with a side map. */
(function(){
  "use strict";
  const config=window.REVERIE_GUESTBOOK||{};
  const url=String(config.projectUrl||"").replace(/\/+$/,"");
  const key=String(config.anonKey||"").trim();
  const live=/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)&&key.length>10;
  const endpoint=url+"/rest/v1/guest_notes";
  const rpcEndpoint=url+"/rest/v1/rpc/guestbook_owned_write";
  const ownerPrefix="joel-reverie-owner-v13:"+url+":";
  const validId=id=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(id));
  const validToken=t=>typeof t==="string"&&/^[0-9a-f]{64}$/.test(t);
  function ownerToken(id){
    if(!validId(id))return null;
    try{const t=localStorage.getItem(ownerPrefix+id);return validToken(t)?t:null;}catch(_){return null;}
  }
  function newOwner(){
    if(!window.crypto?.getRandomValues||!window.crypto?.randomUUID)throw Error("This browser cannot create a secure edit key.");
    const id=window.crypto.randomUUID();
    const token=Array.from(window.crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,"0")).join("");
    localStorage.setItem(ownerPrefix+id,token);
    if(ownerToken(id)!==token)throw Error("Browser storage is not available.");
    return {id,token};
  }
  async function ownedWrite(args){
    const response=await fetch(rpcEndpoint,{method:"POST",headers:{...headers(),"Content-Type":"application/json"},body:JSON.stringify(args),cache:"no-store"});
    if(!response.ok){
      let detail={};try{detail=await response.json();}catch(_){}
      const err=Error("Ownership service unavailable ("+response.status+")");
      err.missing=response.status===404&&detail.code==="PGRST202";throw err;
    }
    const result=await response.json();
    if(result!==true&&result!==false)throw Error("Unexpected ownership response");
    return result;
  }
  const headers=()=>key.startsWith("eyJ")?{apikey:key,Authorization:"Bearer "+key}:{apikey:key};
  const SIZE={width:2100,height:1360};
  const MAP={left:110,top:370,width:780,height:1040*780/1640,west:103.52,north:1.525,scale:2500*780/1640};
  const ink=window.ReverieBoardInk;
  const parseInk=message=>ink?.decode(message);
  const storageKey="joel-reverie-board-v1";
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const esc=s=>String(s??"").replace(/[&<>"']/g,k=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[k]));
  const tools=[
    {id:"signature",label:"Drawing",glyph:"✎",type:"signature"},
    {id:"sticky",label:"Sticky note",glyph:"▤",type:"sticky",tone:"pink"},
    {id:"sticky-blue",label:"Blue sticky note",glyph:"▤",type:"sticky",tone:"blue"},
    {id:"sticky-yellow",label:"Yellow sticky note",glyph:"▤",type:"sticky",tone:"yellow"},
    {id:"sticky-mint",label:"Mint sticky note",glyph:"▤",type:"sticky",tone:"mint"},
    {id:"dot",label:"Map dot",glyph:"●",type:"shape"},
    {id:"star",label:"Star",glyph:"✦",type:"shape"},
    {id:"heart",label:"Heart",glyph:"♥",type:"shape"},
    {id:"diamond",label:"Diamond",glyph:"◆",type:"shape"},
    {id:"square",label:"Square",glyph:"■",type:"shape"},
    {id:"triangle",label:"Triangle",glyph:"▲",type:"shape"},
    {id:"circle",label:"Circle",glyph:"○",type:"shape"},
    {id:"coffee",label:"Coffee",glyph:"☕",type:"emoji"},
    {id:"music",label:"Music",glyph:"♫",type:"emoji"},
    {id:"cat",label:"Cat",glyph:"🐈",type:"emoji"},
    {id:"dog",label:"Dog",glyph:"🐕",type:"emoji"},
    {id:"bear",label:"Bear",glyph:"🧸",type:"emoji"},
    {id:"flower",label:"Flower",glyph:"🌷",type:"emoji"},
    {id:"plane",label:"Plane",glyph:"✈️",type:"emoji"},
    {id:"book",label:"Book",glyph:"📖",type:"emoji"},
    {id:"moon",label:"Moon",glyph:"🌙",type:"emoji"},
    {id:"smile",label:"Smile",glyph:"😊",type:"emoji"},
    {id:"sparkles",label:"Sparkles",glyph:"✨",type:"emoji"}
  ];
  const byTool=new Map(tools.map(t=>[t.id,t]));
  const oldStamps={star:"✦",heart:"♡",music:"♫",coffee:"☕"};
  // Keep the deployed table and its least-privilege grants intact. Only new shapes
  // use a short, versioned message prefix. Never trust arbitrary markup in a row.
  const PREFIX=/^\[\[rv12:([a-z-]+)\]\]/;
  const LIMIT=290;
  function encode(tool,message){
    const t=byTool.get(tool);
    if(!t)throw Error("Unknown object");
    if(tool==="signature"){
      const value=String(message||"");if(!parseInk(value)||value.length>320)throw Error("Invalid signature");
      return {kind:"sticky",stamp:"heart",message:value};
    }
    const text=String(message||"").trim().slice(0,LIMIT);
    return {kind:t.type==="sticky"?"sticky":"pin",stamp:"star",message:`[[rv12:${t.id}]]`+text};
  }
  function decode(row){
    const msg=String(row.message||"");
    if(parseInk(msg))return {...row,name:String(row.name||"anonymous").slice(0,40),message:msg,tool:"signature",x:clamp(Number(row.x)||500,35,SIZE.width-35),y:clamp(Number(row.y)||400,35,SIZE.height-35),unplaced:row.stamp==="star"&&Number(row.x)===500&&Number(row.y)===400};
    const m=msg.match(PREFIX);
    const candidate=m&&byTool.get(m[1]);
    const t=candidate&&((candidate.type==="sticky"&&row.kind==="sticky")||(candidate.type!=="sticky"&&row.kind==="pin"))?candidate:null;
    return {...row,name:String(row.name||"anonymous").slice(0,40),message:t?msg.slice(m[0].length):msg,tool:t?.id|| (row.kind==="pin"?"dot":"legacy-sticky"),x:clamp(Number(row.x)||500,35,SIZE.width-35),y:clamp(Number(row.y)||400,35,SIZE.height-35)};
  }
  // Signature-wall posts used a fixed position, so give those old entries a
  // deterministic space on the open side without changing their database rows.
  function arrangeUnplaced(notes){
    notes.filter(n=>n.unplaced).sort((a,b)=>String(a.created_at||"").localeCompare(String(b.created_at||""))||a.id.localeCompare(b.id)).forEach((n,i)=>{n.x=1000+(i%5)*220;n.y=150+(Math.floor(i/5)%6)*195;});
    return notes;
  }
  function safeRow(row){return row&&typeof row.id==="string"&&typeof row.message==="string";}
  const icon=t=>`<span class="v12-tool-glyph v12-glyph-${esc(t.id)}" aria-hidden="true">${esc(t.glyph)}</span>`;
  function palette(){
    return `<div class="v12-board-palette" role="group" aria-label="Choose a board object"><button type="button" class="v12-pan-tool" data-v12-pan aria-pressed="true" title="Pan the board"><span aria-hidden="true">✋</span><small>pan</small></button><button type="button" class="board-sign-tool" data-v12-tool="signature" aria-label="Draw directly on board" title="Draw directly on board" aria-pressed="false"><span aria-hidden="true">✎</span><small>Draw</small></button>${["sticky","shape","emoji"].map(type=>`<span class="v12-tool-divider" aria-hidden="true"></span><div class="v12-tool-group" role="group" aria-label="${type==="sticky"?"Sticky notes":type==="shape"?"Shapes":"Emoji"}">${tools.filter(t=>t.type===type).map(t=>`<button type="button" data-v12-tool="${t.id}" aria-label="${esc(t.label)}" title="${esc(t.label)}" aria-pressed="false">${icon(t)}</button>`).join("")}</div>`).join("")}</div>`;
  }
  function draftBar(){
    return `<div class="v12-draftbar"><div class="v12-draft-copy"><span id="v12-draft-label" class="v12-draft-label">pick something to leave behind.</span><p id="board-message" role="status" aria-live="polite">Choose Draw, a sticky note, shape or emoji.</p></div><div class="v12-draft-actions" id="v12-draft-actions" hidden><button type="button" data-ink-undo hidden>Undo</button><button type="button" data-ink-clear hidden>Clear</button><button type="button" data-v12-edit>add words</button><button type="button" data-v12-place>lock here</button><button type="button" data-v12-cancel>cancel</button><button type="button" class="v12-publish" data-v12-publish disabled>publish ↗</button></div></div>`;
  }
  function objectHTML(tool,text,name,stamp="star",draft=false){
    const t=byTool.get(tool);
    const displayName=name&&name.toLowerCase()!=="anonymous"?name:"";
    if(tool==="signature"){
      const signature=parseInk(text);
      if(!signature)return "";
      const res=Math.min(2,1200/Math.max(signature.w,signature.h));
      const mark=signature.kind==="draw"?`<canvas width="${Math.max(1,Math.round(signature.w*res))}" height="${Math.max(1,Math.round(signature.h*res))}" data-board-ink="${esc(text)}" aria-hidden="true"></canvas>`:`<span class="board-sign-typed">${esc(signature.text)}</span>`;
      return `<span class="board-ink-mark" style="width:${signature.w}px;height:${signature.h}px">${mark}</span>`;
    }
    if(t?.type==="sticky"||tool==="legacy-sticky"){
      const body=text|| (draft?"a little note…":"");
      return `<span class="v12-sticky-face v12-tone-${esc(t?.tone||"legacy")}"><span class="v12-sticky-seal" aria-hidden="true">${esc(tool==="legacy-sticky"?(oldStamps[stamp]||"✦"):"✦")}</span><span class="v12-sticky-text">${esc(body)}</span>${displayName?`<span class="v12-sticky-name">${esc(displayName)}</span>`:""}</span>`;
    }
    const o=t||byTool.get("dot");
    return `<span class="v12-map-object v12-object-${esc(o.id)} ${o.type==="emoji"?"v12-object-emoji":"v12-object-shape"}" aria-hidden="true">${esc(o.glyph)}</span>`;
  }
  function noteHTML(n,i,mine=false){
    const signature=n.tool==="signature";
    const sticky=byTool.get(n.tool)?.type==="sticky"||n.tool==="legacy-sticky";
    const name=n.name&&n.name.toLowerCase()!=="anonymous"?n.name:"";
    const tooltip=(!signature&&!sticky&&(name||n.message))?`<div class="v12-note-popover" role="note">${name?`<strong>${esc(name)}</strong>`:""}${n.message?`<p>${esc(n.message)}</p>`:""}</div>`:"";
    const label=(sticky?"Sticky note":byTool.get(n.tool)?.label||"Map object")+(mine?" (your object)":"")+(name?" from "+name:"")+(!signature&&n.message?". "+n.message:"");
    return `<article class="v12-public-object ${signature?"board-public-signature":sticky?"v12-public-sticky":"v12-public-token"}" tabindex="0" data-board-id="${esc(n.id)}" aria-label="${esc(label)}" style="left:${n.x}px;top:${n.y}px;--v12-turn:${[-2,1.5,-1,2][i%4]}deg;--v12-oldtone:${["#d8e6f4","#efdae4","#c6cfe3","#efe5ed"][i%4]}">${objectHTML(n.tool,n.message,n.name,n.stamp)}${tooltip}${mine?`<span class="v13-mine">yours</span>`:""}</article>`;
  }
  function paintSignatures(container){
    if(!ink)return;
    container.querySelectorAll("canvas[data-board-ink]").forEach(canvas=>{
      const signature=parseInk(canvas.dataset.boardInk);
      if(signature?.kind==="draw")ink.paint(canvas,signature);
    });
  }
  let dispose=null;

  function mount(){
    dispose?.();
    const viewport=document.getElementById("pinboard-viewport"),world=document.getElementById("pinboard-world"),layer=document.getElementById("pinboard-notes"),marker=document.getElementById("board-placement"),form=document.getElementById("reverie-note-form");
    if(!viewport||!world||!layer||!marker||!form)return;
    const root=viewport.closest(".joel-full-board");
    const panel=root.querySelector("#board-compose-panel"),toggle=root.querySelector("#board-compose-toggle"),bubble=root.querySelector("#board-prompt-toggle"),prompts=root.querySelector("#board-prompts");
    const nameField=form.elements.name,messageField=form.elements.message,placeSelect=root.querySelector("#board-place-select");
    const inkCanvas=root.querySelector("#board-ink-live"),inkUndo=root.querySelector("[data-ink-undo]"),inkClear=root.querySelector("[data-ink-clear]");
    let strokes=[],inkPointer=null,inkPoints=0,inkValue="",nib=2,inkFrame=0;
    const isSignature=()=>tool==="signature";
    const isDrawingDraft=()=>isSignature()&&["drawing","ink-pan"].includes(phase);
    function redrawInk(){
      inkCanvas.hidden=!isDrawingDraft()||!strokes.length;
      if(!inkCanvas.hidden)ink?.paintDraft(inkCanvas,strokes,nib);
    }
    function queueInkPaint(){
      if(window.requestAnimationFrame){if(!inkFrame)inkFrame=window.requestAnimationFrame(()=>{inkFrame=0;redrawInk();});}
      else redrawInk();
    }
    function resetInk(value=""){strokes=[];inkPointer=null;inkPoints=0;inkValue=value;}
    function serializeInk(){
      const packed=ink?.encode(strokes,nib);
      inkValue=packed?.message||"";
      position=packed?{x:packed.x,y:packed.y}:null;
      return packed;
    }

    const actions=root.querySelector("#v12-draft-actions"),label=root.querySelector("#v12-draft-label"),status=root.querySelector("#board-message"),publish=root.querySelector("[data-v12-publish]"),placeButton=root.querySelector("[data-v12-place]"),panButton=root.querySelector("[data-v12-pan]");
    let alive=true,notes=[],scale=.68,tx=0,ty=0,tool=null,phase="idle",position=null,inside=false,gesture=null,posting=false,refreshing=false,refreshVersion=0,boardReady=!live,activeObject=null,timer;
    let ownership=live?"checking":"ready",ownerChecking=false,editId=null,pendingOwned=null;
    const ownerBar=root.querySelector("#v13-ownerbar"),ownerHint=root.querySelector("#v13-owner-hint");
    const owns=n=>!!n&&(!live||(ownership==="ready"&&!!ownerToken(n.id)));
    function syncOwner(){
      const selected=notes.find(n=>n.id===activeObject);
      ownerBar.hidden=!!tool||!owns(selected);
      ownerBar.querySelectorAll("button").forEach(el=>el.disabled=posting||!boardReady);
      ownerHint.textContent=live?(ownership==="ready"?"New objects can be edited or deleted from the browser that posted them.":ownership==="missing"?"Editing setup pending. Objects posted before setup cannot be claimed later.":ownership==="unavailable"?"Checking edit access again shortly.":"Checking edit access…"):"You can edit or delete the objects saved in this browser.";
    }
    async function probeOwnership(){
      if(!live||!alive||ownerChecking||ownership==="ready")return;
      ownerChecking=true;
      try{ownership=await ownedWrite({p_action:"ready"})?"ready":"unavailable";}
      catch(e){ownership=e.missing?"missing":"unavailable";}
      finally{ownerChecking=false;if(alive){render();sync();}}
    }
    const setStatus=s=>{status.textContent=s;};
    const setMode=s=>{root.querySelector("#board-mode-label").textContent=s;};
    const text=()=>isSignature()?inkValue:String(messageField.value||"").trim().slice(0,LIMIT);
    const name=()=>String(nameField.value||"").trim().slice(0,40);
    const isSticky=()=>byTool.get(tool)?.type==="sticky";
    const center=()=>({x:clamp((viewport.clientWidth/2-tx)/scale,35,SIZE.width-35),y:clamp((viewport.clientHeight/2-ty)/scale,35,SIZE.height-35)});
    // The overview fits the entire existing world; the default opens closer in
    // on the generous writing area to the right of the map.
    function minScale(){return clamp(Math.min((viewport.clientWidth-24)/SIZE.width,(viewport.clientHeight-24)/SIZE.height),.08,1.05);}
    function transform(){
      const margin=Math.min(110,viewport.clientWidth*.3,viewport.clientHeight*.3);
      tx=clamp(tx,margin-SIZE.width*scale,viewport.clientWidth-margin);ty=clamp(ty,margin-SIZE.height*scale,viewport.clientHeight-margin);
      world.style.transform=`translate3d(${tx}px,${ty}px,0) scale(${scale})`;
      world.style.setProperty("--pin-inverse",(1/scale).toFixed(5));
      world.style.setProperty("--v12-paper-scale",Math.max(.7,Math.min(1.35,.72/scale)).toFixed(5));
      root.querySelector("#board-zoom-value").textContent=Math.round(scale*100)+"%";
      root.querySelector('[data-board-zoom="out"]').disabled=scale<=minScale()+.001;
      root.querySelector('[data-board-zoom="in"]').disabled=scale>=2.3-.001;
    }
    function fitBoard(){scale=minScale();tx=(viewport.clientWidth-SIZE.width*scale)/2;ty=(viewport.clientHeight-SIZE.height*scale)/2;transform();}
    function recenter(){
      scale=clamp(Math.max(viewport.clientWidth<600?.78:1.04,minScale()*1.85),minScale(),1.35);
      // A closer camera on the open half leaves the map accessible by panning.
      const focusX=viewport.clientWidth<600?1400:1210;
      tx=viewport.clientWidth/2-focusX*scale;ty=viewport.clientHeight/2-SIZE.height*.5*scale;
      transform();
    }
    function zoomTo(amount,cx=viewport.clientWidth/2,cy=viewport.clientHeight/2){
      const wx=(cx-tx)/scale,wy=(cy-ty)/scale;scale=clamp(amount,minScale(),2.3);tx=cx-wx*scale;ty=cy-wy*scale;transform();
    }
    function point(e){const r=viewport.getBoundingClientRect();return {x:clamp((e.clientX-r.left-tx)/scale,35,SIZE.width-35),y:clamp((e.clientY-r.top-ty)/scale,35,SIZE.height-35)};}
    function preview(rebuild=false){
      const show=tool&&position&&(phase==="locked"||(phase==="following"&&inside));
      marker.hidden=!show;marker.classList.toggle("v12-locked",phase==="locked");marker.classList.toggle("v12-floating",phase==="following");
      marker.tabIndex=phase==="locked"?0:-1;
      marker.setAttribute("aria-label",phase==="locked"?"Locked draft. Click or press Enter to move it.":"Placement preview");
      if(!show)return;
      marker.style.left=position.x+"px";marker.style.top=position.y+"px";
      if(rebuild||marker.dataset.tool!==tool){
        marker.dataset.tool=tool;
        marker.innerHTML=objectHTML(tool,text(),name(),"star",true)+`<span class="v12-lock-label">${phase==="locked"?"↖ click to move":"click to lock"}</span>`;
        paintSignatures(marker);
      }
    }
    function sync(){
      const t=byTool.get(tool);
      viewport.classList.toggle("v12-following",phase==="following");
      viewport.classList.toggle("board-drawing",phase==="drawing");
      document.body.classList.toggle("v12-object-cursor",phase==="following"&&inside);
      root.classList.toggle("v12-has-draft",!!t);
      root.querySelectorAll("[data-v12-tool]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v12Tool===tool&&phase!=="ink-pan")));
      panButton.setAttribute("aria-pressed",String(phase==="idle"||phase==="pan"||phase==="ink-pan"));
      actions.hidden=!t;
      label.textContent=t?((editId?"editing your ":"")+t.label+(phase==="drawing"?" · pen on":phase==="ink-pan"?" · pan mode":phase==="locked"?" · locked":phase==="pan"?" · ready to place":" · floating")):"pick something to leave behind.";
      placeButton.textContent=phase==="locked"?"unlock / move":phase==="pan"?"resume placing":"lock at centre";
      placeButton.disabled=posting;placeButton.hidden=isDrawingDraft();
      inkUndo.hidden=inkClear.hidden=!isDrawingDraft();inkUndo.disabled=inkClear.disabled=posting||inkPointer!==null||!strokes.length;
      publish.textContent=editId?"save changes ↗":isDrawingDraft()?"publish drawing ↗":"publish ↗";
      publish.disabled=posting||!boardReady||(live&&["checking","unavailable"].includes(ownership))||(!isDrawingDraft()&&phase!=="locked")||((isSticky()||isSignature())&&!text())||inkPointer!==null;
      root.querySelector("[data-v12-cancel]").disabled=posting;
      root.querySelector("[data-v12-edit]").disabled=posting;
      root.querySelector("[data-v12-edit]").hidden=isSignature();
      messageField.required=isSticky();
      messageField.placeholder=isSticky()?"a little note from you…":"A few words, if you feel like it.";
      root.querySelector("#board-char-count").textContent=`${messageField.value.length} / ${LIMIT}`;
      redrawInk();preview(true);syncOwner();
    }
    function render(){
      const focused=document.activeElement?.closest?.("[data-board-id]")?.dataset.boardId;
      layer.innerHTML=notes.filter(n=>n.id!==editId).map((n,i)=>noteHTML(n,i,owns(n))).join("");
      paintSignatures(layer);
      if(activeObject){const n=[...layer.querySelectorAll("[data-board-id]")].find(el=>el.dataset.boardId===activeObject);if(n)n.dataset.open="true";else if(activeObject!==editId)activeObject=null;}
      if(focused){[...layer.querySelectorAll("[data-board-id]")].find(el=>el.dataset.boardId===focused)?.focus({preventScroll:true});}
      root.querySelector("#board-count")?.replaceChildren(notes.length?`${notes.length} little ${notes.length===1?"trace":"traces"}`:"a sky waiting for the first note");syncOwner();
    }
    async function refresh(){
      if(!live||!alive||refreshing)return;probeOwnership();refreshing=true;const version=++refreshVersion;
      try{
        const response=await fetch(endpoint+"?select=id,name,message,stamp,kind,x,y,created_at&order=created_at.desc&limit=250",{headers:headers(),cache:"no-store"});
        if(!response.ok)throw Error("HTTP "+response.status);
        const data=await response.json();if(!Array.isArray(data))throw Error("Unexpected data");
        if(!alive||version!==refreshVersion)return;
        notes=arrangeUnplaced(data.filter(safeRow).map(decode));boardReady=true;render();
        setMode("✦ LIVE / PUBLIC BOARD");
      }catch(e){if(alive&&version===refreshVersion){boardReady=false;setMode("CAN’T REACH THE SHARED BOARD");if(!posting)setStatus("Could not load the shared board. It will try again automatically.");}}
      finally{if(alive&&version===refreshVersion){refreshing=false;sync();}}
    }
    function load(){
      if(live){refresh();return;}
      try{const a=JSON.parse(localStorage.getItem(storageKey)||"[]");notes=Array.isArray(a)?arrangeUnplaced(a.filter(safeRow).map(decode)):[];}catch(_){notes=[];}
      setMode("PREVIEW / THIS BROWSER ONLY");render();
    }
    function closeEditor(){panel.hidden=true;toggle.setAttribute("aria-expanded","false");}
    function openEditor(){if(isSignature())return;panel.hidden=false;toggle.setAttribute("aria-expanded","true");messageField.focus({preventScroll:true});}
    function choose(id,open=false){
      if(posting||inkPointer!==null||!byTool.has(id))return;
      if(isDrawingDraft()&&id!=="signature"&&(strokes.length||editId)){setStatus("Publish or cancel your drawing before switching tools.");return;}
      if(id==="signature"){
        if(isDrawingDraft()){phase="drawing";closeEditor();sync();setStatus("Draw anywhere on the board. Pan to move, undo or publish when ready.");return;}
        if(editId){setStatus("Save or cancel your current edit first.");return;}
        tool=id;phase="drawing";position=null;inside=false;resetInk();
        nib=clamp(Math.round(1.7/scale),1,18);
        closeEditor();sync();setStatus("Draw anywhere with your mouse or finger. Use a doodle or nickname, not a legal signature.");return;
      }
      if(isSignature()){if(editId){setStatus("Save or cancel your current edit first.");return;}resetInk();}
      tool=id;phase="following";position=center();inside=false;sync();setStatus("Move across the board, then click or tap to lock your object.");
      if(open||isSticky()&&!text())openEditor();else closeEditor();
    }
    function lock(p){if(!tool||posting)return;position=p;phase="locked";inside=false;sync();setStatus(isSignature()&&!text()?"Locked here. Add your signature before publishing.":isSticky()&&!text()?"Locked here. Add a few words to your sticky note before publishing.":"Locked here. Click your object again to move it, or publish when ready.");}
    function unlock(){if(!tool||posting)return;phase="following";inside=false;sync();setStatus("Unlocked. Move your object and click to lock it somewhere else.");}
    function cancel(){if(posting||inkPointer!==null)return;tool=null;phase="idle";position=null;inside=false;gesture=null;editId=null;pendingOwned=null;activeObject=null;form.reset();resetInk();closeEditor();render();sync();setStatus("Choose Draw, a sticky note, shape or emoji.");}
    function beginEdit(mode){
      if(posting||tool||!boardReady)return;
      const n=notes.find(n=>n.id===activeObject);if(!owns(n))return;
      editId=n.id;pendingOwned=null;tool=byTool.has(n.tool)?n.tool:"sticky";
      nameField.value=n.name?.toLowerCase()==="anonymous"?"":n.name||"";
      messageField.value=isSignature()?"":n.message.slice(0,LIMIT);
      resetInk(isSignature()?n.message:"");
      position={x:n.x,y:n.y};phase=mode==="move"?"following":"locked";inside=false;
      if(isSignature()&&mode==="words"){
        const mark=parseInk(n.message);phase="drawing";nib=clamp(Math.round(mark?.nib||2),1,18);
        if(mark?.kind==="draw"){strokes=ink.worldStrokes(mark,n.x,n.y);inkPoints=strokes.reduce((sum,stroke)=>sum+stroke.length,0);serializeInk();}
        else{inkValue="";position=null;}
        closeEditor();render();sync();setStatus("Edit your drawing on the board, then save changes. Cancel to keep the original.");return;
      }
      render();sync();
      if(mode==="words"){openEditor();setStatus("Edit your name, words or object type. Save changes when ready.");}
      else{closeEditor();setStatus("Move your object to a new spot, click to lock, then save changes.");}
    }
    function saveLocal(){
      localStorage.setItem(storageKey,JSON.stringify(notes.map(n=>({id:n.id,name:n.name,kind:n.kind,stamp:n.stamp,x:n.x,y:n.y,message:n.tool==="legacy-sticky"?n.message:encode(n.tool,n.message).message}))));
    }
    async function removeOwned(){
      const n=notes.find(n=>n.id===activeObject);
      if(posting||tool||!boardReady||!owns(n))return;
      if(!window.confirm("Remove your little trace from the board?"))return;
      posting=true;sync();setStatus("Removing your object…");
      try{
        if(live){
          const ok=await ownedWrite({p_action:"delete",p_id:n.id,p_token:ownerToken(n.id)});
          if(!ok)throw Error("Edit key did not match");
          try{localStorage.removeItem(ownerPrefix+n.id);}catch(_){}
        }
        if(!alive)return;
        notes=notes.filter(x=>x.id!==n.id);
        if(!live)saveLocal();
        activeObject=null;render();setStatus("Your object has been removed.");
        if(live){refreshVersion++;refreshing=false;await refresh();}
      }catch(e){if(alive)setStatus("Could not remove your object. It may have been removed already, or this browser no longer has its edit key.");}
      finally{if(alive){posting=false;sync();}}
    }
    async function post(){
      if(posting||!boardReady||!tool||(!isDrawingDraft()&&phase!=="locked"))return;
      if(isDrawingDraft()&&!serializeInk()){setStatus("Draw something first, or undo a stroke if your drawing is too detailed.");return;}
      if(!position)return;
      if(live&&["checking","unavailable"].includes(ownership)){setStatus("Edit access is still being checked. Please try again.");return;}
      if(inkPointer!==null)return;
      if(isSignature()&&!text()){setStatus("Draw something on the board first.");return;}
      if(isSticky()&&!text()){openEditor();setStatus("Add a few words to your sticky note.");return;}
      const encoded=encode(tool,text());const payload={name:name()||"anonymous",...encoded,x:Math.round(position.x),y:Math.round(position.y)};
      const editing=editId!==null;
      posting=true;sync();setStatus(editing?"Saving your changes…":"Sending your little trace into the universe…");
      try{
        if(live){
          if(ownership==="ready"){
            const owner=editing?{id:editId,token:ownerToken(editId)}:(pendingOwned||(pendingOwned=newOwner()));
            if(!validToken(owner.token))throw Error("The edit key is missing.");
            const params={p_action:editing?"edit":"create",p_id:owner.id,p_token:owner.token,p_name:payload.name,p_message:payload.message,p_kind:payload.kind,p_stamp:payload.stamp,p_x:payload.x,p_y:payload.y};
            if(!await ownedWrite(params))throw Error("The server did not accept the ownership request.");
          }else{
            if(editing)throw Error("Ownership setup is required.");
            if(!window.confirm("The edit setup is not installed yet. This object will be public but cannot be edited later. Publish anyway?")){posting=false;sync();setStatus("Your draft is still here.");return;}
            const response=await fetch(endpoint,{method:"POST",headers:{...headers(),"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify(payload)});
            if(!response.ok)throw Error("HTTP "+response.status);
          }
          if(!alive)return;
          refreshVersion++;refreshing=false;posting=false;cancel();setStatus(editing?"✦ Your changes are saved.":"✦ Your object is live. Thank you for leaving a little trace.");await refresh();
        }else{
          const id=editId||window.crypto?.randomUUID?.()||String(Date.now())+"-"+Math.random().toString(16).slice(2);
          const raw={id,...payload};notes=[decode(raw),...notes.filter(n=>n.id!==id)];
          saveLocal();posting=false;cancel();setStatus(editing?"✦ Your changes are saved on this browser.":"✦ Your object is saved on this browser.");
        }
      }catch(e){if(alive)setStatus("Could not save your object. Your draft is still here. Check your connection and browser storage, then try again.");}
      finally{if(alive){posting=false;sync();}}
    }
    function selectPublic(el){
      const id=el.dataset.boardId;
      if(activeObject===id&&!tool&&owns(notes.find(n=>n.id===id))){beginEdit("move");return;}
      activeObject=activeObject===id?null:id;
      layer.querySelectorAll("[data-board-id]").forEach(n=>{if(n.dataset.boardId===activeObject)n.dataset.open="true";else delete n.dataset.open;});syncOwner();
    }
    function inkPoint(e){
      const r=viewport.getBoundingClientRect();
      return [clamp((e.clientX-r.left-tx)/scale,0,SIZE.width),clamp((e.clientY-r.top-ty)/scale,0,SIZE.height)];
    }
    function appendInk(e){
      if(inkPoints>=5000)return;
      const p=inkPoint(e),stroke=strokes[strokes.length-1],prev=stroke?.[stroke.length-1];
      if(stroke&&(!prev||Math.hypot(p[0]-prev[0],p[1]-prev[1])>.65/scale)){stroke.push(p);inkPoints++;}
    }
    function onDown(e){
      if(posting||e.button!==0&&e.pointerType==="mouse")return;
      if(phase==="drawing"){
        if(inkPointer!==null||!ink)return;
        e.preventDefault();
        if(strokes.length>=24||inkPoints>=5000){setStatus("This drawing is full. Publish it or undo a stroke.");return;}
        const r=viewport.getBoundingClientRect(),x=(e.clientX-r.left-tx)/scale,y=(e.clientY-r.top-ty)/scale;
        if(x<0||x>SIZE.width||y<0||y>SIZE.height)return;
        inkPointer=e.pointerId;strokes.push([[x,y]]);inkPoints++;inkValue="";
        try{viewport.setPointerCapture(inkPointer);}catch(_){}
        sync();return;
      }
      if(e.target.closest("#board-placement")&&phase==="locked"){e.preventDefault();unlock();inside=true;position=point(e);preview(true);return;}
      if(phase==="following"){
        e.preventDefault();inside=true;position=point(e);preview(true);
        gesture={id:e.pointerId,type:"place"};
        try{viewport.setPointerCapture(e.pointerId);}catch(_){}
        return;
      }
      const el=e.target.closest("[data-board-id]");
      gesture={id:e.pointerId,type:"pan",sx:e.clientX,sy:e.clientY,tx,ty,el,moved:false};
      try{viewport.setPointerCapture(e.pointerId);}catch(_){}
      viewport.classList.add("is-panning");e.preventDefault();
    }
    function onMove(e){
      if(phase==="drawing"){
        if(e.pointerId===inkPointer){e.preventDefault();const samples=e.getCoalescedEvents?.()||[];if(samples.length)samples.forEach(appendInk);else appendInk(e);queueInkPaint();}
        return;
      }
      if(phase==="following"){
        inside=true;position=point(e);document.body.classList.add("v12-object-cursor");preview();return;
      }
      if(!gesture||gesture.id!==e.pointerId||gesture.type!=="pan")return;
      const dx=e.clientX-gesture.sx,dy=e.clientY-gesture.sy;
      if(Math.abs(dx)+Math.abs(dy)>4)gesture.moved=true;
      if(gesture.moved){tx=gesture.tx+dx;ty=gesture.ty+dy;transform();}
    }
    function end(e){
      if(inkPointer!==null&&e.pointerId===inkPointer){
        if(e.type==="pointerup")appendInk(e);
        const id=inkPointer;inkPointer=null;
        try{if(viewport.hasPointerCapture(id))viewport.releasePointerCapture(id);}catch(_){}
        const result=serializeInk();sync();setStatus(result?"Keep drawing, pan to another spot, or publish your drawing.":"Drawing is too detailed to save. Undo a stroke or clear to try again.");return;
      }
      if(!gesture||gesture.id!==e.pointerId)return;const g=gesture;gesture=null;
      viewport.classList.remove("is-panning");
      try{if(viewport.hasPointerCapture(e.pointerId))viewport.releasePointerCapture(e.pointerId);}catch(_){}
      if(e.type==="pointercancel")return;
      if(g.type==="place"&&phase==="following"){lock(point(e));return;}
      if(g.type==="pan"&&!g.moved){if(g.el){selectPublic(g.el);g.el.focus({preventScroll:true});}else{activeObject=null;layer.querySelectorAll("[data-open]").forEach(el=>delete el.dataset.open);syncOwner();}}
    }
    function action(e){
      const b=e.target.closest("button");if(!b||posting||inkPointer!==null)return;
      if(b.hasAttribute("data-v13-own-edit"))beginEdit("words");
      else if(b.hasAttribute("data-v13-own-move"))beginEdit("move");
      else if(b.hasAttribute("data-v13-own-delete"))removeOwned();
      else if(b.hasAttribute("data-v13-own-close")){activeObject=null;layer.querySelectorAll("[data-open]").forEach(el=>delete el.dataset.open);syncOwner();}
      else if(b.hasAttribute("data-v12-tool"))choose(b.dataset.v12Tool);
      else if(b.hasAttribute("data-v12-pan")){if(phase==="drawing"){phase="ink-pan";sync();setStatus("Pan or zoom freely. Choose Draw again to continue your drawing.");}else if(tool&&phase==="following"){phase="pan";inside=false;sync();setStatus("Pan or zoom to a new spot, then resume placing.");}}
      else if(b.hasAttribute("data-ink-undo")){const old=strokes.pop();if(old)inkPoints-=old.length;serializeInk();sync();setStatus("Stroke undone. Keep drawing or publish.");}
      else if(b.hasAttribute("data-ink-clear")){strokes=[];inkPoints=0;serializeInk();sync();setStatus("Drawing cleared. Start again anywhere on the board.");}
      else if(b.hasAttribute("data-v12-place")){if(phase==="locked")unlock();else if(phase==="pan")unlock();else lock(center());}
      else if(b.hasAttribute("data-v12-edit"))openEditor();
      else if(b.hasAttribute("data-v12-cancel"))cancel();
      else if(b.hasAttribute("data-v12-publish"))post();
      else if(b.hasAttribute("data-board-zoom")){const a=b.dataset.boardZoom;if(a==="reset")recenter();else if(a==="fit")fitBoard();else zoomTo(scale*(a==="in"?1.25:.8));}
      else if(b===toggle){if(!tool||isSignature()){choose("sticky",true);}else if(panel.hidden)openEditor();else closeEditor();}
      else if(b.id==="board-compose-close"){closeEditor();}
      else if(b===bubble){prompts.hidden=!prompts.hidden;bubble.setAttribute("aria-expanded",String(!prompts.hidden));}
      else if(b.hasAttribute("data-board-prompt")){if(!tool||isSignature())choose("sticky");if(isSignature())return;messageField.value=b.dataset.boardPrompt;prompts.hidden=true;bubble.setAttribute("aria-expanded","false");sync();openEditor();}
    }
    root.addEventListener("click",action);
    form.addEventListener("input",sync);
    form.addEventListener("submit",e=>{e.preventDefault();if(!tool)choose("sticky");if(isSignature())return;if(phase==="pan"){phase="following";inside=false;}closeEditor();sync();if(phase==="locked")setStatus("Your object is locked. Publish when ready.");else setStatus("Click or tap anywhere on the board to place your object.");});
    if(placeSelect&&Array.isArray(window.REVERIE_SG_PLACES)){
      window.REVERIE_SG_PLACES.forEach((p,i)=>{const o=document.createElement("option");o.value=String(i);o.textContent=p.name;placeSelect.append(o);});
      placeSelect.addEventListener("change",()=>{const p=placeSelect.value===""?null:window.REVERIE_SG_PLACES[Number(placeSelect.value)];if(!p)return;if(isSignature())return;if(!tool)choose("dot");const spot={x:clamp(MAP.left+(p.lon-MAP.west)*MAP.scale,35,SIZE.width-35),y:clamp(MAP.top+(MAP.north-p.lat)*MAP.scale,35,SIZE.height-35)};scale=Math.max(scale,Math.min(1.05,Math.max(minScale(),viewport.clientWidth/1250)));tx=viewport.clientWidth/2-spot.x*scale;ty=viewport.clientHeight/2-spot.y*scale;transform();closeEditor();lock(spot);});
    }
    viewport.addEventListener("pointerdown",onDown);
    viewport.addEventListener("pointermove",onMove);
    viewport.addEventListener("pointerup",end);viewport.addEventListener("pointercancel",end);viewport.addEventListener("lostpointercapture",end);
    viewport.addEventListener("pointerenter",e=>{inside=true;if(phase==="following")position=point(e);preview();document.body.classList.toggle("v12-object-cursor",phase==="following");});
    viewport.addEventListener("pointerleave",()=>{inside=false;if(!gesture)preview();document.body.classList.remove("v12-object-cursor");});
    viewport.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();if(inkPointer!==null)return;const r=viewport.getBoundingClientRect();zoomTo(scale*(e.deltaY>0?.9:1.1),e.clientX-r.left,e.clientY-r.top);if(phase==="following"){position=point(e);preview();}},{passive:false});
    viewport.addEventListener("keydown",e=>{
      if(inkPointer!==null)return;
      const el=e.target.closest("[data-board-id]");
      if((e.key==="Enter"||e.key===" ")&&el){e.preventDefault();selectPublic(el);return;}
      if((e.key==="Enter"||e.key===" ")&&e.target===marker){e.preventDefault();unlock();return;}
      if(e.key==="Enter"&&phase==="following"){e.preventDefault();lock(position||center());return;}
      if(e.key==="Escape"&&tool){e.preventDefault();cancel();return;}
      const delta=e.shiftKey?95:38;
      if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();const dx=e.key==="ArrowRight"?delta:e.key==="ArrowLeft"?-delta:0,dy=e.key==="ArrowDown"?delta:e.key==="ArrowUp"?-delta:0;tx+=dx;ty+=dy;transform();}
      else if(e.key==="+"||e.key==="="){e.preventDefault();zoomTo(scale*1.14);}
      else if(e.key==="-"){e.preventDefault();zoomTo(scale/1.14);}
    });
    const onResize=()=>{if(alive&&root.isConnected&&inkPointer===null)recenter();};
    window.addEventListener("resize",onResize,{passive:true});
    const route=()=>{if(!root.isConnected)dispose?.();};
    window.addEventListener("hashchange",route);
    dispose=()=>{alive=false;if(inkFrame)window.cancelAnimationFrame?.(inkFrame);refreshVersion++;clearInterval(timer);window.removeEventListener("resize",onResize);window.removeEventListener("hashchange",route);document.body.classList.remove("v12-object-cursor");dispose=null;};
    recenter();sync();load();if(live)timer=setInterval(refresh,25000);
    root.querySelector("#board-data-notice").textContent=live?"Objects are public once published. After ownership setup, edit keys stay in the browser that posts a new object; clearing browser data loses that access. Older objects cannot be claimed. Please do not include private addresses or contact information.":"This preview saves objects in this browser only.";
  }
  window.ReverieBoard=Object.freeze({mount,palette,draftBar,encode,decode,tools,objectHTML,noteHTML,arrangeUnplaced,MAP});
})();

