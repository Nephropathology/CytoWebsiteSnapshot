/* Closes the "not fully tested" items from the 2026-07-22 Codex audit:
   1. prefers-reduced-motion pass (Home/Panels/Glasses, 1536 + 390)
   2. background slider extremes (INT/SPD max, SCL 0.3) incl. M6 star lattice
   3. header time-slider full range sweep
   Native value setters + real events - the audit's browser bridge couldn't
   drive these custom inputs; puppeteer can. */
import puppeteer from 'puppeteer';

const BASE = 'http://127.0.0.1:8146/variant-a-text-2026-07-29/dist/index.html';
const results = [];
const ok = (name, pass, detail) => { results.push({ name, pass }); console.log((pass ? 'PASS' : 'FAIL') + '  ' + name + '  ' + detail); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ headless: 'new', args: ['--hide-scrollbars'] });
const page = await browser.newPage();
const cdp = await page.createCDPSession();
const setVp = (w, h) => cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 800 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));

/* ---- 1. reduced motion */
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
for (const [w, h, tag] of [[1536, 864, '1536'], [390, 844, '390']]) {
  await setVp(w, h);
  for (const route of ['#/', '#/panels', '#/glasses']) {
    errors.length = 0;
    await page.goto(BASE + route, { waitUntil: 'networkidle2' });
    await sleep(1200);
    const r = await page.evaluate(async () => {
      const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo(0, document.body.scrollHeight);
      await new Promise((res) => setTimeout(res, 900));
      const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
      const pins = document.querySelectorAll('.pmech').length;
      const staticPins = document.querySelectorAll('.pmech--static').length;
      return { rm, overflow, pins, staticPins };
    });
    ok(`RM ${route} @${tag}`, r.rm && !r.overflow && r.pins === r.staticPins && errors.length === 0,
      JSON.stringify({ ...r, errors: errors.slice(0, 2) }));
  }
}
await page.emulateMediaFeatures([]);

/* ---- 2. background slider extremes (INT max, SPD max, SCL 0.3) */
await setVp(1536, 864);
await page.goto(BASE + '#/', { waitUntil: 'networkidle2' });
await sleep(900);
const opened = await page.evaluate(() => {
  const btn = document.querySelector('.bglab-open');
  if (!btn) return false;
  btn.click();
  return true;
});
await sleep(500);
ok('variant panel opens', opened, '');

const setNative = (sel, v) => page.evaluate(({ sel: s, v: val }) => {
  const el = document.querySelector(s);
  if (!el) return null;
  const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, String(val));
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return el.value;
}, { sel, v });

const bgOptions = await page.evaluate(() => [...document.querySelector('select[aria-label="Background variant"]').options].map((o) => [o.value, o.textContent.trim()]));
const findOpt = (name) => (bgOptions.find(([, t]) => t.toLowerCase().includes(name.toLowerCase())) || [])[0];

for (const bgName of ['Star lattice', 'Slow sun']) {
  const val = findOpt(bgName);
  if (!val) { ok(`bg ${bgName} present`, false, JSON.stringify(bgOptions)); continue; }
  await setNative('select[aria-label="Background variant"]', val);
  await sleep(800);
  for (const [aria, v, tag] of [['Background intensity', 20, 'INT 20'], ['Background speed', 16, 'SPD 16'], ['Background scale', 0.05, 'SCL 0.05']]) {
    errors.length = 0;
    const got = await setNative(`input[aria-label="${aria}"]`, v);
    await sleep(1200);
    const r = await page.evaluate(async () => {
      const canvas = document.querySelector('canvas');
      const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
      /* frame-rate probe: rAF deltas over ~1s */
      const t0 = performance.now();
      let frames = 0;
      await new Promise((res) => {
        const tick = () => { frames += 1; (performance.now() - t0 < 1000) ? requestAnimationFrame(tick) : res(); };
        requestAnimationFrame(tick);
      });
      let painted = null;
      if (canvas) {
        try {
          const ctx = canvas.getContext('2d');
          const d = ctx ? ctx.getImageData(0, 0, Math.min(200, canvas.width), Math.min(200, canvas.height)).data : null;
          painted = d ? d.some((x, i) => i % 4 === 3 && x > 0) : 'no-2d-ctx';
        } catch { painted = 'unreadable'; }
      }
      return { canvas: !!canvas, painted, overflow, fps: frames };
    });
    ok(`BG ${bgName} ${tag}`, got !== null && r.canvas && !r.overflow && r.fps >= 20 && errors.length === 0,
      JSON.stringify({ set: got, ...r, errors: errors.slice(0, 2) }));
  }
  /* reset sliders to sane values before next bg */
  await setNative('input[aria-label="Background intensity"]', 1);
  await setNative('input[aria-label="Background speed"]', 1);
  await setNative('input[aria-label="Background scale"]', 1);
  await sleep(400);
}
/* restore default bg */
const s1 = findOpt('Slow sun');
if (s1) await setNative('select[aria-label="Background variant"]', s1);

/* ---- 3. header time slider full-range sweep (day->night->day) */
errors.length = 0;
const sweep = [];
for (const min of [0, 180, 360, 540, 720, 900, 1080, 1260, 1439]) {
  const got = await setNative('.dnc-range', min);
  await sleep(500);
  const st = await page.evaluate(() => ({
    theme: document.documentElement.getAttribute('data-carbon-theme'),
    clock: document.querySelector('.dnc-clock')?.textContent,
    headerH: Math.round(document.querySelector('.site-header').getBoundingClientRect().height),
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  }));
  sweep.push({ min, got, ...st });
}
const themes = [...new Set(sweep.map((s) => s.theme))];
const heights = [...new Set(sweep.map((s) => s.headerH))];
const anyOverflow = sweep.some((s) => s.overflow);
ok('time slider full sweep', sweep.every((s) => s.got !== null) && themes.length >= 2 && heights.length === 1 && !anyOverflow && errors.length === 0,
  JSON.stringify({ themes, heights, anyOverflow, sweep: sweep.map((s) => [s.min, s.theme]) }));

await browser.close();
const fails = results.filter((r) => !r.pass);
console.log(`\n${results.length - fails.length}/${results.length} checks passed`);
process.exit(fails.length ? 1 : 0);
