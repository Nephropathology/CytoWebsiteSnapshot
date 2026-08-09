import puppeteer from 'puppeteer';

/* Capture the live site as it stands now: the top of each main page + the new
   science hyperbolic piece, so the user can see the current state. */

const BASE = 'http://localhost:5174/';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
await pg.setRequestInterception(true);
pg.on('request', (r) => { if (r.url().includes('ipapi.co')) r.abort(); else r.continue(); });
pg.on('pageerror', (e) => console.log('PAGEERROR', String(e.message).slice(0, 200)));

const shots = [
  ['home-night', '?mode=night', '', 0],
  ['home-day', '?mode=day', '', 0],
  ['panels-day', '?mode=day', '#/panels', 0],
  ['glasses-night', '?mode=night', '#/glasses', 0],
  ['science-day', '?mode=day', '#/science', 0],
];

for (const [name, mode, hash, scroll] of shots) {
  await pg.goto(BASE + mode + hash, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1600));
  if (scroll) { await pg.evaluate((y) => scrollTo(0, y), scroll); await new Promise((r) => setTimeout(r, 500)); }
  await pg.screenshot({ path: `_shots/tour-${name}.png` });
  console.log('shot', name);
}
await b.close();
console.log('DONE');
