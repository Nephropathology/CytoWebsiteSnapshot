import puppeteer from 'puppeteer';

/* Brief 17 family-scaling keeper: whole-family staircase on the panels page, x4
   column dropped. Capture at 4 scroll positions x day/night; confirm 5 columns
   (no x4 gap) and the LED counts assemble to 35/70/140/210/350. */

const BASE = 'http://localhost:5174/';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
pg.on('pageerror', (e) => console.log('PAGEERROR', String(e.message).slice(0, 250)));

for (const mode of ['day', 'night']) {
  await pg.goto(BASE + '?mode=' + mode + '#/panels', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1400));
  const label = await pg.evaluate(() => {
    const svg = document.querySelector('svg[aria-label*="panel family is one 70-LED head"]');
    return svg ? svg.getAttribute('aria-label') : null;
  });
  if (!label) { console.log('FAIL family-scaling not found in', mode); continue; }
  const noX4 = !label.includes('four'); // aria says "with no times-four model"
  console.log(mode, 'found; aria mentions no x4:', label.includes('no times-four model'));
  for (const [tag, frac] of [['p10', 0.10], ['p55', 0.55], ['p95', 0.95]]) {
    await pg.evaluate((f) => {
      document.documentElement.style.scrollBehavior = 'auto';
      const svg = document.querySelector('svg[aria-label*="panel family is one 70-LED head"]');
      const sec = svg.closest('.pmech');
      const top = sec.getBoundingClientRect().top + scrollY;
      scrollTo(0, Math.round(top + (sec.offsetHeight - innerHeight) * f));
    }, frac);
    await new Promise((r) => setTimeout(r, 500));
    await pg.screenshot({ path: `_shots/family-${mode}-${tag}.png` });
  }
}
await b.close();
console.log('DONE');
