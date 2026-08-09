/* SNAPSHOT perf: the science hub only needs slug/kind/title/excerpt/cover per
   article, but it imported contentIndex - which eagerly parses ALL 19 content
   JSONs (the whole 87 KB gz ContentPage chunk) for 9 cards. This emits the
   tiny manifest the hub actually needs. Run whenever src/content changes. */
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'src/content';
const out = [];
for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.json'))) {
  const d = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8').replace(/^﻿/, ''));
  if (!d.slug || !['article', 'interview'].includes(d.kind)) continue;
  const prose = (d.sections || []).find((s) => s.type === 'prose' && (s.paras || []).length);
  const img = (d.images || [])[0] || null;
  out.push({
    slug: d.slug,
    kind: d.kind,
    title: d.title,
    excerpt: String(d.intro || (prose ? prose.paras[0] : '')).slice(0, 240),
    img: img ? { src: img.src, alt: img.alt || '' } : null,
  });
}
fs.writeFileSync('src/hub-manifest.json', JSON.stringify(out, null, 1));
console.log('hub manifest: ' + out.length + ' entries, ' + fs.statSync('src/hub-manifest.json').size + ' bytes');
