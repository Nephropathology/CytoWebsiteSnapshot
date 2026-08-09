/* Dev harness: true 390x844 device-metrics checks for the Codex deep-responsive
   audit work (the desktop Chrome window here cannot be resized below ~1536px,
   and headless --window-size clamps at ~512px on Windows - CDP emulation via
   puppeteer is the only honest phone viewport on this machine).
   Usage: node scripts/verify-mobile.mjs [outDir] */
import puppeteer from 'puppeteer';

const BASE = 'http://127.0.0.1:8146/variant-a-text-2026-07-29/dist/index.html';
const OUT = process.argv[2] || '.';

const browser = await puppeteer.launch({ headless: 'new' });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

const report = {};

/* --- header (finding 3) --- */
await page.goto(BASE + '#/science/melatonin', { waitUntil: 'networkidle2', timeout: 60000 });
await page.waitForSelector('.site-header');
report.viewport = await page.evaluate(() => innerWidth + 'x' + innerHeight);
report.headerCollapsed = await page.evaluate(() => {
  const h = document.querySelector('.site-header');
  return {
    h: Math.round(h.getBoundingClientRect().height),
    mobile: h.className.includes('mobile'),
    menuBtn: !!document.querySelector('.menu-btn'),
    btnBox: (() => { const b = document.querySelector('.menu-btn'); const r = b && b.getBoundingClientRect(); return r && Math.round(r.width) + 'x' + Math.round(r.height); })(),
  };
});
await page.screenshot({ path: OUT + '/m-header-collapsed.png' });
await page.click('.menu-btn');
await new Promise((r) => setTimeout(r, 300));
report.headerExpanded = await page.evaluate(() => {
  const h = document.querySelector('.site-header');
  const links = [...document.querySelectorAll('.site-menu__nav a')];
  return {
    h: Math.round(h.getBoundingClientRect().height),
    links: links.length,
    rowHeights: links.map((a) => Math.round(a.getBoundingClientRect().height)),
    dial: !!document.querySelector('.site-menu .dnc-range'),
  };
});
await page.screenshot({ path: OUT + '/m-header-expanded.png' });
/* menu closes on navigation */
await page.click('.site-menu__nav a');
await new Promise((r) => setTimeout(r, 400));
report.menuClosesOnNav = await page.evaluate(() => !document.querySelector('.site-menu'));

/* --- melatonin article (2026-07-23: the ladder was REMOVED by design - the
   article must load ladder-free and product-spec-free) --- */
await page.goto(BASE + '#/science/melatonin', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 800));
report.ladder = await page.evaluate(() => ({
  ladderGone: !document.querySelector('.ctladder'),
  noSpecs: !/bridge width/i.test(document.body.textContent),
}));

/* --- touch targets (findings 8+9) --- */
await page.goto(BASE + '#/panels', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 800));
report.pills = await page.evaluate(() => [...document.querySelectorAll('.ddr-wave-btn')].map((b) => Math.round(b.getBoundingClientRect().height)));
await page.goto(BASE + '#/faq', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 800));
report.faqRows = await page.evaluate(() => {
  const rows = [...document.querySelectorAll('.cds--accordion__heading')].map((b) => Math.round(b.getBoundingClientRect().height));
  return { n: rows.length, min: Math.min(...rows) };
});
await page.goto(BASE + '#/contact', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 800));
report.inputs = await page.evaluate(() => [...document.querySelectorAll('.cpage input[type="text"], .cpage input[type="email"], .cpage .cds--text-input')].map((b) => Math.round(b.getBoundingClientRect().height)));

/* --- research table cards (finding 2) --- */
await page.goto(BASE + '#/science/what-is-red-light-therapy', { waitUntil: 'networkidle2', timeout: 60000 });
await page.waitForSelector('.cp-table--labeled', { timeout: 30000 });
report.table = await page.evaluate(() => {
  /* test the WIDEST labeled table (the 4-column evidence table that motivated
     finding 2), not whichever appears first in the document */
  const t = [...document.querySelectorAll('.cp-table--labeled')]
    .sort((a, b) => b.querySelector('tbody tr').children.length - a.querySelector('tbody tr').children.length)[0];
  const scroll = t.closest('.cp-table-scroll');
  const firstRow = t.querySelector('tbody tr');
  const tds = [...firstRow.querySelectorAll('td')];
  return {
    rowDisplay: getComputedStyle(firstRow).display,
    cellsPerRow: tds.length,
    labels: tds.map((td) => getComputedStyle(td, '::before').content).every((c) => c && c !== 'none'),
    scrolls: scroll.scrollWidth > scroll.clientWidth + 1,
    allCellsInViewport: tds.every((td) => td.getBoundingClientRect().width <= innerWidth),
  };
});
await page.evaluate(() => document.querySelector('.cp-table--labeled').scrollIntoView({ block: 'start' }));
await new Promise((r) => setTimeout(r, 300));
await page.screenshot({ path: OUT + '/m-table-cards.png' });

/* --- product image in first phone viewport (finding 4) --- */
report.buyMedia = {};
for (const route of ['#/panels', '#/glasses']) {
  await page.goto(BASE + route, { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForSelector('.jv-buy-media img', { timeout: 30000 });
  await new Promise((r) => setTimeout(r, 500));
  report.buyMedia[route] = await page.evaluate(() => {
    const img = document.querySelector('.jv-buy-media img');
    const r = img.getBoundingClientRect();
    const cta = document.querySelector('.jv-buy .cart-add, .jv-buy button[class*="buy"], .jv-buy .bx--btn, .jv-buy .cds--btn');
    return {
      visible: r.top < innerHeight && r.height > 100,
      top: Math.round(r.top),
      h: Math.round(r.height),
      loaded: img.complete && img.naturalWidth > 0,
      ctaTop: cta ? Math.round(cta.getBoundingClientRect().top) : null,
    };
  });
}
await page.screenshot({ path: OUT + '/m-glasses-open.png' });

/* --- document-level horizontal overflow spot check --- */
report.hOverflow = {};
for (const route of ['#/', '#/panels', '#/glasses', '#/science/melatonin']) {
  await page.goto(BASE + route, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 600));
  report.hOverflow[route] = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
}

console.log(JSON.stringify(report, null, 2));
await browser.close();
