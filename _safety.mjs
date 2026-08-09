import puppeteer from 'puppeteer';
const b=await puppeteer.launch({headless:'new',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--autoplay-policy=no-user-gesture-required']});
async function idleStability(q,secs){ const pg=await b.newPage(); await pg.setViewport({width:1440,height:900,deviceScaleFactor:1});
  await pg.goto('http://localhost:8123/cytoled-site/dist/index.html'+q,{waitUntil:'networkidle2'}); await new Promise(r=>setTimeout(r,1500));
  // sample relight + theme + body bg luminance many times over `secs`, count transitions
  const res=await pg.evaluate(async(secs)=>{ const scene=document.querySelector('.hero-scene'); let lastA='',lastT='',lastL=-1,accFlips=0,themeFlips=0,maxLumRate=0,lp=null,lt=0;
    const N=Math.round(secs*1000/100);
    for(let i=0;i<N;i++){ const a=getComputedStyle(scene).getPropertyValue('--haccent').trim(); const t=document.querySelector('.cds--white')?'w':'g';
      const m=(getComputedStyle(document.body).backgroundColor||'').match(/\d+/g); const L=m?(0.2126*m[0]+0.7152*m[1]+0.0722*m[2])/255:0;
      const now=performance.now(); if(lp!=null){ const dt=(now-lt)/1000; if(dt>0){ const rate=Math.abs(L-lp)/dt; if(rate>maxLumRate)maxLumRate=rate; } } lp=L; lt=now;
      if(i){ if(a!==lastA)accFlips++; if(t!==lastT)themeFlips++; } lastA=a; lastT=t;
      await new Promise(r=>setTimeout(r,100)); }
    return {accFlips,themeFlips,maxLumRate:+maxLumRate.toFixed(4)}; },secs);
  console.log('IDLE '+(q||'(default)')+' over '+secs+'s =>',JSON.stringify(res));
  await pg.close(); }
await idleStability('',8);
await idleStability('?t=06:40',6);     // near sunrise boundary
await idleStability('?mode=day',6);
// drag test: drag the header slider, confirm it settles (one transition, not oscillation)
{ const pg=await b.newPage(); await pg.setViewport({width:1440,height:900,deviceScaleFactor:1});
  let ov=0; await pg.evaluateOnNewDocument(()=>window.__DIAG=1); pg.on('console',m=>{ if(m.text().startsWith('OV ')) ov++; });
  await pg.goto('http://localhost:8123/cytoled-site/dist/index.html?mode=day',{waitUntil:'networkidle2'}); await new Promise(r=>setTimeout(r,1200));
  // one drag on the dial handle to noon-ish, then idle 4s and count further OV calls
  const before=ov;
  await pg.evaluate(()=>{ const h=document.getElementById('cslHandle'); const svg=document.querySelector('.cslider'); const r=svg.getBoundingClientRect();
    function ev(ty,x,y){ svg.dispatchEvent(new PointerEvent(ty,{clientX:x,clientY:y,bubbles:true,pointerId:1})); }
    ev('pointerdown', r.left+r.width*0.05, r.top+r.height*0.5); ev('pointermove', r.left+r.width*0.05, r.top+r.height*0.5); ev('pointerup', r.left+r.width*0.05, r.top+r.height*0.5); });
  const afterDrag=ov; await new Promise(r=>setTimeout(r,4000)); const afterIdle=ov;
  console.log('DRAG: OV during drag='+(afterDrag-before)+', OV during 4s idle AFTER release='+(afterIdle-afterDrag)+' (must be 0 = no oscillation)');
  await pg.close(); }
await b.close();
