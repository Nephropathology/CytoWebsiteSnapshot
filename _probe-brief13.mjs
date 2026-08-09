import puppeteer from 'puppeteer';

/* Brief 13 verification: (1) transmission graphs sit 3-up and far smaller;
   (2) content width scales at 4K (measure .wrap width at 1440 vs 2560);
   (3) the once-flat glasses sections now carry ambient washes (computed
   ::before backgrounds are non-empty). */

const BASE = 'http://localhost:5174/';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage();
pg.on('pageerror', (e) => console.log('PAGEERROR', String(e.message).slice(0, 250)));

for (const [w, h] of [[1440, 900], [2560, 1440]]) {
  await pg.setViewport({ width: w, height: h });
  await pg.goto(BASE + '?mode=night#/glasses', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1400));
  const s = await pg.evaluate(() => {
    const wrap = document.querySelector('.section .wrap');
    const panels = [...document.querySelectorAll('.otg-panel')].map((p) => Math.round(p.getBoundingClientRect().width));
    const perRow = new Set(panels).size <= 1 ? (() => {
      const tops = [...document.querySelectorAll('.otg-panel')].map((p) => Math.round(p.getBoundingClientRect().top));
      return tops.filter((t) => t === tops[0]).length;
    })() : 1;
    const washes = ['.bg-rings', '.bg-soft', '.pin-shutter .pin-stage'].map((sel) => {
      const el = document.querySelector(sel);
      if (!el) return [sel, 'MISSING'];
      const bgc = getComputedStyle(el, '::before').backgroundImage;
      return [sel, bgc && bgc !== 'none' ? 'wash' : 'FLAT'];
    });
    return { wrapW: Math.round(wrap.getBoundingClientRect().width), panelW: panels[0], graphsPerRow: perRow, washes };
  });
  console.log(`${w}x${h}:`, JSON.stringify(s));
}

// day-mode graphs shot
await pg.setViewport({ width: 1440, height: 900 });
await pg.goto(BASE + '?mode=day#/glasses', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1200));
await pg.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelector('.otg')?.scrollIntoView({ block: 'center' }); });
await new Promise((r) => setTimeout(r, 700));
await pg.screenshot({ path: '_shots/brief13-graphs-day.png' });
await b.close();
console.log('DONE');
