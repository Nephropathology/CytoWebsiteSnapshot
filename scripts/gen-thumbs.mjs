/* v3 audit F4-1: gallery thumbnails displayed multi-megapixel originals at
   ~44px. Generates <file>.thumb.jpg (320px wide, q4) beside every image
   referenced from realdata.js. Idempotent: skips fresh thumbs. */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd(), '..'); // project root (assets live there)
const src = fs.readFileSync('src/realdata.js', 'utf8').replace(/\r\n/g, '\n');
/* resolve every string-constant prefix used as `CONST + '...'` */
const consts = {};
for (const m of src.matchAll(/const ([A-Z][A-Z0-9_]*) = '([^']+)'/g)) consts[m[1]] = m[2];
const refs = [];
for (const m of src.matchAll(/(?:([A-Z][A-Z0-9_]*) \+ )?'([^']+\.(?:png|jpg|jpeg|webp))'/gi)) {
  const prefix = m[1] ? (consts[m[1]] || '') : '';
  refs.push(prefix + m[2]);
}
const uniq = [...new Set(refs)].filter((r) => r.includes('/'));
let made = 0; let skipped = 0; let missing = 0;
for (const rel of uniq) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) { missing += 1; continue; }
  const out = abs + '.thumb.jpg';
  if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(abs).mtimeMs) { skipped += 1; continue; }
  try {
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', abs, '-vf', 'scale=320:-2', '-q:v', '4', out]);
    made += 1;
  } catch (e) { console.error('FAIL', rel, e.message.slice(0, 120)); }
}
console.log(`thumbs: ${made} made, ${skipped} fresh, ${missing} missing sources, of ${uniq.length} refs`);
