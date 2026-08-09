/* Pure-SVG interactive charts (REAL data only). Colors read from themed CSS vars
   so they follow day/night. round-3 fixes:
   - melanopsin = LINEAR y-axis (near-zero reads as near-zero, the actual selling
     point), labeled axes, bigger text.
   - transmission = the measured curve drawn in the THEME TEXT color (unambiguous
     vs the rainbow reference strip, no "second gradient"), bigger text, an explicit
     "0% below 580 nm" callout so it's obvious why flat-to-580 is the good thing.
   - irradiance unchanged (praised); dimmer exists only for One Plus (data-driven). */
import { SPECTRA, IRRADIANCE } from './realdata.js';
const NS = 'http://www.w3.org/2000/svg';
const el = (t, a, txt) => { const e = document.createElementNS(NS, t); if (a) for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; };
const cssv = (mount, name, fb) => (getComputedStyle(mount).getPropertyValue(name).trim() || fb);
/* Maurits pass 2026-07-22, item 17: SVG text scales with the container, so a
   12-unit label in a 620 viewBox renders ~7px in a 350px phone column. fsizer
   returns a font-size floor function for a chart: every label renders >=12
   CSS px at the mount's CURRENT width (Chart.jsx re-draws on resize). */
const fsizer = (mount, vbW) => { const k = vbW / Math.max(mount.clientWidth || vbW, 180); return (px) => Math.round(px * k * 10) / 10; }; /* Maurits 2026-07-23: constant RENDERED size - fs(15) renders 15px at any width (the old floor made 12.7px the ceiling everywhere); also used for stroke widths */
function wl2rgb(wl){ let r=0,g=0,b=0; if(wl>=380&&wl<440){r=-(wl-440)/60;b=1;} else if(wl<490){g=(wl-440)/50;b=1;} else if(wl<510){g=1;b=-(wl-510)/20;} else if(wl<580){r=(wl-510)/70;g=1;} else if(wl<645){r=1;g=-(wl-645)/65;} else if(wl<=780){r=1;} return `rgb(${(r*255)|0},${(g*255)|0},${(b*255)|0})`; }
function frame(mount, W, H){ mount.innerHTML=''; const svg=el('svg',{viewBox:`0 0 ${W} ${H}`,preserveAspectRatio:'xMidYMid meet',width:'100%',role:'img'});
  // 2026-06-29 critique fix (A#9b / B3 / C6 / C16 — graph SHRINKS on hover): lock the
  // SVG box to its viewBox aspect ratio so its rendered height is determined ONLY by its
  // own width, never by a flex/grid stretch or the readout text changing on hover.
  svg.style.display='block'; svg.style.width='100%'; svg.style.height='auto'; svg.style.aspectRatio=W+' / '+H;
  mount.appendChild(svg);
  // 2026-07-01 defect ("glitches out when you hover over it, it gets smaller"): the OTHER
  // half of the hover glitch was the readout TEXT swap — the long default sentence (3-4
  // wrapped lines) is replaced by a short 1-line reading on hover, so the tile height
  // jumped and the page shifted under the cursor. Fix: the FIRST text written (always the
  // long default) stays in normal flow as an invisible height ghost; the live text renders
  // in an absolute overlay on top. The readout height is now invariant under hover.
  const read=document.createElement('div'); read.className='chart-readout';
  const ghost=document.createElement('div'); ghost.className='chart-readout-ghost'; ghost.setAttribute('aria-hidden','true');
  const live=document.createElement('div'); live.className='chart-readout-live';
  read.appendChild(ghost); read.appendChild(live); mount.appendChild(read);
  let seeded=false;
  const readApi={
    set innerHTML(h){ if(!seeded){ ghost.innerHTML=h; seeded=true; } live.innerHTML=h; },
    get innerHTML(){ return live.innerHTML; },
  };
  return {svg,read:readApi}; }

