import puppeteer from 'puppeteer';

/* Brief 7 verification: review quotes must render real curly quotes (no mojibake),
   site-wide. Checks the rendered ::before/::after of review cards + scans body text
   and pseudo-content for the mojibake markers on home, panels, glasses, science. */

const BASE = 'http://localhost:5174/';
const ROUTES = [['home', ''], ['panels', '#/panels'], ['glasses', '#/glasses'], ['science', '#/science']];
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
let fail = 0;

for (const [name, hash] of ROUTES) {
  await pg.goto(BASE + '?mode=night' + hash, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1200));
  const res = await pg.evaluate(() => {
    const bad = /â|Â|||||�/;
    const bodyBad = (document.body.innerText.match(bad) || [])[0] || null;
    let pseudoOpen = null, pseudoClose = null, pseudoBad = null;
    const rv = document.querySelector('.rv-quote');
    if (rv) {
      pseudoOpen = getComputedStyle(rv, '::before').content;
      pseudoClose = getComputedStyle(rv, '::after').content;
    }
    for (const el of document.querySelectorAll('*')) {
      for (const ps of ['::before', '::after']) {
        const c = getComputedStyle(el, ps).content;
        if (c && c !== 'none' && bad.test(c)) { pseudoBad = el.className + ps + '=' + c; break; }
      }
      if (pseudoBad) break;
    }
    return { bodyBad, pseudoOpen, pseudoClose, pseudoBad, reviews: document.querySelectorAll('.rv-card').length };
  });
  const ok = !res.bodyBad && !res.pseudoBad;
  if (!ok) fail++;
  console.log((ok ? 'PASS' : 'FAIL'), name, JSON.stringify(res));
}

/* Tracy Williamson column-gap check: measure vertical whitespace under her card */
await pg.goto(BASE + '?mode=night', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1200));
const gap = await pg.evaluate(() => {
  document.documentElement.style.scrollBehavior = 'auto';
  const wall = document.querySelector('.rv-wall');
  if (!wall) return { found: false };
  wall.scrollIntoView({ block: 'center' });
  const cards = [...wall.querySelectorAll('.rv-card')];
  const wr = wall.getBoundingClientRect();
  // bottom-most card edge per column band
  const cols = {};
  for (const c of cards) {
    const r = c.getBoundingClientRect();
    const k = Math.round(r.left / 50);
    cols[k] = Math.max(cols[k] || 0, r.bottom);
  }
  const slack = Object.values(cols).map((b2) => Math.round(wr.bottom - b2));
  return { found: true, cards: cards.length, colSlackPx: slack };
});
console.log('reviews column slack (px of empty space per column):', JSON.stringify(gap));
await pg.evaluate(() => { const w = document.querySelector('.rv-wall'); if (w) w.scrollIntoView({ block: 'center' }); });
await new Promise((r) => setTimeout(r, 600));
await pg.screenshot({ path: '_shots/brief7-reviews-night.png' });
await pg.goto(BASE + '?mode=day', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1200));
await pg.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; const w = document.querySelector('.rv-wall'); if (w) w.scrollIntoView({ block: 'center' }); });
await new Promise((r) => setTimeout(r, 600));
await pg.screenshot({ path: '_shots/brief7-reviews-day.png' });
await b.close();
console.log(fail === 0 ? 'ALL PASS' : fail + ' ROUTES FAILED');
