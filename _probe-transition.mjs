import puppeteer from 'puppeteer';

/* Brief 16 toggle transitions (rotating tessellate-in / concentric-rings). Toggle
   several times, capture each play mid-flight, confirm the renderer rotates and
   the overlay cleans up at rest; verify reduced-motion skips it. */

const BASE = 'http://localhost:5174/';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
await pg.setRequestInterception(true);
pg.on('request', (r) => { if (r.url().includes('ipapi.co')) r.abort(); else r.continue(); });
pg.on('pageerror', (e) => console.log('PAGEERROR', String(e.message).slice(0, 250)));

await pg.goto(BASE, { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1200));

const clickSeg = (name) => pg.evaluate((n) => { [...document.querySelectorAll('.dnc-seg')].find((x) => x.textContent.includes(n))?.click(); }, name);
const overlayInfo = () => pg.evaluate(() => {
  const ov = [...document.querySelectorAll('div[aria-hidden="true"]')].find((d) => d.style.zIndex === '9000');
  if (!ov) return { overlay: false };
  return { overlay: true, which: ov.getAttribute('data-transition'), opacity: getComputedStyle(ov).opacity };
});

await clickSeg('Day');
await new Promise((r) => setTimeout(r, 900));

// 4 toggles, expect renderer to rotate tessellate, rings, tessellate, rings...
for (let toggle = 0; toggle < 4; toggle += 1) {
  await clickSeg(toggle % 2 === 0 ? 'Night' : 'Day');
  let peak = null;
  for (let i = 0; i < 6; i += 1) {
    const info = await overlayInfo();
    if (info.overlay && (!peak || +info.opacity > +peak.opacity)) peak = info;
    if (info.overlay && +info.opacity > 0.5) await pg.screenshot({ path: `_shots/rot-toggle${toggle}-${info.which}.png` });
  }
  console.log('toggle', toggle, 'renderer:', peak ? peak.which : 'NONE', 'peakOpacity:', peak ? peak.opacity : '-');
  await new Promise((r) => setTimeout(r, 700));
}

const rest = await overlayInfo();
console.log('AT REST overlay present:', rest.overlay, '(should be false)');

// reduced motion
const pg2 = await b.newPage();
await pg2.setViewport({ width: 1440, height: 900 });
await pg2.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await pg2.setRequestInterception(true);
pg2.on('request', (r) => { if (r.url().includes('ipapi.co')) r.abort(); else r.continue(); });
await pg2.goto(BASE, { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1000));
await pg2.evaluate(() => { [...document.querySelectorAll('.dnc-seg')].find((x) => x.textContent.includes('Day'))?.click(); });
await new Promise((r) => setTimeout(r, 600));
await pg2.evaluate(() => { [...document.querySelectorAll('.dnc-seg')].find((x) => x.textContent.includes('Night'))?.click(); });
let saw = false;
for (let i = 0; i < 6; i += 1) saw = saw || await pg2.evaluate(() => [...document.querySelectorAll('div[aria-hidden="true"]')].some((d) => d.style.zIndex === '9000'));
console.log('REDUCED-MOTION overlay appeared:', saw, '(should be false)');

await b.close();
console.log('DONE');