// Turn 53: split the one overloaded graph into TWO clear stacked panels in the same SVG
// (so the home files don't change): (1) the melanopsin sensitivity curve; (2) what
// CytoSleep removes (block ≤580 on a spectrum strip). Strip fades past 660 (photopic).
export function melanopsin(mount){
  const W=620,H=426,padL=64,padR=22,wMin=400,wMax=700,lmax=480;
  const acc=cssv(mount,'--accent-ink','#B83C12'), txt=cssv(mount,'--txt','#1a1430'), dim=cssv(mount,'--txt-dim','#666');
  const {svg,read}=frame(mount,W,H); const x0=padL,x1=W-padR; const u=fsizer(mount,W);
  const X=w=>x0+(w-wMin)/(wMax-wMin)*(x1-x0);
  const nom=(lam)=>{ const x=lmax/lam,A=0.8795,B=0.922,C=1.104; return Math.max(0,Math.min(1,1/(Math.exp(69.7*(A-x))+Math.exp(28*(B-x))+Math.exp(-14.9*(C-x))+0.674))); };
  const stripFade=w=> w<=660 ? .92 : Math.max(0, .92*(1-(w-660)/42));            // pure red 660 → fades by ~700
  // ---------- PANEL 1, melanopsin sensitivity ----------
  const p1t=46,p1b=210; const Y=v=>p1b-Math.max(0,Math.min(1,v))*(p1b-p1t);
  svg.appendChild(el('text',{x:x0,y:28,'font-size':u(16),fill:txt,'font-weight':600},'1 · What your eyes read as “daytime”'));
  [0,0.5,1].forEach(v=>{ const y=Y(v); svg.appendChild(el('line',{x1:x0,y1:y,x2:x1,y2:y,stroke:dim,'stroke-opacity':.26,'stroke-width':u(1.75)}));
    svg.appendChild(el('text',{x:x0-10,y:y+5,'text-anchor':'end','font-size':u(15),fill:dim},(v*100)+'%')); });
  let d=''; for(let w=wMin;w<=wMax;w+=2){ d+=(w===wMin?'M':'L')+X(w).toFixed(1)+' '+Y(nom(w)).toFixed(1)+' '; }
  svg.appendChild(el('path',{d:d+`L${X(wMax)} ${p1b} L${X(wMin)} ${p1b} Z`,fill:acc,'fill-opacity':.13}));
  svg.appendChild(el('path',{d,fill:'none',stroke:acc,'stroke-width':u(3)}));
  svg.appendChild(el('line',{x1:X(480),y1:p1t,x2:X(480),y2:p1b,stroke:'#5aa0ff','stroke-width':u(1.75),'stroke-dasharray':u(4)+' '+u(4)}));
  svg.appendChild(el('text',{x:X(480)+7,y:p1t+14,'font-size':u(15),fill:'#5aa0ff','font-weight':600},'480 nm peak'));
  if((mount.clientWidth||W)>=470) svg.appendChild(el('text',{x:20,y:(p1t+p1b)/2,'text-anchor':'middle','font-size':u(14),fill:dim,transform:`rotate(-90 20 ${(p1t+p1b)/2})`},'% of peak'));
  // ---------- PANEL 2, what CytoSleep removes: REAL measured transmission (A10) ----------
  const p2t=288,p2b=354,G=SPECTRA.grid;
  const Tr=(arr,i)=> SPECTRA.baseline[i]>0.4 ? Math.max(0,Math.min(1, arr[i]/SPECTRA.baseline[i])) : 0;
  const Y2=v=>p2b-Math.max(0,Math.min(1,v))*(p2b-p2t);
  svg.appendChild(el('text',{x:x0,y:p2t-16,'font-size':u(16),fill:txt,'font-weight':600},'2 · What CytoSleep removes, measured'));
  [0,1].forEach(v=>{ const y=Y2(v); svg.appendChild(el('line',{x1:x0,y1:y,x2:x1,y2:y,stroke:dim,'stroke-opacity':.26,'stroke-width':u(1.75)}));
    svg.appendChild(el('text',{x:x0-8,y:y+4,'text-anchor':'end','font-size':u(15),fill:dim},(v*100)+'%')); });
  svg.appendChild(el('line',{x1:X(580),y1:p2t,x2:X(580),y2:p2b,stroke:dim,'stroke-width':u(1.75),'stroke-dasharray':u(3)+' '+u(3)}));
  const mk2=(arr,col,wid,fop)=>{ let d=''; for(let i=0;i<G.length;i++){ if(G[i]<wMin||G[i]>wMax) continue; d+=(d?'L':'M')+X(G[i]).toFixed(1)+' '+Y2(Tr(arr,i)).toFixed(1)+' '; }
    if(fop) svg.appendChild(el('path',{d:d+`L${X(wMax)} ${p2b} L${X(wMin)} ${p2b} Z`,fill:col,'fill-opacity':fop}));
    svg.appendChild(el('path',{d,fill:'none',stroke:col,'stroke-width':wid})); };
  mk2(SPECTRA.competition,'#3a7bd5',2,0);
  mk2(SPECTRA.cytosleep,acc,3,.14);
  const sb=p2b+9,sh=9;                                                  // spectrum strip = wavelength colorbar
  for(let w=wMin;w<wMax;w+=4) svg.appendChild(el('rect',{x:X(w),y:sb,width:(X(w+4)-X(w))+0.6,height:sh,fill:wl2rgb(w),opacity:stripFade(w)}));
  [400,480,580,660,700].forEach(w=>svg.appendChild(el('text',{x:X(w),y:sb+sh+16,'text-anchor':'middle','font-size':u(15),fill:dim},w)));
  svg.appendChild(el('text',{x:(x0+x1)/2,y:sb+sh+34,'text-anchor':'middle','font-size':u(15),fill:txt},'Wavelength · nm'));
  svg.appendChild(el('line',{x1:X(602),y1:p2t-5,x2:X(602)+16,y2:p2t-5,stroke:acc,'stroke-width':u(3)})); svg.appendChild(el('text',{x:X(602)+22,y:p2t-1,'font-size':u(13),fill:txt},'CytoSleep'));
  svg.appendChild(el('line',{x1:X(602),y1:p2t+12,x2:X(602)+16,y2:p2t+12,stroke:'#3a7bd5','stroke-width':u(2)})); svg.appendChild(el('text',{x:X(602)+22,y:p2t+16,'font-size':u(13),fill:dim},'Competitor'));
  // hover on panel 1
  const def='Two views: (1) melanopsin, your eye’s clock sensor, peaks at <b>480 nm</b>; (2) the real measured CytoSleep transmission sits near 0% below <b>580 nm</b>, blocking the daytime band far harder than a typical competitor.';
  read.innerHTML=def;
  const hx=el('line',{stroke:acc,'stroke-width':1.5,opacity:0}),hd=el('circle',{r:5,fill:acc,opacity:0}); svg.appendChild(hx); svg.appendChild(hd);
  const hit=el('rect',{x:x0,y:p1t,width:x1-x0,height:p1b-p1t,fill:'transparent'}); svg.appendChild(hit);
  hit.addEventListener('pointermove',e=>{ const r=svg.getBoundingClientRect(),sx=(e.clientX-r.left)/r.width*W; const w=Math.max(wMin,Math.min(wMax,wMin+(sx-x0)/(x1-x0)*(wMax-wMin)));
    const v=nom(w),x=X(w),y=Y(v); hx.setAttribute('x1',x);hx.setAttribute('x2',x);hx.setAttribute('y1',p1t);hx.setAttribute('y2',p1b);hx.setAttribute('opacity',.6); hd.setAttribute('cx',x);hd.setAttribute('cy',y);hd.setAttribute('opacity',1);
    read.innerHTML='<b>'+Math.round(w)+' nm</b>, '+(v*100<1?(v*100).toFixed(1):Math.round(v*100))+'% of peak melanopsin · '+(w<=580?'blocked by CytoSleep':'passes through'); });
  hit.addEventListener('pointerleave',()=>{ hx.setAttribute('opacity',0);hd.setAttribute('opacity',0); read.innerHTML=def; });
}

