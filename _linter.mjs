import puppeteer from 'puppeteer';
const BASE = 'http://localhost:8123/cytoled-site/dist/index.html';
const ROUTES = [['A-home','/a'],['A-panels','/a/panels'],['A-glasses','/a/glasses'],['B-home','/b'],['B-panels','/b/panels'],['B-glasses','/b/glasses']];

// Ported verbatim from design-linter/linter.js: Carbon spacing-scale + gap-rhythm, z>=0 only.
const LINT = `function(){
  var CARBON=[2,4,8,12,16,24,32,40,48,64,80,96,160], SPACING_TOL=1, GAP_DISTINCT_MAX=2, GAP_GROUP_TOL=2, MIN_BOX=4;
  function px(s){var n=parseFloat(s);return isNaN(n)?0:n;}
  function nearestCarbon(v){var best=CARBON[0],bd=Infinity;for(var i=0;i<CARBON.length;i++){var d=Math.abs(v-CARBON[i]);if(d<bd){bd=d;best=CARBON[i];}}return best;}
  function onScale(v){if(v===0)return true;return Math.abs(v-nearestCarbon(v))<=SPACING_TOL;}
  function twoNearest(v){var s=CARBON.slice().sort(function(a,b){return Math.abs(a-v)-Math.abs(b-v);});return [s[0],s[1]].sort(function(a,b){return a-b;});}
  function effZ(cs){var z=cs.zIndex;if(z==='auto'||z==='')return 0;var n=parseInt(z,10);return isNaN(n)?0:n;}
  function vis(el,cs,r){if(cs.display==='none'||cs.visibility==='hidden')return false;if(px(cs.opacity)===0)return false;if(r.width<MIN_BOX||r.height<MIN_BOX)return false;return true;}
  function sel(el){if(!el||el===document.body)return 'body';var s=el.tagName.toLowerCase();if(el.id)return s+'#'+el.id;var cls=(el.getAttribute('class')||'').trim().split(/\\s+/).filter(Boolean);if(cls.length)s+='.'+cls.slice(0,2).join('.');return s;}
  var all=document.body.querySelectorAll('*'); var items=[];
  all.forEach(function(el){var cs,r;try{cs=getComputedStyle(el);r=el.getBoundingClientRect();}catch(e){return;}if(!vis(el,cs,r))return;if(effZ(cs)<0)return;items.push({el:el,cs:cs,r:r});});
  var spacing=[], rhythm=[], rawSpacing=0, rawRhythm=0;
  function cn(el){return el.className&&el.className.toString?el.className.toString():'';}
  function isCarbon(el){return /cds--/.test(cn(el))||(el.closest&&el.closest('.cds--btn,.cds--content-switcher,.cds--slider,.cds--tag,.cds--data-table,svg'));}
  // check 1: spacing on scale. FREEHAND = exclude Carbon-component internals (their padding IS
  // Carbon) and horizontal margins (dominated by margin:auto centering / grid placement).
  var sides=[['marginTop','top','m'],['marginRight','right','mx'],['marginBottom','bottom','m'],['marginLeft','left','mx'],['paddingTop','top','p'],['paddingRight','right','p'],['paddingBottom','bottom','p'],['paddingLeft','left','p']];
  items.forEach(function(it){
    var carbon=isCarbon(it.el);
    sides.forEach(function(pe){var v=px(it.cs[pe[0]]);if(v>0&&!onScale(v)){rawSpacing++; if(carbon||pe[2]==='mx')return; var n=twoNearest(v);spacing.push({sel:sel(it.el),msg:(pe[0].indexOf('margin')===0?'margin':'padding')+'-'+pe[1]+' '+v.toFixed(0)+'px -> '+n[0]+'/'+n[1]});}});
    [['rowGap','row-gap'],['columnGap','column-gap']].forEach(function(pe){var raw=it.cs[pe[0]];if(raw&&raw!=='normal'){var v=px(raw);if(v>0&&!onScale(v)){rawSpacing++; if(carbon)return; var n=twoNearest(v);spacing.push({sel:sel(it.el),msg:pe[1]+' '+v.toFixed(0)+'px -> '+n[0]+'/'+n[1]});}}});
  });
  // check 2: gap rhythm. FREEHAND = only real repeated GROUPS (>=3 children sharing a class), on
  // flex/grid that is NOT space-between/around/evenly, and not inside <svg> (chart internals).
  var itemSet=new Set(items.map(function(i){return i.el;})); var seen=new Set();
  items.forEach(function(it){
    var parent=it.el.parentElement; if(!parent||seen.has(parent))return; seen.add(parent);
    if(parent.tagName==='svg'||parent.tagName==='g'||(parent.closest&&parent.closest('svg')))return;
    var kids=Array.prototype.filter.call(parent.children,function(c){return itemSet.has(c);}); if(kids.length<3)return;
    var pcs;try{pcs=getComputedStyle(parent);}catch(e){return;}
    // rhythm only applies to real flex/grid layout groups in normal flow (not absolute overlays,
    // not inline text runs). Skip otherwise — those gaps aren't a Carbon rhythm.
    if(!(pcs.display.indexOf('flex')>=0||pcs.display.indexOf('grid')>=0))return;
    var flow=kids.every(function(k){var p=getComputedStyle(k).position;return p==='static'||p==='relative';});
    if(!flow)return;
    // skip text containers (direct non-whitespace text nodes) — those are prose, not card groups
    var hasText=Array.prototype.some.call(parent.childNodes,function(n){return n.nodeType===3&&n.textContent.trim().length;});
    if(hasText)return;
    var distributed=/space-(between|around|evenly)/.test(pcs.justifyContent||'');
    // is this a real repeated group? >=3 kids sharing the same first class token
    var firstTok=function(e){var c=cn(e).trim().split(/\\s+/)[0]||e.tagName;return c;};
    var toks={}; kids.forEach(function(k){var t=firstTok(k);toks[t]=(toks[t]||0)+1;});
    var maxSame=Math.max.apply(null,Object.keys(toks).map(function(k){return toks[k];}));
    var realGroup=maxSame>=3;
    var isFlexCol=pcs.display.indexOf('flex')>=0&&pcs.flexDirection.indexOf('column')===0;
    var isFlexRow=pcs.display.indexOf('flex')>=0&&pcs.flexDirection.indexOf('column')!==0;
    var isGrid=pcs.display.indexOf('grid')>=0, isBlock=pcs.display==='block';
    var rects=kids.map(function(k){return k.getBoundingClientRect();});
    var vertical=isFlexCol||isGrid||isBlock||!isFlexRow; var gaps=[];
    for(var i=1;i<rects.length;i++){var p=rects[i-1],c=rects[i],g;if(vertical){if(c.top<p.top-2)continue;g=c.top-p.bottom;}else{if(c.left<p.left-2)continue;g=c.left-p.right;}if(g>=-SPACING_TOL&&g<400)gaps.push(Math.max(0,g));}
    if(gaps.length<2)return;
    var clusters=[]; gaps.slice().sort(function(a,b){return a-b;}).forEach(function(g){var last=clusters[clusters.length-1];if(last&&Math.abs(g-last.mean)<=GAP_GROUP_TOL){last.vals.push(g);last.mean=last.vals.reduce(function(s,x){return s+x;},0)/last.vals.length;}else clusters.push({vals:[g],mean:g});});
    var distinct=clusters.length, off=clusters.filter(function(c){return !onScale(c.mean);});
    var fires = distinct>GAP_DISTINCT_MAX || off.length>0;
    if(!fires)return; rawRhythm++;
    if(!realGroup||distributed)return; // not a real repeated group, or space-between distribution
    if(distinct>GAP_DISTINCT_MAX) rhythm.push({sel:sel(parent),msg:distinct+' distinct gaps ('+clusters.map(function(c){return c.mean.toFixed(0);}).join(',')+')px - no rhythm'});
    else rhythm.push({sel:sel(parent),msg:'gap '+off.map(function(c){return c.mean.toFixed(0);}).join(',')+'px off scale'});
  });
  return {spacing:spacing,rhythm:rhythm,rawSpacing:rawSpacing,rawRhythm:rawRhythm,n:items.length};
}`;

