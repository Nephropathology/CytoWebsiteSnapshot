import puppeteer from 'puppeteer';
const OUT = 'C:/Users/mclgm/AppData/Local/Temp/claude/C--Users-mclgm-Documents-WebsiteForSnapshotHost/c74c97d3-fa80-4d8c-a4a7-423948f64f83/scratchpad/';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage();

/* 1) mobile panels: fold calibration + thumbs */
await pg.setViewport({ width: 390, height: 844 });
await pg.goto('http://127.0.0.1:8250/?mode=day#/panels', { waitUntil: 'load', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2600));
const fold = await pg.evaluate(() => {
  const thumbs = document.querySelector('.jv-buy-thumbs');
  const models = document.querySelector('.jv-models') || [...document.querySelectorAll('[role="group"], .jv-buy > div')].find((g) => g.textContent.includes('Pentaplex'));
  const best = [...document.querySelectorAll('p, div')].find((p) => p.className && String(p.className).includes('jv-best')) || [...document.querySelectorAll('*')].find((e) => e.childNodes.length && e.textContent.startsWith('BEST FOR'));
  const mb = models ? models.getBoundingClientRect().bottom : null;
  return { thumbsVisible: thumbs ? getComputedStyle(thumbs).display : 'missing', modelsBottom: mb ? Math.round(mb) : null, bestTop: best ? Math.round(best.getBoundingClientRect().top) : null, vh: innerHeight };
});
console.log('mobile fold:', JSON.stringify(fold));
await pg.screenshot({ path: OUT + 'r2-mob-panels.png' });

/* 2) home read-cards: peat upright */
await pg.setViewport({ width: 1440, height: 900 });
await pg.goto('http://127.0.0.1:8250/?mode=day#/', { waitUntil: 'load', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2600));
await pg.evaluate(async () => { for (let pass = 0; pass < 3; pass++) { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r2) => setTimeout(r2, 40)); } } });
await pg.evaluate(() => { const el = [...document.querySelectorAll('h2')].find((h) => h.textContent.includes('research behind it')); if (el) el.scrollIntoView({ block: 'start' }); });
await new Promise((r) => setTimeout(r, 1000));
await pg.screenshot({ path: OUT + 'r2-peat.png' });

/* 3) glasses OTG three-across */
await pg.goto('http://127.0.0.1:8250/?mode=day#/glasses', { waitUntil: 'load', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2600));
await pg.evaluate(async () => { for (let pass = 0; pass < 2; pass++) { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r2) => setTimeout(r2, 40)); } } });
await pg.evaluate(() => { const el = document.querySelector('.otg'); if (el) el.scrollIntoView({ block: 'center' }); });
await new Promise((r) => setTimeout(r, 900));
const otg = await pg.evaluate(() => ({ cols: getComputedStyle(document.querySelector('.otg')).gridTemplateColumns }));
console.log('glasses otg cols:', otg.cols);
await pg.screenshot({ path: OUT + 'r2-glasses-otg.png' });

/* 4) Now button night: drive the slider with the native setter so React sees it */
await pg.goto('http://127.0.0.1:8250/?mode=night#/', { waitUntil: 'load', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2200));
const now = await pg.evaluate(() => {
  const s = document.querySelector('.dnc-range');
  if (!s) return 'no slider';
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(s, 620);
  s.dispatchEvent(new Event('input', { bubbles: true }));
  return new Promise((res) => setTimeout(() => {
    const n = document.querySelector('.dnc-now');
    if (!n) return res('still no .dnc-now');
    const cs = getComputedStyle(n);
    res({ color: cs.color, theme: document.documentElement.getAttribute('data-carbon-theme') });
  }, 700));
});
console.log('now (night):', JSON.stringify(now));
await pg.screenshot({ path: OUT + 'r2-now.png', clip: { x: 980, y: 0, width: 460, height: 60 } });
await b.close();
console.log('done');
