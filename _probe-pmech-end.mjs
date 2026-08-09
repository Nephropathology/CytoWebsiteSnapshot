// Scroll each route to the END of the pinned range (progress -> 1) at desk
// 1920x1080 and read the mechanic's rendered state to confirm the story
// completes before unpin (Directive 2 verification).
import puppeteer from 'puppeteer';

const BASE = 'http://127.0.0.1:8123/overnight-builds-2026-07-07/v1-portal-instrument/dist/index.html';
const ROUTES = [
  ['home', '#/'],
  ['panels', '#/panels'],
  ['glasses', '#/glasses'],
  ['dosing', '#/science/at-home-versus-research-dosing'],
  ['wirlt', '#/science/what-is-red-light-therapy'],
  ['melatonin', '#/science/melatonin'],
];

const b = await puppeteer.launch({ headless: 'new', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1920, height: 1080 });
for (const [name, hash] of ROUTES) {
  await pg.goto(`${BASE}?mode=day${hash}`, { waitUntil: 'networkidle2', timeout: 45000 });
  await new Promise((r) => setTimeout(r, 1200));
  const out = await pg.evaluate(async () => {
    const el = document.querySelector('.pmech');
    if (!el) return 'NO .pmech';
    document.documentElement.style.scrollBehavior = 'auto';
    const r = el.getBoundingClientRect();
    const top = r.top + window.scrollY;
    const endY = Math.round(top + r.height - window.innerHeight); // progress = 1 here
    window.scrollTo(0, endY);
    await new Promise((res) => setTimeout(res, 400));
    const stage = el.querySelector('.pmech-frame');
    const txt = (stage.innerText || '').replace(/\s+/g, ' ').slice(0, 220);
    // pin check: at endY the pinned stage should still be inside the viewport
    const sr = stage.getBoundingClientRect();
    return `endY=${endY} stageTop=${Math.round(sr.top)} stageBot=${Math.round(sr.bottom)} | ${txt}`;
  });
  console.log(`${name}: ${out}`);
}
await b.close();
