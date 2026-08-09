import puppeteer from 'puppeteer';

/* Brief 17 star-keeper integration: melanopsin-480 sweep on the glasses page.
   Captures the pinned mechanic at 4 scroll positions x day/night so I can SEE it,
   and checks the probe/meter actually move (signal peaks near 480, dead in IR). */

const BASE = 'http://localhost:5174/';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
pg.on('pageerror', (e) => console.log('PAGEERROR', String(e.message).slice(0, 250)));

for (const mode of ['day', 'night']) {
  await pg.goto(BASE + '?mode=' + mode + '#/glasses', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1400));
  const found = await pg.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    const secs = [...document.querySelectorAll('.pmech')];
    const el = secs.find((s) => s.querySelector('svg[aria-label*="probe sweeps"]'));
    return !!el;
  });
  if (!found) { console.log('FAIL mel480 not found in', mode); continue; }
  for (const [tag, frac] of [['p05', 0.05], ['p18', 0.18], ['p40', 0.40], ['p90', 0.90]]) {
    const s = await pg.evaluate((f) => {
      const secs = [...document.querySelectorAll('.pmech')];
      const el = secs.find((sec) => sec.querySelector('svg[aria-label*="probe sweeps"]'));
      const top = el.getBoundingClientRect().top + scrollY;
      scrollTo(0, Math.round(top + (el.offsetHeight - innerHeight) * f));
      return null;
    }, frac);
    await new Promise((r) => setTimeout(r, 500));
    const read = await pg.evaluate(() => {
      const svg = document.querySelector('svg[aria-label*="probe sweeps"]');
      return svg ? svg.getAttribute('aria-label').replace(/^.*Probe/, 'Probe') : 'gone';
    });
    console.log(mode, tag, read);
    await pg.screenshot({ path: `_shots/mel480-${mode}-${tag}.png` });
  }
}
await b.close();
console.log('DONE');
