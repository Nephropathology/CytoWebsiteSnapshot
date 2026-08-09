import puppeteer from 'puppeteer';

/* Brief 10 verification: the fifteen-distances register must FOLLOW the selected
   panel; the wavelength toggle must switch the register column AND the header;
   the table must show the selected model's real rows. Values are cross-checked
   against realdata.js expectations printed here. */

const BASE = 'http://localhost:5174/';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
pg.on('pageerror', (e) => console.log('PAGEERROR', String(e.message).slice(0, 250)));

await pg.goto(BASE + '?mode=night#/panels', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1400));

async function state() {
  return pg.evaluate(() => {
    const cap = document.querySelector('.ddr-cap-name')?.textContent.trim();
    const vals = [...document.querySelectorAll('.ddr-val')].slice(0, 3).map((v) => v.textContent.trim());
    const firstRowCells = [...document.querySelectorAll('.irr-table tbody tr')][0]?.textContent.trim();
    const nRows = document.querySelectorAll('.irr-table tbody tr').length;
    const toggle = !!document.querySelector('.ddr-wave');
    const barColor = getComputedStyle(document.querySelector('.ddr')).getPropertyValue('--ddr-bar').trim();
    return { cap, vals, firstRowCells, nRows, toggle, barColor };
  });
}

async function pick(name) {
  await pg.evaluate((n) => {
    const btn = [...document.querySelectorAll('.jv-opt')].find((el) => el.querySelector('.jv-opt-name')?.textContent.trim() === n);
    if (btn) btn.click();
  }, name);
  await new Promise((r) => setTimeout(r, 800));
}

// 1. Duplex selected -> register must say Duplex (the exact filed defect)
await pick('Duplex');
console.log('Duplex/660:', JSON.stringify(await state()));
// expected first three 660 values: 54.98 49.45 42.18

// 2. wavelength toggle -> 850
await pg.evaluate(() => { [...document.querySelectorAll('.ddr-wave-btn')].find((b2) => b2.textContent === '850 nm')?.click(); });
await new Promise((r) => setTimeout(r, 500));
console.log('Duplex/850:', JSON.stringify(await state()));
// expected first three 850 values: 41.01 36.89 30.38

// 3. combined
await pg.evaluate(() => { [...document.querySelectorAll('.ddr-wave-btn')].find((b2) => b2.textContent === 'Combined')?.click(); });
await new Promise((r) => setTimeout(r, 500));
console.log('Duplex/mix:', JSON.stringify(await state()));
// expected: 48.97 45.35 41.33

// 4. Zero -> combined-only, NO toggle
await pick('Zero');
console.log('Zero:', JSON.stringify(await state()));
// expected: no toggle, cap says Zero, first vals 48.71 39.26 35.11

// 5. screenshot mid-register (Pentaplex, 660)
await pick('Pentaplex');
const shot = await pg.evaluate(() => {
  document.documentElement.style.scrollBehavior = 'auto';
  const el = [...document.querySelectorAll('.pmech')].find((s) => s.querySelector('.ddr'));
  if (!el) return false;
  const r = el.getBoundingClientRect();
  scrollTo(0, scrollY + r.top + (el.offsetHeight - innerHeight) * 0.75);
  return true;
});
await new Promise((r) => setTimeout(r, 900));
if (shot) await pg.screenshot({ path: '_shots/brief10-register-pentaplex.png' });

// 6. table screenshot
await pg.evaluate(() => { document.querySelector('.irr-table')?.scrollIntoView({ block: 'center' }); });
await new Promise((r) => setTimeout(r, 700));
await pg.screenshot({ path: '_shots/brief10-table.png' });

await b.close();
console.log('DONE');
