// Probe the new .pmech section offsets on each changed route at desk 1920x1080
// (Directive 2 deployment verification). Prints top/height + mid/end scrollY.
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
  const info = await pg.evaluate(() => {
    const el = document.querySelector('.pmech');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const top = Math.round(r.top + window.scrollY);
    return { top, height: Math.round(r.height), docH: document.documentElement.scrollHeight };
  });
  if (!info) { console.log(`${name}: NO .pmech FOUND`); continue; }
  const mid = Math.round(info.top + 0.5 * (info.height - 1080));
  const end = info.top + (info.height - 1080);
  console.log(`${name}: top=${info.top} h=${info.height} docH=${info.docH} midY=${mid} endY=${end}`);
}
await b.close();
