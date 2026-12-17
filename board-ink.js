/* Direct board ink. Coordinates remain in the board's world space. */
(() => {
  "use strict";
  const codec=window.ReverieSignatures;
  const prefix="[[rv22:ink]]", legacyPrefix="[[rv20:sig]]";
  const boardWidth=2100, boardHeight=1360;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const color="#fff0d6", outline="#18233a";
  function encode(strokes,nib) {
    if(!Array.isArray(strokes)||!strokes.length||strokes.length>24)return null;
    const points=strokes.flat();
    if(!points.length||points.some(p=>!Array.isArray(p)||!Number.isFinite(p[0])||!Number.isFinite(p[1])))return null;
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
    const x=clamp(Math.round((l+r)/2),35,boardWidth-35),y=clamp(Math.round((t+b)/2),35,boardHeight-35);
    const pen=clamp(Math.round(nib),1,18),pad=pen+3;
    const w=Math.ceil(2*(Math.max(x-l,r-x)+pad)),h=Math.ceil(2*(Math.max(y-t,b-y)+pad));
    if(w>2200||h>1460||w<1||h<1)return null;
    const head=prefix+w+","+h+","+pen+";";
    const normalized=strokes.map(stroke=>stroke.map(p=>[(p[0]-x+w/2)/w,(p[1]-y+h/2)/h]));
    const compressed=codec.encodeDrawing(normalized,{limit:320-head.length+legacyPrefix.length,width:w,height:h});
    if(!compressed)return null;
    const message=head+compressed.slice(legacyPrefix.length);
    return message.length<=320?{x,y,message}:null;
  }
  function decode(message) {
    if(typeof message!=="string"||message.length>320)return null;
    if(message.startsWith(prefix)){
      const match=message.slice(prefix.length).match(/^(\d{1,4}),(\d{1,4}),(\d{1,2});([A-Za-z0-9_.-]+)$/);
      if(!match)return null;
      const w=Number(match[1]),h=Number(match[2]),nib=Number(match[3]);
      if(w<1||w>2200||h<1||h>1460||nib<1||nib>18)return null;
      const strokes=codec.decodeDrawing(legacyPrefix+match[4]);
      return strokes?{kind:"draw",w,h,nib,strokes,direct:true}:null;
    }
    const legacy=codec.parseSignature({id:"signature",message});
    if(legacy?.kind==="draw")return {...legacy,w:232,h:87,nib:4.5,direct:false};
    if(legacy?.kind==="type")return {...legacy,w:232,h:87,direct:false};
    return null;
  }
  function worldStrokes(mark,x,y) {
    return mark.strokes.map(stroke=>stroke.map(p=>[x-mark.w/2+p[0]*mark.w,y-mark.h/2+p[1]*mark.h]));
  }
  function render(canvas,strokes,w,h,nib) {
    const ctx=canvas.getContext("2d");if(!ctx)return;
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.lineJoin=ctx.lineCap="round";
    function stroke(points,width,paint) {
      if(!points.length)return;
      ctx.beginPath();ctx.strokeStyle=ctx.fillStyle=paint;ctx.lineWidth=width;
      if(points.length===1){ctx.arc(points[0][0],points[0][1],width/2,0,Math.PI*2);ctx.fill();return;}
      ctx.moveTo(...points[0]);
      for(let i=1;i<points.length-1;i++){const a=points[i],b=points[i+1];ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);}
      ctx.lineTo(...points[points.length-1]);ctx.stroke();
    }
    for(const points of strokes)stroke(points,nib+Math.max(.7,nib*.65),outline);
    for(const points of strokes)stroke(points,nib,color);
  }
  function paint(canvas,mark) {
    if(mark?.kind!=="draw")return;
    render(canvas,mark.strokes.map(s=>s.map(p=>[p[0]*mark.w,p[1]*mark.h])),mark.w,mark.h,mark.nib);
  }
  function paintDraft(canvas,strokes,nib){render(canvas,strokes,boardWidth,boardHeight,nib);}
  window.ReverieBoardInk=Object.freeze({encode,decode,worldStrokes,paint,paintDraft,boardWidth,boardHeight});
})();
