// Probe the LineworkDrydesertRegister PinnedMech on /panels (desk 1920x1080):
// find the .pmech section that CONTAINS .ddr, print top/height + mid/end scrollY.
import puppeteer from 'puppeteer';

const URL = 'http://127.0.0.1:8123/variant-a-flow-2026-07-12/dist/index.html?mode=day#/panels';

const b = await puppeteer.launch({ headless: 'new', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1920, height: 1080 });
await pg.goto(URL, { waitUntil: 'networkidle2', timeout: 45000 });
await new Promise((r) => setTimeout(r, 1200));
const info = await pg.evaluate(() => {
  const out = [];
  for (const el of document.querySelectorAll('.pmech')) {
    const r = el.getBoundingClientRect();
    out.push({
      hasDdr: !!el.querySelector('.ddr'),
      top: Math.round(r.top + window.scrollY),
      height: Math.round(r.height),
    });
  }
  return { sections: out, docH: document.documentElement.scrollHeight };
});
for (const s of info.sections) {
  const mid = Math.round(s.top + 0.5 * (s.height - 1080));
  const end = s.top + (s.height - 1080);
  console.log(`pmech hasDdr=${s.hasDdr} top=${s.top} h=${s.height} midY=${mid} endY=${end} docH=${info.docH}`);
}
await b.close();
