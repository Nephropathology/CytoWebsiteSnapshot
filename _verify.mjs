import puppeteer from 'puppeteer';
import { mkdirSync, writeFileSync } from 'fs';
mkdirSync('cytoled-site/_shots', { recursive: true });
const BASE = 'http://localhost:8123/cytoled-site/dist/index.html';
const b = await puppeteer.launch({ headless: 'new', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
let PASS = 0, FAIL = 0; const R = [];
const ok = (n, c, x) => { (c ? PASS++ : FAIL++); console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? '  ' + x : '')); R.push({ n, pass: !!c, x }); };
const CONTRAST = `function(){function lum(rgb){var m=(rgb||'').match(/[\\d.]+/g);if(!m)return null;var c=m.slice(0,3).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);});return .2126*c[0]+.7152*c[1]+.0722*c[2];}function bg(el){while(el){var b=getComputedStyle(el).backgroundColor;var m=(b||'').match(/[\\d.]+/g);if(m&&(m.length<4||+m[3]>0))return b;el=el.parentElement;}return 'rgb(255,255,255)';}return {ratio:function(el){var f=lum(getComputedStyle(el).color),g=lum(bg(el));if(f==null||g==null)return null;var L=Math.max(f,g)+.05,S=Math.min(f,g)+.05;return +(L/S).toFixed(2);},fs:function(el){return parseFloat(getComputedStyle(el).fontSize);}};}`;
async function np(vp) { const pg = await b.newPage(); pg._e = []; pg._f = []; pg.on('pageerror', e => pg._e.push(String(e.message).slice(0, 160))); pg.on('requestfailed', r => { const u = r.url(); if (!/fonts\.g|gstatic|cdn\.shopify/.test(u)) pg._f.push(u.split('/').pop()); }); await pg.setViewport(vp); return pg; }
async function click(pg, sel) { return pg.evaluate(async (sel) => { const t = document.querySelector(sel); if (!t) return { f: 0 }; document.documentElement.style.scrollBehavior = 'auto'; t.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 140)); const r = t.getBoundingClientRect(); const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { f: 1, hit: !!el && (t === el || t.contains(el) || el.contains(t)) }; }, sel); }
async function shoot(pg, name, full) { await pg.evaluate(async () => { document.documentElement.style.scrollBehavior = 'auto'; const H = document.documentElement.scrollHeight, vh = innerHeight; for (let y = 0; y <= H; y += Math.round(vh * 0.5)) { scrollTo(0, y); await new Promise(r => setTimeout(r, 70)); } scrollTo(0, 0); await new Promise(r => setTimeout(r, 250)); }); await pg.screenshot({ path: 'cytoled-site/_shots/' + name + '.png', fullPage: !!full }); }

