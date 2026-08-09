import puppeteer from 'puppeteer';

/* Brief 12 verification: (2) WARM PASSES pill contrast, (3) day readout chip,
   (4) axis label size, (5) "cool end." = 480nm azure both modes. Measured. */

const BASE = 'http://localhost:5174/';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
pg.on('pageerror', (e) => console.log('PAGEERROR', String(e.message).slice(0, 250)));

const lum = ([r, g, bl]) => {
  const lin = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(bl);
};
const contrast = (a, b2) => { const [hi, lo] = [lum(a), lum(b2)].sort((x, y) => y - x); return +( (hi + 0.05) / (lo + 0.05)).toFixed(2); };
const parseRgb = (s) => (s.match(/\d+/g) || [0, 0, 0]).slice(0, 3).map(Number);

for (const mode of ['day', 'night']) {
  await pg.goto(BASE + '?mode=' + mode + '#/glasses', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1400));
  // scroll to mid-shutter (cutoff ~ mid-sweep), then to end (580 hold)
  for (const [tag, frac] of [['mid', 0.45], ['end', 0.9]]) {
    await pg.evaluate((f) => {
      document.documentElement.style.scrollBehavior = 'auto';
      const el = document.querySelector('.pin-shutter');
      const top = el.getBoundingClientRect().top + scrollY;
      scrollTo(0, Math.round(top + (el.offsetHeight - innerHeight) * f));
    }, frac);
    await new Promise((r) => setTimeout(r, 700));
    const s = await pg.evaluate(() => {
      const cool = getComputedStyle(document.querySelector('.pbs-cool')).color;
      const h2bg = getComputedStyle(document.body).backgroundColor;
      const readout = document.querySelector('.pbs-readout');
      const rcs = getComputedStyle(readout);
      const val = readout.querySelector('b');
      const pass = document.querySelector('.pbs-pass');
      const pcs = getComputedStyle(pass);
      const ax = getComputedStyle(document.querySelector('.pbs-ax'));
      return {
        cool, pageBg: h2bg,
        readoutChipBg: rcs.backgroundColor, readoutText: rcs.color, valColor: getComputedStyle(val).color, valShadow: getComputedStyle(val).textShadow !== 'none',
        passBg: pcs.backgroundColor, passColor: pcs.color, axSize: ax.fontSize, cutoff: val.textContent,
      };
    });
    const passC = contrast(parseRgb(s.passColor), parseRgb(s.passBg));
    const valC = contrast(parseRgb(s.valColor), parseRgb(s.readoutChipBg === 'rgba(0, 0, 0, 0)' ? 'rgb(12,10,18)' : s.readoutChipBg));
    const coolC = contrast(parseRgb(s.cool), parseRgb(s.pageBg));
    console.log(mode, tag, JSON.stringify({ ...s, passContrast: passC, valContrastOnChip: valC, coolContrastOnPage: coolC }));
    await pg.screenshot({ path: `_shots/brief12-shutter-${mode}-${tag}.png` });
  }
}
await b.close();
console.log('DONE');
