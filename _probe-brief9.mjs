import puppeteer from 'puppeteer';

/* Brief 9 verification: the panels page section order must now read
   buy-hero -> SPECIFICATIONS -> narrative bands. Prints the eyebrow sequence. */

const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
for (const route of ['#/panels', '#/glasses']) {
  await pg.goto('http://localhost:5174/?mode=day' + route, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1200));
  const order = await pg.evaluate(() => [...document.querySelectorAll('main .eyebrow, .pin-kicker, .eyebrow')].map((e) => e.textContent.trim()).filter(Boolean));
  console.log(route, JSON.stringify(order, null, 0));
}
await b.close();
