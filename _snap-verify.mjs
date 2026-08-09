/* SNAPSHOT verification probe (2026-08-10):
   1. every route renders (no error boundary), zero console errors, no broken imgs
   2. per distinct background style: canvas luminance flash-rate measured over 6s
      (photosensitive gate: no oscillation above ~3 Hz), and
   3. prefers-reduced-motion freezes the canvas (two samples 1.2s apart identical).
   Runs against the BUILT site on the snapshot probe server (8246). */
import puppeteer from 'puppeteer';

const BASE = 'http://127.0.0.1:8246/dist/index.html';
const ROUTES = [
  ['/', 'ap6'], ['/panels', 's1'], ['/glasses', 's1'], ['/science', 'cb6'],
  ['/science/what-is-red-light-therapy', 'q1'], ['/science/melatonin', 'q1'],
  ['/science/at-home-versus-research-dosing', 'q1'], ['/science/red-light-therapy-and-skin-health', 'q1'],
  ['/science/resistance-exercise', 'q1'], ['/science/ray-peat-interview', 'q1'],
  ['/science/vladimir-heiskanen-interview', 'q1'], ['/science/jelle-hoste-interview', 'q1'],
  ['/science/freddyfairhair-interview', 'q1'],
  ['/policy/terms-and-conditions', 'h5'], ['/policy/privacy-policy', 'h5'], ['/policy/returns', 'h5'],
  ['/policy/shipping', 'h5'], ['/contact', 'h5'], ['/manuals', 'h5'], ['/affiliates', 'h5'],
  ['/about', 'h5-global'], ['/faq', 'h5-global'], ['/definitely-not-a-page-404', 'h5-global'],
];
/* one motion measurement per distinct style, on its heaviest-speed route */
const MOTION_ROUTES = { '/': 'ap6', '/panels': 's1 spd4.6', '/science': 'cb6', '/science/what-is-red-light-therapy': 'q1', '/policy/terms-and-conditions': 'h5' };

const b = await puppeteer.launch({ headless: 'new', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });

async function sweepRoute(pg, route) {
  const errors = [];
  const onErr = (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 120)); };
  const onFail = (res) => { if (res.status() === 404) errors.push('404: ' + res.url().replace(/^.*8246/, '')); };
  pg.on('console', onErr);
  pg.on('response', onFail);
  await pg.goto(BASE + '#' + route, { waitUntil: 'load', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1800));
  const state = await pg.evaluate(() => {
    const glitched = document.body.innerText.includes('Something glitched');
    const broken = [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length;
    const canvas = !!document.querySelector('canvas.hyperfield');
    return { glitched, broken, canvas, title: document.title.slice(0, 40) };
  });
  pg.off('console', onErr);
  pg.off('response', onFail);
  return { ...state, errors };
}

