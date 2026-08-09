/* One-shot verification of the 2026-07-22 Codex audit fixes (M2-M6, L1, L2)
   plus the metric-based refutation of M1 (fonts). CDP device metrics, same
   pattern as verify-mobile.mjs. */
import puppeteer from 'puppeteer';

const BASE = 'http://127.0.0.1:8146/variant-a-text-2026-07-29/dist/index.html';
const results = [];
const ok = (name, pass, detail) => { results.push({ name, pass, detail }); console.log((pass ? 'PASS' : 'FAIL') + '  ' + name + '  ' + detail); };

const browser = await puppeteer.launch({ headless: 'new', args: ['--window-size=1600,1000'] });
const page = await browser.newPage();
const cdp = await page.createCDPSession();
const setVp = (w, h) => cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: w < 800 });

async function goHome(w, h) {
  await setVp(w, h);
  await page.goto(BASE + '#/', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 800));
}

/* ---- M1: fonts, by glyph metrics (document.fonts.check is a known false
   negative here - Carbon injects unicode-range subset faces that shadow it) */
await goHome(1536, 864);
const fontProof = await page.evaluate(async () => {
  await document.fonts.ready;
  const measure = (fam) => {
    const s = document.createElement('span');
    s.style.cssText = `position:absolute;visibility:hidden;font:400 32px ${fam};letter-spacing:0`;
    s.textContent = 'The quick brown fox 0123456789';
    document.body.appendChild(s);
    const w = s.getBoundingClientRect().width;
    s.remove();
    return w;
  };
  return {
    serifStack: measure('"IBM Plex Serif", Georgia, serif'),
    georgia: measure('Georgia'),
    times: measure('"Times New Roman"'),
    sansStack: measure('"IBM Plex Sans", Arial, sans-serif'),
    arial: measure('Arial'),
    monoStack: measure('"IBM Plex Mono", Consolas, monospace'),
    consolas: measure('Consolas'),
    check: {
      serif: document.fonts.check('16px "IBM Plex Serif"'),
      sans: document.fonts.check('16px "IBM Plex Sans"'),
      mono: document.fonts.check('16px "IBM Plex Mono"'),
    },
  };
});
const serifReal = Math.abs(fontProof.serifStack - fontProof.georgia) > 1 && Math.abs(fontProof.serifStack - fontProof.times) > 1;
const sansReal = Math.abs(fontProof.sansStack - fontProof.arial) > 1;
const monoReal = Math.abs(fontProof.monoStack - fontProof.consolas) > 1;
ok('M1 fonts render (glyph metrics)', serifReal && sansReal && monoReal,
  JSON.stringify(fontProof));

/* ---- M2: review quote ::after has no C1 control */
const rvAfter = await page.evaluate(() => {
  const el = document.querySelector('.rv-quote');
  if (!el) return 'no .rv-quote found';
  const c = getComputedStyle(el, '::after').content;
  const codes = [...c].map((ch) => ch.codePointAt(0));
  return { content: c, hasC1: codes.some((n) => n >= 0x80 && n <= 0x9f) };
});
ok('M2 review quote free of C1 controls', rvAfter && rvAfter.hasC1 === false, JSON.stringify(rvAfter));

/* ---- M6: header cart control toggles the drawer closed */
const cartToggle = await page.evaluate(async () => {
  const btn = document.querySelector('.cart-btn');
  if (!btn) return { err: 'no cart btn' };
  btn.click();
  await new Promise((r) => setTimeout(r, 500));
  const openState = !!document.querySelector('.cart-drawer, [class*="cartdrawer"], [class*="cart-panel"]') || document.body.innerHTML.includes('Close cart');
  const label = btn.getAttribute('aria-label');
  btn.click();
  await new Promise((r) => setTimeout(r, 600));
  const closedLabel = btn.getAttribute('aria-label');
  const stillOpen = document.body.innerHTML.includes('aria-label="Close cart"');
  return { openState, labelWhileOpen: label, labelAfterSecondClick: closedLabel, stillOpen };
});
ok('M6 cart toggle closes drawer', cartToggle.labelWhileOpen === 'Close cart' && /^Cart,/.test(cartToggle.labelAfterSecondClick || ''), JSON.stringify(cartToggle));

/* ---- L1 + M5 header: brand centred, 44px targets, seg width, no overlap,
   and STICKY on scroll (GPT-5.5 caught a position:relative un-sticking it) -
   at the 320 reflow baseline, 360 and 390 */