export function transmission(mount){
  // THREE real series (round-5): baseline (no glasses = 100%), a competitor lens, and CytoSleep.
  // % transmitted = (light through lens) / (source). Shows ours blocks the wakeful band hardest.
  const W=640,H=380,padL=58,padR=22,padT=44,padB=58,wMin=400,wMax=700;
  const txt=cssv(mount,'--txt','#1a1430'), dim=cssv(mount,'--txt-dim','#666'), acc=cssv(mount,'--accent-ink','#B83C12');
  const {svg,read}=frame(mount,W,H); const x0=padL,x1=W-padR,y0=H-padB,y1=padT; const u=fsizer(mount,W);
  const G=SPECTRA.grid;
  const Tr=(arr,i)=> SPECTRA.baseline[i]>0.4 ? Math.max(0,Math.min(1, arr[i]/SPECTRA.baseline[i])) : (arr===SPECTRA.baseline?1:0);
  const X=w=>x0+(w-wMin)/(wMax-wMin)*(x1-x0); const Y=v=>y0-v*(y0-y1);
  [0,0.25,0.5,0.75,1].forEach(v=>{ const y=Y(v); svg.appendChild(el('line',{x1:x0,y1:y,x2:x1,y2:y,stroke:dim,'stroke-opacity':.28,'stroke-width':u(2)})); svg.appendChild(el('text',{x:x0-10,y:y+5,'text-anchor':'end','font-size':u(15),fill:dim},(v*100)+'%')); });
  if((mount.clientWidth||W)>=470) svg.appendChild(el('text',{x:18,y:(y0+y1)/2,'text-anchor':'middle','font-size':u(14),fill:txt,transform:`rotate(-90 18 ${(y0+y1)/2})`},'Light transmitted through the lens'));
  for(let w=wMin;w<wMax;w+=4) svg.appendChild(el('rect',{x:X(w),y:y0+4,width:(X(w+4)-X(w))+0.6,height:6,fill:wl2rgb(w),opacity:.9}));
  [400,480,520,560,580,620,660,700].forEach(w=>svg.appendChild(el('text',{x:X(w),y:y0+26,'text-anchor':'middle','font-size':u(14),fill:dim},w)));
  svg.appendChild(el('text',{x:x1,y:y0+46,'text-anchor':'end','font-size':u(15),fill:txt},'Wavelength · nm'));
  svg.appendChild(el('line',{x1:X(580),y1:y1,x2:X(580),y2:y0,stroke:dim,'stroke-width':u(1.75),'stroke-dasharray':u(3)+' '+u(4)}));
  svg.appendChild(el('text',{x:X(580)-8,y:y0-6,'text-anchor':'end','font-size':u(14),fill:dim},'580 nm'));
  // A22: the flat "no glasses = 100%" baseline was a pointless line. It stays the
  // denominator for % transmitted, but only the two REAL lenses are plotted now.
  const series=[
    {arr:SPECTRA.competition,color:'#3a7bd5',name:'Typical competitor',w:2.4,dash:'',fill:0},
    {arr:SPECTRA.cytosleep,color:acc,name:'CytoSleep (ours)',w:3.4,dash:'',fill:.12},
  ];
  series.forEach(s=>{ let d=''; for(let i=0;i<G.length;i++){ if(G[i]<wMin||G[i]>wMax) continue; d+=(d?'L':'M')+X(G[i]).toFixed(1)+' '+Y(Tr(s.arr,i)).toFixed(1)+' '; }
    if(s.fill) svg.appendChild(el('path',{d:d+`L${X(wMax)} ${y0} L${X(wMin)} ${y0} Z`,fill:s.color,'fill-opacity':s.fill}));
    svg.appendChild(el('path',{d,fill:'none',stroke:s.color,'stroke-width':s.w,'stroke-dasharray':s.dash})); });
  // legend (top)
  if((mount.clientWidth||W)<380){ series.forEach((sr,si)=>{ const ly=y1-34+si*u(18); svg.appendChild(el('line',{x1:x0,y1:ly,x2:x0+20,y2:ly,stroke:sr.color,'stroke-width':sr.w,'stroke-dasharray':sr.dash})); svg.appendChild(el('text',{x:x0+26,y:ly+4,'font-size':u(13),fill:txt},sr.name)); }); }
  else { let lx=x0; series.forEach(sr=>{ svg.appendChild(el('line',{x1:lx,y1:y1-22,x2:lx+22,y2:y1-22,stroke:sr.color,'stroke-width':sr.w,'stroke-dasharray':sr.dash}));
    const t=el('text',{x:lx+28,y:y1-18,'font-size':u(14),fill:txt},sr.name); svg.appendChild(t); lx+=28+sr.name.length*u(7.2)+18; }); }
  const hx=el('line',{stroke:txt,'stroke-width':1.5,opacity:0}); svg.appendChild(hx);
  const hit=el('rect',{x:x0,y:y1,width:x1-x0,height:y0-y1,fill:'transparent'}); svg.appendChild(hit);
  const def='Real Hopoocolor OHSP-350F measurements. CytoSleep transmits 0% flat to 580 nm, the whole blue and green band your clock reads, while a typical competitor leaks much of it.';
  read.innerHTML=def;
  const near=w=>{ let bi=0,bd=1e9; for(let i=0;i<G.length;i++){ const dd=Math.abs(G[i]-w); if(dd<bd){bd=dd;bi=i;} } return bi; };
  hit.addEventListener('pointermove',e=>{ const r=svg.getBoundingClientRect(),sx=(e.clientX-r.left)/r.width*W; const w=Math.max(wMin,Math.min(wMax,wMin+(sx-x0)/(x1-x0)*(wMax-wMin))); const i=near(w);
    hx.setAttribute('x1',X(G[i]));hx.setAttribute('x2',X(G[i]));hx.setAttribute('y1',y1);hx.setAttribute('y2',y0);hx.setAttribute('opacity',.6);
    read.innerHTML='At <b>'+G[i]+' nm</b>: CytoSleep '+Math.round(Tr(SPECTRA.cytosleep,i)*100)+'% · competitor '+Math.round(Tr(SPECTRA.competition,i)*100)+'% transmitted'; });
  hit.addEventListener('pointerleave',()=>{ hx.setAttribute('opacity',0); read.innerHTML=def; });
}

