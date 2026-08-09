import puppeteer from 'puppeteer';

/* Brief 17 dose-accumulate keeper (rebuilt with area x total-Joules). Capture at
   4 scroll positions x day/night; read the aria-label to confirm E x t x A math. */

const BASE = 'http://localhost:5174/';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
pg.on('pageerror', (e) => console.log('PAGEERROR', String(e.message).slice(0, 250)));

for (const mode of ['day', 'night']) {
  await pg.goto(BASE + '?mode=' + mode + '#/panels', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1400));
  const ok = await pg.evaluate(() => !!document.querySelector('svg[aria-label*="total of"]'));
  if (!ok) { console.log('FAIL dose fill not found in', mode); continue; }
  for (const [tag, frac] of [['p10', 0.10], ['p50', 0.50], ['p95', 0.95]]) {
    await pg.evaluate((f) => {
      document.documentElement.style.scrollBehavior = 'auto';
      const svg = document.querySelector('svg[aria-label*="total of"]');
      const sec = svg.closest('.pmech');
      const top = sec.getBoundingClientRect().top + scrollY;
      scrollTo(0, Math.round(top + (sec.offsetHeight - innerHeight) * f));
    }, frac);
    await new Promise((r) => setTimeout(r, 500));
    const read = await pg.evaluate(() => {
      const svg = document.querySelector('svg[aria-label*="total of"]');
      const big = [...svg.querySelectorAll('text')].map((t) => t.textContent);
      const label = svg.getAttribute('aria-label');
      return { label: label.replace(/^At a fixed.*?exposed area, /, ''), energyBig: big[big.findIndex((t) => t === 'TOTAL ENERGY DELIVERED') + 1] };
    });
    console.log(mode, tag, JSON.stringify(read));
    await pg.screenshot({ path: `_shots/dose-${mode}-${tag}.png` });
  }
}
await b.close();
console.log('DONE');