for (const [w, h] of [[320, 700], [360, 780], [390, 844]]) {
  await goHome(w, h);
  const hdr = await page.evaluate(() => {
    const r = (el) => el && el.getBoundingClientRect();
    const brand = r(document.querySelector('.site-header__brand'));
    const menu = r(document.querySelector('.menu-btn'));
    const lang = r(document.querySelector('.lang-btn'));
    const toggle = r(document.querySelector('.dnc-one'));
    const cart = r(document.querySelector('.cart-btn'));
    const sz = (b) => (b ? [+b.width.toFixed(1), +b.height.toFixed(1)] : null);
    return {
      brandCenter: brand ? +(brand.left + brand.width / 2).toFixed(1) : null,
      brandH: brand ? +brand.height.toFixed(1) : null,
      vpCenter: window.innerWidth / 2,
      sizes: { menu: sz(menu), lang: sz(lang), toggle: sz(toggle), cart: sz(cart) },
      /* Maurits 2026-07-23 order: hamburger, language | brand | toggle, cart */
      orderOk: !!(menu && lang && toggle && cart && brand
        && menu.left < lang.left && lang.right <= brand.left + 1
        && brand.right <= toggle.left + 1 && toggle.right <= cart.left + 1),
      overlap: !!(brand && ((lang && lang.right > brand.left + 1) || (toggle && brand.right > toggle.left + 1))),
    };
  });
  const centred = Math.abs(hdr.brandCenter - hdr.vpCenter) <= 2;
  const allTargets = Object.values(hdr.sizes).every((s) => s && s[0] >= 43.5 && s[1] >= 43.5);
  ok(`L1 brand centred @${w}`, centred, JSON.stringify(hdr));
  ok(`M5 header targets+order @${w}`, allTargets && hdr.brandH >= 43.5 && hdr.orderOk && !hdr.overlap, JSON.stringify(hdr.sizes));
  const sticky = await page.evaluate(async () => {
    window.scrollTo(0, 600);
    await new Promise((r) => setTimeout(r, 400));
    const t = document.querySelector('.site-header').getBoundingClientRect().top;
    window.scrollTo(0, 0);
    return t;
  });
  ok(`header sticky @${w}`, Math.abs(sticky) <= 1, `top=${sticky} after 600px scroll`);
}

/* ---- M5: article TOC + research links + footer links at 390 */
await setVp(390, 844);
await page.goto(BASE + '#/science/what-is-red-light-therapy', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1200));
const article = await page.evaluate(() => {
  const hs = (sel) => [...document.querySelectorAll(sel)].map((a) => +a.getBoundingClientRect().height.toFixed(1));
  return {
    toc: hs('.cp-toc a').slice(0, 6),
    studies: hs('.cp-table--studies td a').slice(0, 6),
    links: hs('.cp-links li a').slice(0, 6),
    footer: hs('.footer .cols a').slice(0, 6),
  };
});
const allTall = (arr) => arr.length > 0 && arr.every((v) => v >= 43.5);
ok('M5 TOC links >=44 @390', allTall(article.toc), JSON.stringify(article.toc));
ok('M5 study links >=44 @390', article.studies.length === 0 || allTall(article.studies), JSON.stringify(article.studies));
ok('M5 reference links >=44 @390', article.links.length === 0 || allTall(article.links), JSON.stringify(article.links));
ok('M5 footer links >=44 @390', allTall(article.footer), JSON.stringify(article.footer));

/* ---- M5: Panels accessory buy button */
await page.goto(BASE + '#/panels', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1200));
const standBuy = await page.evaluate(() => [...document.querySelectorAll('.stand-card .buy-btn')].map((b) => +b.getBoundingClientRect().height.toFixed(1)));
ok('M5 stand buy >=44 @390', allTall(standBuy), JSON.stringify(standBuy));

/* ---- M3: family chart compact - label rendered px */
const fam = await page.evaluate(async () => {
  const target = [...document.querySelectorAll('.pmech-frame')].find((f) => f.querySelector('svg[aria-label*="panel family"]'));
  if (!target) return { err: 'family svg not found' };
  target.scrollIntoView({ block: 'center' });
  await new Promise((r) => setTimeout(r, 900));
  window.scrollBy(0, 900); // scrub the pin forward so towers assemble
  await new Promise((r) => setTimeout(r, 900));
  const svg = document.querySelector('svg[aria-label*="panel family"]');
  const box = svg.getBoundingClientRect();
  const vb = svg.viewBox.baseVal;
  const scale = box.width / vb.width;
  const texts = [...svg.querySelectorAll('text')].map((t) => ({
    s: t.textContent.slice(0, 14),
    px: +(parseFloat(t.getAttribute('font-size')) * scale).toFixed(1),
    r: t.getBoundingClientRect(),
  }));
  /* horizontal collision check between name/count labels */
  let collide = null;
  const labels = texts.filter((t) => t.px > 0);
  for (let i = 0; i < labels.length; i += 1) {
    for (let j = i + 1; j < labels.length; j += 1) {
      const a = labels[i].r; const b = labels[j].r;
      if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) collide = [labels[i].s, labels[j].s];
    }
  }
  return { vbW: vb.width, svgW: +box.width.toFixed(1), min: Math.min(...texts.map((t) => t.px)), collide, texts: texts.map(({ s, px }) => ({ s, px })) };
});
ok('M3 family chart compact @390', fam.vbW === 620 && fam.min >= 12 && !fam.collide, JSON.stringify(fam));

