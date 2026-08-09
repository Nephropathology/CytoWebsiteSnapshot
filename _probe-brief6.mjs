import puppeteer from 'puppeteer';

/* Brief 6 verification: scroll through the "A day on the dial" pin in NIGHT mode,
   capture each of the 4 phases, and sample the ambient tone actually painted so
   the "brown morning" check is a measured number, not an eyeball call. */

const BASE = 'http://localhost:5174/';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
pg.on('pageerror', (e) => console.log('PAGEERROR', String(e.message).slice(0, 200)));

for (const mode of ['night', 'day']) {
  await pg.goto(BASE + '?mode=' + mode, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));
  const pin = await pg.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    const el = document.querySelector('.pin-daytl');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { top: r.top + scrollY, h: el.offsetHeight, vh: innerHeight };
  });
  if (!pin) { console.log('FAIL .pin-daytl not found in', mode); continue; }
  const span = pin.h - pin.vh;
  for (let phase = 0; phase < 4; phase++) {
    const p = (phase + 0.5) / 4; // centre of each quarter slice
    await pg.evaluate((y) => scrollTo(0, y), Math.round(pin.top + p * span));
    await new Promise((r) => setTimeout(r, 900)); // let the 600ms tone transition settle
    const s = await pg.evaluate(() => {
      const pdd = document.querySelector('.pdd');
      const cs = getComputedStyle(pdd, '::before');
      const tone = getComputedStyle(pdd).getPropertyValue('--pdd-tone').trim();
      return { phase: pdd.dataset.phase, tone, blend: cs.mixBlendMode, bg: cs.background.slice(0, 140) };
    });
    console.log(mode, 'phase', phase, JSON.stringify(s));
    await pg.screenshot({ path: `_shots/brief6-${mode}-p${phase}.png` });
  }
}
await b.close();
console.log('DONE');