/* mount + site-wide theme */
{ const pg = await np({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await pg.goto(BASE, { waitUntil: 'networkidle2' }); await pg.evaluate(() => localStorage.clear());
  await pg.goto(BASE + '?t=23:30', { waitUntil: 'networkidle2' }); await new Promise(r => setTimeout(r, 1400));
  ok('A1 React+Carbon mounts (cds theme class)', await pg.evaluate(() => !!document.querySelector('.cds--g100, .cds--white') && document.querySelector('#root').children.length > 0));
  ok('A1 no JS errors', pg._e.length === 0, pg._e.join(' | '));
  ok('A6 night at 23:30 (.cds--g100)', await pg.evaluate(() => !!document.querySelector('.cds--g100')));
  ok('A6 circadian slider in header', await pg.evaluate(() => !!document.querySelector('.circ-ctl .cds--slider')));
  ok('A3/B2 nav dots are 3 links', await pg.evaluate(() => document.querySelectorAll('a.navdot').length) === 3);
  let c = await click(pg, '.actions button'); ok('A3/B4 CTA clickable', c.hit);
  c = await click(pg, 'a.navdot'); ok('A3/B2 nav dot clickable', c.hit);
  // override holds + propagates
  await pg.evaluate(() => localStorage.setItem('cyto-override-min', '720'));
  await pg.goto(BASE + '?t=23:30', { waitUntil: 'networkidle2' }); await new Promise(r => setTimeout(r, 1100));
  ok('B3 override HOLDS day at night (.cds--white)', await pg.evaluate(() => !!document.querySelector('.cds--white')));
  await pg.evaluate(() => { location.hash = '#/panels'; }); await new Promise(r => setTimeout(r, 900));
  ok('A6 day propagates to PANELS', await pg.evaluate(() => !!document.querySelector('.cds--white')));
  ok('A6 slider on PANELS', await pg.evaluate(() => !!document.querySelector('.circ-ctl .cds--slider')));
  await pg.evaluate(() => { location.hash = '#/glasses'; }); await new Promise(r => setTimeout(r, 900));
  ok('A6 day propagates to GLASSES', await pg.evaluate(() => !!document.querySelector('.cds--white')));
  ok('A6 slider on GLASSES', await pg.evaluate(() => !!document.querySelector('.circ-ctl .cds--slider')));
  await pg.evaluate(() => localStorage.clear()); await pg.close(); }

/* contrast + bg + buttons + screenshots (home) */
{ const pg = await np({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await pg.goto(BASE + '?mode=night', { waitUntil: 'networkidle2' }); await new Promise(r => setTimeout(r, 1300));
  const c = await pg.evaluate((CS) => { const H = eval('(' + CS + ')')(); const pk = s => { const e = document.querySelector(s); return e ? { r: H.ratio(e), fs: H.fs(e) } : null; };
    return { h1: pk('h1'), body: pk('.lead'), nd: pk('.navdot span'), btn: (() => { const e = document.querySelector('.cds--btn--primary'); if (!e) return null; const m = (getComputedStyle(e).backgroundColor || '').match(/[\d.]+/g); return m ? (m.length < 4 || +m[3] > 0) : false; })(), skyImg: !!(getComputedStyle(document.querySelector('.sky')).backgroundImage || '').match(/url\(/) }; }, CONTRAST);
  ok('A9 night heading contrast >=4.5', c.h1 && c.h1.r >= 4.5, 'r=' + (c.h1 && c.h1.r));
  ok('A9 night body contrast >=4.5', c.body && c.body.r >= 4.5, 'r=' + (c.body && c.body.r));
  ok('A9 body text >=16px', c.body && c.body.fs >= 16, 'fs=' + (c.body && c.body.fs));
  ok('B2 nav-dot label contrast >=4.5', c.nd && c.nd.r >= 4.5, 'r=' + (c.nd && c.nd.r));
  ok('B4 buttons FILLED', c.btn === true);
  ok('B5 background not a photo (gradient sky, no url)', c.skyImg === false);
  await shoot(pg, 'home_night', true);
  await pg.goto(BASE + '?mode=day', { waitUntil: 'networkidle2' }); await new Promise(r => setTimeout(r, 1200));
  const cd = await pg.evaluate((CS) => { const H = eval('(' + CS + ')')(); const pk = s => { const e = document.querySelector(s); return e ? H.ratio(e) : null; }; return { h1: pk('h1'), body: pk('.lead'), nd: pk('.navdot span') }; }, CONTRAST);
  ok('A9 day heading contrast >=4.5', cd.h1 >= 4.5, 'r=' + cd.h1);
  ok('A9 day body contrast >=4.5', cd.body >= 4.5, 'r=' + cd.body);
  ok('A9 day nav-dot contrast >=4.5', cd.nd >= 4.5, 'r=' + cd.nd);
  await shoot(pg, 'home_day', true);
  ok('B6/A7 chart opaque tile (no bleed)', await pg.evaluate(() => { const e = document.querySelector('.chart'); const m = (getComputedStyle(e).backgroundColor || '').match(/[\d.]+/g); return m ? (m.length < 4 || +m[3] > 0) : true; }));
  ok('B6 melanopsin chart drawn', await pg.evaluate(() => !!document.querySelector('.chart svg path')));
  ok('B7 reviews masonry (cols>=2)', await pg.evaluate(() => parseInt(getComputedStyle(document.querySelector('.reviews')).columnCount) >= 2));
  ok('A11 no em dashes (home)', await pg.evaluate(() => (document.body.innerText.match(/—/g) || []).length) === 0);
  await pg.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 }); await pg.goto(BASE + '?mode=day', { waitUntil: 'networkidle2' }); await new Promise(r => setTimeout(r, 1000));
  ok('mobile no horizontal overflow', await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) <= 2);
  await shoot(pg, 'home_mobile', true); await pg.close(); }

/* panels */
{ const pg = await np({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await pg.goto(BASE + '?mode=day#/panels', { waitUntil: 'networkidle2' }); await new Promise(r => setTimeout(r, 1300));
  ok('C1 real product photo (Pre.jpg)', await pg.evaluate(() => /Pre\.jpg/.test(document.querySelector('.media img')?.src || '')));
  ok('C1 multiple images per device (gallery>=2)', await pg.evaluate(() => document.querySelectorAll('.gallery button').length >= 2));
  ok('C2 tab labels readable (contrast>=4.5)', await pg.evaluate((CS) => { const H = eval('(' + CS + ')')(); const e = document.querySelector('.cds--content-switcher button'); return e ? H.ratio(e) >= 4.5 : false; }, CONTRAST));
  const sweep = await pg.evaluate(async () => { const out = {}; for (const id of ['zero', 'one', 'one-plus', 'duplex', 'triplex', 'pentaplex']) { [...document.querySelectorAll('.cds--content-switcher button')].find(b => b.textContent.trim().toLowerCase().replace(' ', '-') === id || b.textContent.trim() === ({ zero: 'Zero', one: 'One', 'one-plus': 'One Plus', duplex: 'Duplex', triplex: 'Triplex', pentaplex: 'Pentaplex' }[id])).click(); await new Promise(r => setTimeout(r, 120)); const t = document.body.innerText; out[id] = { photo: /Pre\.jpg/.test(document.querySelector('.media img').src), timer: /Timer included/.test(t), dimmer: /Dimmer 100/.test(t), neg: /no dimmer|—/i.test(document.querySelector('.feat-row').textContent) }; } return out; }, CONTRAST);
  const exp = { zero: { t: 0, d: 0 }, one: { t: 1, d: 0 }, 'one-plus': { t: 1, d: 1 }, duplex: { t: 1, d: 0 }, triplex: { t: 1, d: 0 }, pentaplex: { t: 1, d: 0 } };
  let mtx = true, ph = true, neg = false; for (const id in exp) { if (!sweep[id].photo) ph = false; if ((sweep[id].timer ? 1 : 0) !== exp[id].t || (sweep[id].dimmer ? 1 : 0) !== exp[id].d) mtx = false; if (sweep[id].neg) neg = true; }
  ok('C1 real photo for every model', ph);
  ok('C4 controls matrix correct (timer/dimmer)', mtx, JSON.stringify(sweep));
  ok('C4 no negative no-dimmer lines', !neg);
  ok('C5 no false "only One Plus measured / reference" claim', await pg.evaluate(() => !/only.*one plus.*measured/i.test(document.body.innerText) && !/one plus reference/i.test(document.body.innerText)));
  ok('C6 irradiance chart present', await pg.evaluate(() => !!document.querySelector('.chart svg path')));
  ok('no research-band text on chart', await pg.evaluate(() => !/research band/i.test(document.querySelector('.chart').textContent)));
  ok('A11 no em dashes (panels)', await pg.evaluate(() => (document.body.innerText.match(/—/g) || []).length) === 0);
  await shoot(pg, 'panels_day', true); await pg.close(); }

/* glasses */
{ const pg = await np({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await pg.goto(BASE + '?mode=night#/glasses', { waitUntil: 'networkidle2' }); await new Promise(r => setTimeout(r, 1300));
  ok('D1 real glasses product photo', await pg.evaluate(() => /Glasses1|jpg|png/.test(document.querySelector('.media img')?.src || '')));
  ok('D1 uniform square thumbnails (no slivers)', await pg.evaluate(() => { const bs = [...document.querySelectorAll('.gallery button')]; return bs.length > 0 && bs.every(x => { const r = x.getBoundingClientRect(); return r.height > 40 && r.width / Math.max(1, r.height) < 1.6; }); }));
  ok('D3 transmission chart (single real curve)', await pg.evaluate(() => document.querySelectorAll('#trans .chart svg path[stroke]').length >= 1 && !/competitor/i.test(document.querySelector('#trans').textContent)));
  ok('D4 scroll cutoff demo present', await pg.evaluate(() => !!document.querySelector('.specblock') && !!document.querySelector('.melc path')));
  ok('D5 7 reviews masonry', await pg.evaluate(() => document.querySelectorAll('.review').length === 7 && parseInt(getComputedStyle(document.querySelector('.reviews')).columnCount) >= 2));
  ok('D6 footer disclaimer present, no scattered taglines', await pg.evaluate(() => /not sunglasses/i.test(document.querySelector('.footer').textContent) && !/Measured, not marketed/i.test(document.querySelector('.footer').textContent)));
  ok('A11 no em dashes (glasses)', await pg.evaluate(() => (document.body.innerText.match(/—/g) || []).length) === 0);
  await shoot(pg, 'glasses_night', true);
  await pg.goto(BASE + '?mode=day#/glasses', { waitUntil: 'networkidle2' }); await new Promise(r => setTimeout(r, 1100)); await shoot(pg, 'glasses_day', true); await pg.close(); }

await b.close();
writeFileSync('cytoled-site/_shots/_verify.json', JSON.stringify(R, null, 1));
console.log('\n==== ' + PASS + ' PASS / ' + FAIL + ' FAIL ====');