/* ---- M3 boundary widths: nothing may clip against the SVG viewport
   (GPT-5.5 ask: 320, the 759/760 layout switch, 820) */
for (const w of [320, 759, 760, 820]) {
  await setVp(w, 844);
  await page.goto(BASE + '#/panels', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1200));
  const clipCheck = await page.evaluate(async () => {
    const svg = document.querySelector('svg[aria-label*="panel family"]');
    if (!svg) return { err: 'no svg' };
    const sec = svg.closest('section');
    const r = sec.getBoundingClientRect();
    window.scrollTo(0, window.scrollY + r.top + Math.max(0, r.height - window.innerHeight) * 0.95);
    await new Promise((res) => setTimeout(res, 900));
    const sr = svg.getBoundingClientRect();
    const out = [...svg.querySelectorAll('text, rect, line')].filter((el) => {
      const b = el.getBoundingClientRect();
      if (b.width === 0 && b.height === 0) return false;
      return b.left < sr.left - 1 || b.right > sr.right + 1 || b.top < sr.top - 1 || b.bottom > sr.bottom + 1;
    }).length;
    const vb = svg.viewBox.baseVal.width;
    return { vb, out };
  });
  ok(`M3 no clipping @${w}`, clipCheck.out === 0, JSON.stringify(clipCheck));
}

/* ---- M4: spectrum axis - no 660/warm overlap at 390 (caption hidden) */
await setVp(390, 844);
await page.goto(BASE + '#/glasses', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1200));
const spec = await page.evaluate(async () => {
  const ax = document.querySelector('.pbs-axis');
  if (!ax) return { err: 'no pbs-axis' };
  ax.scrollIntoView({ block: 'center' });
  await new Promise((r) => setTimeout(r, 600));
  const end = ax.querySelector('.pbs-ax--end');
  const endShown = end ? getComputedStyle(end).display !== 'none' : false;
  const rects = [...ax.querySelectorAll('.pbs-ax')]
    .filter((el) => getComputedStyle(el).display !== 'none')
    .map((el) => ({ t: el.textContent, r: el.getBoundingClientRect() }));
  let overlap = null;
  for (let i = 0; i < rects.length; i += 1) {
    for (let j = i + 1; j < rects.length; j += 1) {
      const a = rects[i].r; const b = rects[j].r;
      if (a.left < b.right - 1 && b.left < a.right - 1) overlap = [rects[i].t, rects[j].t];
    }
  }
  return { endShown, labels: rects.map((x) => x.t), overlap };
});
ok('M4 spectrum axis no overlap @390', spec.endShown === false && !spec.overlap, JSON.stringify(spec));

/* ---- L2: melatonin chip label >=12px at 1536 */
await setVp(1536, 864);
await page.goto(BASE + '#/science/melatonin', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1200));
/* Maurits 2026-07-23: the twilight ladder was REMOVED from this article and
   the product-page sections cut - assert the new intended state instead. */
const mel = await page.evaluate(() => {
  const txt = document.body.textContent;
  return {
    ladderGone: ![...document.querySelectorAll('svg')].some((s) => s.textContent.includes('SUN ELEVATION')),
    noSpecs: !/bridge width/i.test(txt) && !/Specifications/.test(txt),
    glassesLink: !!document.querySelector('a[href*="glasses"]'),
  };
});
ok('melatonin article de-productized', mel.ladderGone && mel.noSpecs && mel.glassesLink, JSON.stringify(mel));

/* ---- M1 definitive: CDP platform fonts on real serif/sans/mono nodes */
await cdp.send('DOM.enable');
await cdp.send('CSS.enable');
const platFonts = [];
for (const sel of ['h2', 'p', '.tnum']) {
  const doc = await cdp.send('DOM.getDocument');
  const node = await cdp.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: sel });
  if (!node.nodeId) { platFonts.push({ sel, err: 'not found' }); continue; }
  const fonts = await cdp.send('CSS.getPlatformFontsForNode', { nodeId: node.nodeId }).catch((e) => ({ err: String(e) }));
  platFonts.push({ sel, fonts: fonts.fonts ? fonts.fonts.map((f) => ({ family: f.familyName, custom: f.isCustomFont, glyphs: f.glyphCount })) : fonts });
}
const plexEverywhere = platFonts.every((p) => p.fonts && Array.isArray(p.fonts) && p.fonts.some((f) => /IBM Plex/.test(f.family) && f.custom));
ok('M1 platform fonts are custom IBM Plex', plexEverywhere, JSON.stringify(platFonts));

await browser.close();
const fails = results.filter((r) => !r.pass);
console.log(`\n${results.length - fails.length}/${results.length} checks passed`);
process.exit(fails.length ? 1 : 0);
