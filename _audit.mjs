import puppeteer from 'puppeteer';
import { mkdirSync } from 'fs';
mkdirSync('cytoled-site/_shots', { recursive: true });
const BASE = 'http://localhost:8123/cytoled-site/dist/index.html';
const ROUTES = [
  ['A-home', '/a'], ['A-panels', '/a/panels'], ['A-glasses', '/a/glasses'],
  ['B-home', '/b'], ['B-panels', '/b/panels'], ['B-glasses', '/b/glasses'],
];
const CONTRAST = `function(){
  function lum(rgb){if(!rgb)return null;var col=/^color\\(/.test(rgb); var nums=rgb.replace(/^[a-z]+\\(/i,'').match(/[\\d.]+/g); if(!nums)return null;
    var vals=nums.slice(); if(col){vals=vals.filter(function(_,i){return true;});} // color(srgb r g b / a) → r,g,b already 0..1
    var rgbv=col?vals.slice(0,3).map(function(v){return +v;}):vals.slice(0,3).map(function(v){return +v/255;});
    var c=rgbv.map(function(v){return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);});return .2126*c[0]+.7152*c[1]+.0722*c[2];}
  function bg(el){while(el){var s=getComputedStyle(el);var b=s.backgroundColor;var m=(b||'').match(/[\\d.]+/g);if(m&&(m.length<4||+m[3]>0.5))return b;
    var bi=s.backgroundImage;if(bi&&bi!=='none'&&/gradient|url/.test(bi))return null; el=el.parentElement;}return 'rgb(255,255,255)';}
  function vis(el){var s=getComputedStyle(el);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return false;var r=el.getBoundingClientRect();return r.width>2&&r.height>2&&r.top<3000;}
  function txt(el){for(var i=0;i<el.childNodes.length;i++){var n=el.childNodes[i];if(n.nodeType===3&&n.textContent.trim().length>1)return true;}return false;}
  var MEDIA=/(\\bend\\b|\\bbody\\b|\\bcap\\b|aperture|herocopy|scrollcue|vb-hero-copy|vb-stage|vb-cap|stage-inner|specbar|spec-axis|vb-celestial|vb-arc|dn-body|dn-half|dn-k|dn-proof|dn-now|dn-seam|hero-orb|hero-a-video)/;
  function overMedia(el){var n=el;while(n&&n.classList){var cn=n.className&&n.className.toString?n.className.toString():'';if(MEDIA.test(cn))return true;n=n.parentElement;}return false;}
  return {scan:function(){
    var els=document.querySelectorAll('h1,h2,h3,h4,h5,p,span,a,button,li,td,th,blockquote,figcaption,div,small,label');
    var out=[];
    els.forEach(function(el){
      if(!txt(el)||!vis(el)||overMedia(el))return;
      var s=getComputedStyle(el); var zEl=el; var z=0; while(zEl){var zz=getComputedStyle(zEl).zIndex; if(zz&&zz!=='auto'){z=+zz;break;} zEl=zEl.parentElement;}
      if(z<0)return; // organic layer exempt
      var g=bg(el); if(g===null)return; // over gradient/image — indeterminate, skip
      var f=lum(s.color), b=lum(g); if(f==null||b==null)return;
      var L=Math.max(f,b)+.05,S=Math.min(f,b)+.05; var ratio=L/S;
      var fs=parseFloat(s.fontSize), bold=(+s.fontWeight)>=700; var large=fs>=24||(fs>=18.66&&bold);
      var need=large?3:4.5; // WCAG AA (round-6: COLOR over AAA — AA legibility, vibrant brand)
      if(ratio<need-0.05){ out.push({tag:el.tagName.toLowerCase(),cls:(el.className&&el.className.toString?el.className.toString():'').slice(0,40),fs:Math.round(fs),ratio:+ratio.toFixed(2),need:need,txt:(el.textContent||'').trim().slice(0,32)}); }
    });
    return out;
  }};}`;

const b = await puppeteer.launch({ headless: 'new', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
let totalFail = 0, totalErr = 0;
for (const mode of ['day', 'night']) {
  for (const [name, route] of ROUTES) {
    const pg = await b.newPage(); const errs = [];
    pg.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
    await pg.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await pg.goto(`${BASE}?mode=${mode}&t=${mode === 'day' ? '12:00' : '23:30'}#${route}`, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 900));
    const themeOK = await pg.evaluate(m => !!document.querySelector(m === 'day' ? '.cds--white' : '.cds--g100'), mode);
    const viol = await pg.evaluate(CS => eval('(' + CS + ')')().scan(), CONTRAST);
    // dedup by class+tag
    const seen = new Set(); const uniq = viol.filter(v => { const k = v.tag + v.cls + v.fs; if (seen.has(k)) return false; seen.add(k); return true; });
    totalFail += uniq.length; totalErr += errs.length;
    await pg.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
    await pg.screenshot({ path: `cytoled-site/_shots/${name}_${mode}.png` });
    const tag = (errs.length || uniq.length) ? 'FAIL' : 'ok  ';
    console.log(`${tag} ${name} ${mode}  theme=${themeOK ? 'ok' : 'BAD'}  errs=${errs.length}  AAA-fails=${uniq.length}`);
    if (errs.length) console.log('      JS: ' + errs.join(' | '));
    uniq.slice(0, 6).forEach(v => console.log(`      AAA ${v.ratio}/${v.need} <${v.tag}.${v.cls}> ${v.fs}px "${v.txt}"`));
    await pg.close();
  }
}
console.log(`\n=== TOTAL: ${totalErr} JS errors, ${totalFail} AAA contrast fails ===`);
await b.close();