/* briefs 35+36 polish: the consolidated irradiance chart. Wavelength-true line
   colour (660 pure red / 850 violet / combined accent), a soft gradient area
   fill instead of the flat wash, the 10-50 mW/cm² research window shaded with
   a quiet label (carried over from the retired fifteen-distances register),
   fainter grid, tabular tick type, richer hover readout. Same real data. */
export function irradiance(mount, opts){
  opts=opts||{}; const m=IRRADIANCE.models[opts.model]||IRRADIANCE.models['one-plus'];
  const combined=!!m.combined; const rows = m.hasDimmer ? m.dimmer[opts.dimmer||'100'] : m.rows;
  const wl = combined?1:(opts.wl==null?3:opts.wl);  // 1=660,2=850,3=mix
  const acc=cssv(mount,'--accent-ink','#B83C12'), txt=cssv(mount,'--txt','#1a1430'), dim=cssv(mount,'--txt-dim','#666');
  const line = combined ? acc : (wl===1 ? '#d9271e' : wl===2 ? '#7b5bd6' : acc); // 660 pure red, 850 violet
  const W=620,H=360,padL=58,padR=22,padT=24,padB=56,dMax=200;
  const {svg,read}=frame(mount,W,H); const x0=padL,x1=W-padR,y0=H-padB,y1=padT,maxY=60;
  const fs=fsizer(mount,W); // 2026-07-23: fs(px) = CONSTANT rendered px at any width
  const X=d=>x0+Math.sqrt(d/dMax)*(x1-x0); const Y=v=>y0-Math.max(0,Math.min(1,v/maxY))*(y0-y1);
  // gradient area fill under the curve
  const gid='irrfill-'+(wl||'c'); const defs=el('defs'); const grad=el('linearGradient',{id:gid,x1:0,y1:0,x2:0,y2:1});
  grad.appendChild(el('stop',{offset:'0%','stop-color':line,'stop-opacity':.26}));
  grad.appendChild(el('stop',{offset:'100%','stop-color':line,'stop-opacity':.02}));
  defs.appendChild(grad); svg.appendChild(defs);
  // the 10-50 mW/cm² research window, shaded quietly behind everything
  svg.appendChild(el('rect',{x:x0,y:Y(50),width:x1-x0,height:Y(10)-Y(50),fill:dim,'fill-opacity':.07}));
  [10,50].forEach(v=>svg.appendChild(el('line',{x1:x0,y1:Y(v),x2:x1,y2:Y(v),stroke:dim,'stroke-opacity':.34,'stroke-width':fs(1.75),'stroke-dasharray':fs(2)+' '+fs(5)})));
  svg.appendChild(el('text',{x:x1-8,y:Y(50)+16,'text-anchor':'end','font-size':fs(14),fill:dim,'letter-spacing':'.04em'},'research window · 10-50'));
  /* Maurits pass 2026-07-22, item 16: the numbered gridlines were near-invisible
     hairlines (.1 / .07 opacity). A bit thicker and more visible - not a ton -
     so the scale reads without competing with the trace. */
  [0,20,40,60].forEach(v=>{ const y=Y(v); svg.appendChild(el('line',{x1:x0,y1:y,x2:x1,y2:y,stroke:dim,'stroke-opacity':.28,'stroke-width':fs(2)})); svg.appendChild(el('text',{x:x0-10,y:y+4,'text-anchor':'end','font-size':fs(15),fill:dim,style:'font-variant-numeric:tabular-nums'},v)); });
  if((mount.clientWidth||W)>=470) svg.appendChild(el('text',{x:18,y:(y0+y1)/2,'text-anchor':'middle','font-size':fs(15),fill:dim,transform:`rotate(-90 18 ${(y0+y1)/2})`},'Irradiance · mW/cm²'));
  ((mount.clientWidth||W)<340?[1,10,30,60,100,200]:[1,10,30,60,100,150,200]).forEach(d=>{ svg.appendChild(el('line',{x1:X(d),y1:y1,x2:X(d),y2:y0,stroke:dim,'stroke-opacity':.2,'stroke-width':fs(1.5)})); svg.appendChild(el('text',{x:X(d),y:y0+22,'text-anchor':'middle','font-size':fs(15),fill:dim,style:'font-variant-numeric:tabular-nums'},d)); });
  svg.appendChild(el('text',{x:x1,y:y0+42,'text-anchor':'end','font-size':fs(15),fill:dim},'Distance · cm'));
  let d=''; rows.forEach((r,i)=>{ d+=(i?'L':'M')+X(r[0]).toFixed(1)+' '+Y(r[wl]).toFixed(1)+' '; });
  svg.appendChild(el('path',{d:d+`L${X(200)} ${y0} L${X(1)} ${y0} Z`,fill:`url(#${gid})`}));
  svg.appendChild(el('path',{d,fill:'none',stroke:line,'stroke-width':fs(2.75),'stroke-linejoin':'round','stroke-linecap':'round'}));
  rows.forEach(r=>{ svg.appendChild(el('circle',{cx:X(r[0]),cy:Y(r[wl]),r:fs(3.6),fill:line,stroke:'rgba(255,255,255,.85)','stroke-width':fs(1.2)})); });
  const hx=el('line',{stroke:line,'stroke-width':1.2,opacity:0}),hd=el('circle',{r:6,fill:'none',stroke:line,'stroke-width':2,opacity:0}); svg.appendChild(hx); svg.appendChild(hd);
  const hit=el('rect',{x:x0,y:y1,width:x1-x0,height:y0-y1,fill:'transparent'}); svg.appendChild(hit);
  const wlName=combined?'660+850 nm':['','660 nm','850 nm','660+850 nm'][wl];
  const def='Measured with a Sanwa LP1 (real per-model data). Hover to read '+wlName+' irradiance at a distance; the shaded band is the 10-50 mW/cm² research window.';
  read.innerHTML=def;
  hit.addEventListener('pointermove',e=>{ const r=svg.getBoundingClientRect(),sx=(e.clientX-r.left)/r.width*W; let bi=0,bd=1e9; rows.forEach((row,i)=>{ const dx=Math.abs(X(row[0])-sx); if(dx<bd){bd=dx;bi=i;} });
    const row=rows[bi]; const inBand=row[wl]>=10&&row[wl]<=50;
    hx.setAttribute('x1',X(row[0]));hx.setAttribute('x2',X(row[0]));hx.setAttribute('y1',y1);hx.setAttribute('y2',y0);hx.setAttribute('opacity',.5); hd.setAttribute('cx',X(row[0]));hd.setAttribute('cy',Y(row[wl]));hd.setAttribute('opacity',1);
    read.innerHTML='<b>'+row[wl]+' mW/cm²</b> '+wlName+' at <b>'+row[0]+' cm</b>'+(inBand?' · inside the research window':''); });
  hit.addEventListener('pointerleave',()=>{ hx.setAttribute('opacity',0);hd.setAttribute('opacity',0); read.innerHTML=def; });
}
