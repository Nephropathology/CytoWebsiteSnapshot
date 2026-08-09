import puppeteer from 'puppeteer';

/* Brief 15 verification: shipping/returns/manuals show NO hero image and lead
   with content; the Terms CONTENTS links actually scroll (route unchanged). */

const BASE = 'http://localhost:5174/';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
pg.on('pageerror', (e) => console.log('PAGEERROR', String(e.message).slice(0, 250)));

for (const slug of ['policy/shipping', 'policy/returns', 'manuals']) {
  await pg.goto(BASE + '?mode=day#/' + slug, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  const s = await pg.evaluate(() => ({
    heroMedia: !!document.querySelector('.cp-heromedia'),
    h1: document.querySelector('h1')?.textContent.trim(),
    firstSectionVisible: (document.querySelector('.cp-body, .cp-shellwrap')?.getBoundingClientRect().top || 9999) < 900,
  }));
  console.log(!s.heroMedia ? 'PASS' : 'FAIL', slug, JSON.stringify(s));
}

// Terms TOC
await pg.goto(BASE + '?mode=day#/policy/terms-and-conditions', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1000));
const toc = await pg.evaluate(() => {
  document.documentElement.style.scrollBehavior = 'auto';
  return { links: document.querySelectorAll('.cp-toc a').length, y0: scrollY, hash: location.hash };
});
await pg.evaluate(() => { document.querySelectorAll('.cp-toc a')[4]?.click(); });
await new Promise((r) => setTimeout(r, 1200));
const after = await pg.evaluate(() => ({ y: scrollY, hash: location.hash, secTop: Math.round(document.querySelectorAll('.cp-main .cp-sec')[4]?.getBoundingClientRect().top || 9999) }));
const ok = after.y > toc.y0 + 200 && after.hash === toc.hash && Math.abs(after.secTop) < 220;
console.log(ok ? 'PASS' : 'FAIL', 'terms-toc', JSON.stringify({ ...toc, ...after }));
await pg.screenshot({ path: '_shots/brief15-terms-toc.png' });
await b.close();
console.log('DONE');

