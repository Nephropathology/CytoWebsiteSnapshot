import puppeteer from 'puppeteer';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
async function probe(route) {
  await pg.goto('http://127.0.0.1:8250/?mode=day#' + route, { waitUntil: 'load', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 2200));
  return pg.evaluate(() => {
    const main = document.querySelector('main');
    const tree = [];
    const walk = (el, d) => {
      if (d > 3) return;
      const cs = getComputedStyle(el);
      tree.push('  '.repeat(d) + el.tagName + '.' + String(el.className).split(' ').slice(0, 3).join('.') + (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' ? '  [bg ' + cs.backgroundColor + ']' : '') + (cs.backdropFilter !== 'none' ? ' [backdrop]' : ''));
      [...el.children].slice(0, 8).forEach((c) => walk(c, d + 1));
    };
    walk(main, 0);
    return tree.join('\n');
  });
}
console.log('=== RETURNS ===');
console.log(await probe('/policy/returns'));
console.log('=== TERMS ===');
console.log(await probe('/policy/terms-and-conditions'));
await b.close();
