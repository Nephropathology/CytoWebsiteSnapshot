import puppeteer from 'puppeteer';

/* Brief 8 verification: (1) Triplex + Pentaplex galleries must have MULTIPLE thumbs
   and every image must actually LOAD (naturalWidth > 0 — no faked paths); (2) the
   add-to-cart must render as the composed CTA (icon+label+price one centered group)
   on panels AND glasses, day AND night; screenshots incl. hover state. */

const BASE = 'http://localhost:5174/';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
pg.on('pageerror', (e) => console.log('PAGEERROR', String(e.message).slice(0, 200)));

// gallery check per model
await pg.goto(BASE + '?mode=day#/panels', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1200));
for (const model of ['Triplex', 'Pentaplex', 'Duplex']) {
  await pg.evaluate((name) => {
    const btn = [...document.querySelectorAll('.jv-opt')].find((el) => el.querySelector('.jv-opt-name')?.textContent.trim() === name);
    if (btn) btn.click();
  }, model);
  await new Promise((r) => setTimeout(r, 1400));
  const g = await pg.evaluate(async () => {
    const thumbs = [...document.querySelectorAll('.jv-thumb img')];
    const main = document.querySelector('.jv-main img');
    const imgs = [main, ...thumbs].filter(Boolean);
    await Promise.all(imgs.map((im) => im.complete ? 0 : new Promise((res) => { im.onload = im.onerror = res; })));
    return { thumbs: thumbs.length, loaded: imgs.filter((im) => im.naturalWidth > 0).length, total: imgs.length, srcs: thumbs.map((t) => t.src.split('/').pop().slice(0, 30)) };
  });
  const ok = g.thumbs >= 3 && g.loaded === g.total;
  console.log(ok ? 'PASS' : 'FAIL', model, JSON.stringify(g));
}

// CTA shots: panels + glasses, day + night, rest + hover
for (const [route, tag] of [['#/panels', 'panels'], ['#/glasses', 'glasses']]) {
  for (const mode of ['day', 'night']) {
    await pg.goto(BASE + '?mode=' + mode + route, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1200));
    const box = await pg.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      const el = document.querySelector('.jv-buy .buy-btn');
      if (!el) return null;
      el.scrollIntoView({ block: 'center' });
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return { w: Math.round(r.width), h: Math.round(r.height), bgImage: cs.backgroundImage.slice(0, 60), shadow: cs.boxShadow.slice(0, 80), inner: !!el.querySelector('.buy-btn-inner'), price: el.querySelector('.buy-btn-price')?.textContent };
    });
    console.log('CTA', tag, mode, JSON.stringify(box));
    await new Promise((r) => setTimeout(r, 400));
    const buyBox = await pg.$('.jv-buy');
    if (buyBox) await buyBox.screenshot({ path: `_shots/brief8-cta-${tag}-${mode}.png` });
    if (mode === 'night') {
      await pg.hover('.jv-buy .buy-btn');
      await new Promise((r) => setTimeout(r, 350));
      if (buyBox) await buyBox.screenshot({ path: `_shots/brief8-cta-${tag}-night-hover.png` });
    }
  }
}
await b.close();
console.log('DONE');