const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
let tot = 0; const agg = {};
for (const mode of ['day', 'night']) {
  for (const [name, route] of ROUTES) {
    const pg = await b.newPage(); await pg.setViewport({ width: 1440, height: 900 });
    await pg.goto(`${BASE}?mode=${mode}&t=${mode === 'day' ? '12:00' : '23:30'}#${route}`, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 700));
    const res = await pg.evaluate(LN => eval('(' + LN + ')')(), LINT);
    const seen = new Set(); const sp = res.spacing.filter(v => { const k = v.sel + v.msg; if (seen.has(k)) return false; seen.add(k); return true; });
    const rh = res.rhythm.filter(v => { const k = v.sel + v.msg; if (seen.has(k)) return false; seen.add(k); return true; });
    const c = sp.length + rh.length; tot += c;
    console.log(`${c ? 'FAIL' : 'ok  '} ${name} ${mode}  z>=0 elts=${res.n}  FREEHAND spacing=${sp.length} rhythm=${rh.length}  (raw naive: ${res.rawSpacing}+${res.rawRhythm})`);
    sp.slice(0, 8).forEach(v => console.log(`   SPACING ${v.sel}: ${v.msg}`));
    rh.slice(0, 8).forEach(v => console.log(`   RHYTHM  ${v.sel}: ${v.msg}`));
    await pg.close();
  }
}
console.log(`\n=== LINTER TOTAL FREEHAND z=0 violations: ${tot} (raw-naive flags = Carbon-internal/auto-centering/space-between/SVG, see counts) ===`);
await b.close();
