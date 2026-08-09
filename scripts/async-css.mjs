/* SNAPSHOT perf: take the stylesheet OFF the render-blocking path.
   An SPA paints nothing until React runs anyway, so the classic
   preload-then-swap pattern costs no correctness; main.jsx additionally
   gates the first render on the sheet being live (with a short timeout) so
   even a slow CSS fetch cannot produce a flash of unstyled content.
   Run after vite build; rewrites dist/index.html in place. */
import fs from 'node:fs';

const f = 'dist/index.html';
let html = fs.readFileSync(f, 'utf8');
const m = html.match(/<link rel="stylesheet"([^>]*?)href="([^"]+\.css)"([^>]*)>/);
if (!m) { console.log('no blocking stylesheet link found - nothing to do'); process.exit(0); }
const href = m[2];
const async_ = `<link rel="preload" as="style" href="${href}" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="${href}"></noscript>`;
html = html.replace(m[0], async_);
fs.writeFileSync(f, html);
console.log('stylesheet now async: ' + href);