async function measureMotion(pg, route, reduced) {
  /* new headless Chrome defaults to prefers-reduced-motion: reduce - force
     no-preference or the canvas legitimately renders its frozen frame and
     the flash measurement reads a still image */
  await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }]);
  await pg.goto(BASE + '#' + route, { waitUntil: 'load', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 2500)); /* let the draw settle */
  return pg.evaluate(async (secs) => {
    const cv = document.querySelector('canvas.hyperfield');
    if (!cv) return { error: 'no canvas' };
    const ctx = cv.getContext('2d');
    const w = cv.width, h = cv.height;
    const lum = () => {
      /* full-canvas average (downsampled) - a fixed corner window can sit in
         an empty region of a draw and read constant 0 */
      const d = ctx.getImageData(0, 0, w, h).data;
      let s = 0, n = 0;
      for (let i = 0; i < d.length; i += 397 * 4) { s += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) * (d[i + 3] / 255); n++; }
      return s / n / 255;
    };
    if (window.__cytoGovernor) window.__cytoGovernor.disable = true; else window.__cytoGovernor = { disable: true };
    const samples = [];
    const t0 = performance.now();
    while (performance.now() - t0 < secs * 1000) {
      samples.push({ t: performance.now(), L: lum() });
      await new Promise((r) => setTimeout(r, 33)); /* ~30 Hz sampling */
    }
    /* oscillation count: direction reversals with amplitude > 1% luminance */
    let flips = 0, dirn = 0, extreme = samples[0].L, maxRate = 0, maxDelta = 0;
    for (let i = 1; i < samples.length; i++) {
      const dL = samples[i].L - samples[i - 1].L;
      const dt = (samples[i].t - samples[i - 1].t) / 1000;
      if (dt > 0) maxRate = Math.max(maxRate, Math.abs(dL) / dt);
      maxDelta = Math.max(maxDelta, Math.abs(dL));
      const d = Math.sign(samples[i].L - extreme);
      if (d !== 0 && d !== dirn) {
        if (Math.abs(samples[i].L - extreme) > 0.01) { if (dirn !== 0) flips++; dirn = d; extreme = samples[i].L; }
      } else if (d === dirn) extreme = samples[i].L;
    }
    const secsReal = (samples[samples.length - 1].t - samples[0].t) / 1000;
    /* one full flash cycle = 2 reversals */
    const flashHz = flips / 2 / secsReal;
    const range = Math.max(...samples.map((s) => s.L)) - Math.min(...samples.map((s) => s.L));
    /* debug: prove the canvas actually has painted content */
    const dd = ctx.getImageData(0, 0, w, h).data;
    let maxA = 0, maxL = 0;
    for (let i = 0; i < dd.length; i += 97 * 4) { if (dd[i + 3] > maxA) maxA = dd[i + 3]; const L = 0.2126 * dd[i] + 0.7152 * dd[i + 1] + 0.0722 * dd[i + 2]; if (L > maxL) maxL = L; }
    return { n: samples.length, flashHz: +flashHz.toFixed(2), lumRange: +range.toFixed(4), maxFrameDelta: +maxDelta.toFixed(4), cvW: w, cvH: h, maxAlpha: maxA, maxLum: +maxL.toFixed(1), meanL: +samples[samples.length - 1].L.toFixed(4) };
  }, 6);
}

/* -------- 1) route sweep -------- */
let bad = 0;
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
for (const [route] of ROUTES) {
  const r = await sweepRoute(pg, route);
  const ok = !r.glitched && r.broken === 0 && r.canvas && r.errors.length === 0;
  if (!ok) bad++;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${route}  glitched=${r.glitched} brokenImgs=${r.broken} canvas=${r.canvas} consoleErrs=${r.errors.length}`);
  for (const e of r.errors.filter((x) => x.startsWith('404')).slice(0, 6)) console.log('      ' + e);
}
await pg.close();

/* -------- 2) motion per style -------- */
console.log('\n--- motion (flash gate <3 Hz) ---');
for (const [route, label] of Object.entries(MOTION_ROUTES)) {
  const p2 = await b.newPage();
  await p2.setViewport({ width: 1440, height: 900 });
  const m = await measureMotion(p2, route, false);
  console.log(`${label.padEnd(12)} ${route}: flashHz=${m.flashHz} lumRange=${m.lumRange} maxFrameDelta=${m.maxFrameDelta} meanL=${m.meanL} cv=${m.cvW}x${m.cvH} maxAlpha=${m.maxAlpha} maxLum=${m.maxLum} (${m.n} samples)`);
  await p2.close();
}

/* -------- 3) reduced-motion freeze -------- */
console.log('\n--- prefers-reduced-motion freeze ---');
for (const route of ['/', '/panels']) {
  const p3 = await b.newPage();
  await p3.setViewport({ width: 1440, height: 900 });
  await p3.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p3.goto(BASE + '#' + route, { waitUntil: 'load', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 2000));
  const frozen = await p3.evaluate(async () => {
    const cv = document.querySelector('canvas.hyperfield');
    if (!cv) return { error: 'no canvas' };
    const ctx = cv.getContext('2d');
    const snap = () => ctx.getImageData(0, 0, Math.min(cv.width, 400), Math.min(cv.height, 300)).data;
    const a = snap();
    await new Promise((r) => setTimeout(r, 1200));
    const bb = snap();
    let diff = 0;
    for (let i = 0; i < a.length; i += 40) if (a[i] !== bb[i]) diff++;
    const videosPlaying = [...document.querySelectorAll('video')].filter((v) => !v.paused).length;
    return { changedPx: diff, videosPlaying };
  });
  console.log(`${route}: canvasChangedSamples=${frozen.changedPx} videosPlaying=${frozen.videosPlaying} ${frozen.changedPx === 0 ? '(FROZEN ok)' : '(NOT FROZEN)'}`);
  await p3.close();
}

await b.close();
console.log(`\nsweep: ${ROUTES.length - bad}/${ROUTES.length} routes clean`);
process.exit(bad ? 1 : 0);
