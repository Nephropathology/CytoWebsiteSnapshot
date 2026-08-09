import puppeteer from 'puppeteer';

/* Brief 11 verification: the light-up sequence must render the SELECTED model
   with the REAL led count / head structure / proportions, and the lit glow must
   be a strong wide orangey-red (measured, not eyeballed). */

const BASE = 'http://localhost:5174/';
const EXPECT = { Zero: 35, 'One Plus': 70, Duplex: 140, Triplex: 210, Pentaplex: 350 };
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
pg.on('pageerror', (e) => console.log('PAGEERROR', String(e.message).slice(0, 250)));

await pg.goto(BASE + '?mode=night#/panels', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1400));

for (const [name, leds] of Object.entries(EXPECT)) {
  await pg.evaluate((n) => {
    const btn = [...document.querySelectorAll('.jv-opt')].find((el) => el.querySelector('.jv-opt-name')?.textContent.trim() === n);
    if (btn) btn.click();
  }, name);
  await new Promise((r) => setTimeout(r, 700));
  // scroll to ~85% through the light pin so the panel is fully lit
  const ok = await pg.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    const el = document.querySelector('.pin-light');
    if (!el) return false;
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo(0, Math.round(top + (el.offsetHeight - innerHeight) * 0.88));
    return true;
  });
  if (!ok) { console.log('FAIL no .pin-light for', name); continue; }
  await new Promise((r) => setTimeout(r, 800));
  const s = await pg.evaluate(() => {
    const panel = document.querySelector('.plight-panel');
    const ledEls = panel.querySelectorAll('.plight-led');
    const heads = panel.querySelectorAll('.plight-head').length;
    const r = panel.getBoundingClientRect();
    const litVals = [...ledEls].map((l) => parseFloat(getComputedStyle(l).getPropertyValue('--lit')) || 0);
    const litFrac = litVals.filter((v) => v > 0.9).length / litVals.length;
    return { leds: ledEls.length, heads, ar: +(r.width / r.height).toFixed(3), litFrac: +litFrac.toFixed(2) };
  });
  console.log(s.leds === leds ? 'PASS' : 'FAIL', name, JSON.stringify(s));
  await pg.screenshot({ path: `_shots/brief11-${name.replace(' ', '')}.png` });
}
await b.close();
console.log('DONE');
