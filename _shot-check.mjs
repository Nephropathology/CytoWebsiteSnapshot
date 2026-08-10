import puppeteer from 'puppeteer';
const OUT = 'C:/Users/mclgm/AppData/Local/Temp/claude/C--Users-mclgm-Documents-WebsiteForSnapshotHost/c74c97d3-fa80-4d8c-a4a7-423948f64f83/scratchpad/';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage();

/* 1) panels docking mech track length */
await pg.setViewport({ width: 1440, height: 900 });
await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
await pg.goto('http://127.0.0.1:8250/?mode=day#/panels', { waitUntil: 'load', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2600));
await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r2) => setTimeout(r2, 40)); } });
const mech = await pg.evaluate(() => { const pm = document.querySelector('.pmech'); return { trackH: Math.round(pm.getBoundingClientRect().height), viewports: +(pm.getBoundingClientRect().height / innerHeight).toFixed(2) }; });
console.log('panels mech:', JSON.stringify(mech));

/* 2+3) mobile: duplicate gallery gone + full buy column in first viewport */
await pg.setViewport({ width: 390, height: 844 });
await pg.goto('http://127.0.0.1:8250/?mode=day#/panels', { waitUntil: 'load', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2600));
const mob = await pg.evaluate(() => {
  const gal = document.querySelector('.jv-gallery');
  const models = [...document.querySelectorAll('.jv-buy button, .jv-buy [role]')].filter((x) => /Pentaplex/.test(x.textContent)).pop();
  const buyButtons = [...document.querySelectorAll('.jv-buy *')].filter((x) => /Pentaplex/.test(x.textContent));
  const last = buyButtons.length ? buyButtons[buyButtons.length - 1].getBoundingClientRect().bottom : null;
  const hero = document.querySelector('.jv-hero');
  return { galleryDisplay: gal ? getComputedStyle(gal).display : 'n/a', selectorBottom: last ? Math.round(last) : null, heroPadding: getComputedStyle(hero).paddingBlockStart, vh: innerHeight };
});
console.log('mobile panels:', JSON.stringify(mob));
await pg.screenshot({ path: OUT + 'r3-mob-panels.png' });

/* glasses mobile too */
await pg.goto('http://127.0.0.1:8250/?mode=day#/glasses', { waitUntil: 'load', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2600));
const mobg = await pg.evaluate(() => {
  const gal = document.querySelector('.jv-gallery');
  const hero = document.querySelector('.jv-hero');
  const cta = [...document.querySelectorAll('.jv-buy button')].find((x) => /add to cart/i.test(x.textContent));
  return { galleryDisplay: gal ? getComputedStyle(gal).display : 'n/a', heroPadding: hero ? getComputedStyle(hero).paddingBlockStart : null, ctaBottom: cta ? Math.round(cta.getBoundingClientRect().bottom) : null, vh: innerHeight };
});
console.log('mobile glasses:', JSON.stringify(mobg));
await pg.screenshot({ path: OUT + 'r3-mob-glasses.png' });

/* desktop panels hero padding check */
await pg.setViewport({ width: 1440, height: 900 });
await pg.goto('http://127.0.0.1:8250/?mode=day#/panels', { waitUntil: 'load', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2200));
const desk = await pg.evaluate(() => {
  const hero = document.querySelector('.jv-hero');
  const other = [...document.querySelectorAll('.section.no-rule')].find((s) => s !== hero && !s.className.includes('pmech'));
  const buyButtons = [...document.querySelectorAll('.jv-buy *')].filter((x) => /Pentaplex/.test(x.textContent));
  const last = buyButtons.length ? buyButtons[buyButtons.length - 1].getBoundingClientRect().bottom : null;
  return { heroPad: getComputedStyle(hero).paddingBlockStart, standardPad: other ? getComputedStyle(other).paddingBlockStart : null, selectorBottom: last ? Math.round(last) : null, vh: innerHeight };
});
console.log('desktop panels:', JSON.stringify(desk));
await pg.screenshot({ path: OUT + 'r3-desk-panels.png' });
await b.close();
console.log('done');
