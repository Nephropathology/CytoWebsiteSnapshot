import puppeteer from 'puppeteer';

const BASE = 'http://localhost:5174/';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
await pg.setRequestInterception(true);
pg.on('request', (r) => { if (r.url().includes('ipapi.co')) r.abort(); else r.continue(); });
pg.on('pageerror', (e) => console.log('PAGEERROR', String(e.message).slice(0, 200)));

for (const mode of ['night', 'day']) {
  await pg.goto(BASE + '?mode=' + mode, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1600));
  const found = await pg.evaluate(() => !!document.querySelector('div[role="img"][aria-label*="solar eclipse as the CytoLED handoff"]'));
  if (!found) { console.log('FAIL eclipse not found in', mode); continue; }
  for (const [tag, frac] of [['p10', 0.10], ['p50', 0.50], ['p68', 0.68], ['p95', 0.95]]) {
    await pg.evaluate((f) => {
      document.documentElement.style.scrollBehavior = 'auto';
      const el = document.querySelector('div[role="img"][aria-label*="solar eclipse as the CytoLED handoff"]').closest('.pmech');
      const top = el.getBoundingClientRect().top + scrollY;
      scrollTo(0, Math.round(top + (el.offsetHeight - innerHeight) * f));
    }, frac);
    await new Promise((r) => setTimeout(r, 600));
    await pg.screenshot({ path: `_shots/eclipse-${mode}-${tag}.png` });
  }
  console.log(mode, 'shot');
}
await b.close();
console.log('DONE');
