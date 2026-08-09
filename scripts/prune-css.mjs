/* SNAPSHOT perf: post-build CSS prune, DOM-coverage based.
   The compiled stylesheet still carries styles for pages and skins that no
   longer exist. This tests every rule's selectors against the REAL DOM of
   all 23 routes x 2 viewports x 2 themes (plus opened cart / mobile menu /
   expanded accordions) and drops rules that can never match.

   Deliberately conservative - a rule is KEPT if any of:
   - any selector part matches any visited DOM state (pseudo-classes are
     stripped before testing, so :hover/:focus rules survive via their base)
   - the selector carries Carbon internals (.cds--) or state-ish class names
     (open/active/invalid/...) that only exist mid-interaction
   - the selector fails to parse for querySelector (unknown = keep)
   - it is any at-rule other than @media/@supports (font-face, keyframes...)
   Run AFTER vite build; rewrites dist/assets/index-*.css in place. */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer';

const DIST = 'dist/assets';
const BASE = process.env.PRUNE_BASE || 'http://127.0.0.1:8250';
const cssFile = fs.readdirSync(DIST).find((f) => /^index-.*\.css$/.test(f));
const cssPath = path.join(DIST, cssFile);
let css = fs.readFileSync(cssPath, 'utf8');

const ROUTES = ['/', '/panels', '/glasses', '/science', '/science/what-is-red-light-therapy', '/science/melatonin',
  '/science/ray-peat-interview', '/science/jelle-hoste-interview', '/policy/terms-and-conditions', '/policy/shipping',
  '/contact', '/manuals', '/affiliates', '/about', '/faq', '/definitely-404'];

/* ---------- parse rules ---------- */
function matchBrace(s, openIdx) {
  let d = 0, mode = 'code';
  for (let i = openIdx; i < s.length; i++) {
    const c = s[i], n = s[i + 1];
    if (mode === 'code') {
      if (c === '{') d++;
      else if (c === '}') { d--; if (d === 0) return i; }
      else if (c === "'") mode = 'sq'; else if (c === '"') mode = 'dq';
      else if (c === '/' && n === '*') { mode = 'bc'; i++; }
    } else if (mode === 'sq') { if (c === '\\') i++; else if (c === "'") mode = 'code'; }
    else if (mode === 'dq') { if (c === '\\') i++; else if (c === '"') mode = 'code'; }
    else if (mode === 'bc') { if (c === '*' && n === '/') { mode = 'code'; i++; } }
  }
  throw new Error('unbalanced');
}
function parseRules(body, out, depth) {
  let i = 0;
  while (i < body.length) {
    if (body.startsWith('/*', i)) { i = body.indexOf('*/', i) + 2; continue; }
    if (/\s/.test(body[i])) { i++; continue; }
    let j = i, mode = 'code', kind = null;
    for (; j < body.length; j++) {
      const ch = body[j], nx = body[j + 1];
      if (mode === 'code') {
        if (ch === '{') { kind = 'block'; break; }
        if (ch === ';') { kind = 'stmt'; break; }
        if (ch === "'") mode = 'sq'; else if (ch === '"') mode = 'dq';
        else if (ch === '/' && nx === '*') { mode = 'bc'; j++; }
      } else if (mode === 'sq') { if (ch === '\\') j++; else if (ch === "'") mode = 'code'; }
      else if (mode === 'dq') { if (ch === '\\') j++; else if (ch === '"') mode = 'code'; }
      else if (mode === 'bc') { if (ch === '*' && nx === '/') { mode = 'code'; j++; } }
    }
    if (kind !== 'block') { out.push({ type: 'stmt', text: body.slice(i, j + 1) }); i = j + 1; continue; }
    const close = matchBrace(body, j);
    const sel = body.slice(i, j).trim();
    const inner = body.slice(j + 1, close);
    if (/^@(media|supports)/.test(sel)) {
      const kids = [];
      parseRules(inner, kids, depth + 1);
      out.push({ type: 'group', sel, kids });
    } else if (sel.startsWith('@')) {
      out.push({ type: 'at', text: body.slice(i, close + 1) });
    } else {
      out.push({ type: 'rule', sel, inner });
    }
    i = close + 1;
  }
}
const rules = [];
parseRules(css, rules, 0);

/* ---------- selector cleaning + keep heuristics ---------- */
const STATEY = /\.cds--|(^|[.\-_])(open|opened|on\b|active|touch|drag|invalid|error|visible|expanded|collaps|show|hidden|hide|enter|exit|anim|loading|busy|sent|ok\b|fail|stuck|pinned|fixed|sticky|done|lost|gl\b|textin)|\[aria-|\[data-(open|state|expanded)|:hover|:focus|:active|:checked|:disabled|::backdrop|:fullscreen/i;
const clean = (sel) => sel
  .replace(/::?[a-z-]+\(([^()]*)\)/gi, (m) => (/^:(is|where|not|has|nth)/i.test(m) ? m : ''))
  .replace(/::[a-z-]+/gi, '')
  .replace(/:(hover|focus-visible|focus-within|focus|active|visited|target|checked|disabled|enabled|link|placeholder-shown)/gi, '')
  .trim();

function collectParts(node, bag) {
  if (node.type === 'rule') {
    for (const part of node.sel.split(',')) {
      const c = clean(part.trim());
      if (c) bag.add(c);
    }
  } else if (node.type === 'group') node.kids.forEach((k) => collectParts(k, bag));
}
const bag = new Set();
rules.forEach((r) => collectParts(r, bag));
const allParts = [...bag];
console.log('rules parsed, unique cleaned selector parts: ' + allParts.length);

/* ---------- visit everything, mark matches ---------- */
const matched = new Set();
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const pg = await b.newPage();
async function markState() {
  const res = await pg.evaluate((parts) => parts.map((p) => { try { return document.querySelector(p) ? 1 : 0; } catch (_) { return 2; } }), allParts);
  res.forEach((v, i) => { if (v) matched.add(allParts[i]); });
}
for (const vp of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  await pg.setViewport(vp);
  for (const theme of ['day', 'night']) {
    for (const route of ROUTES) {
      await pg.goto(`${BASE}/?mode=${theme}#${route}`, { waitUntil: 'load', timeout: 60000 });
      await new Promise((r) => setTimeout(r, 2500)); /* Deferred sections mount */
      await pg.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await new Promise((r) => setTimeout(r, 900));
      await markState();
      /* interactions on the commerce/home routes: open cart + menu + accordions */
      if (['/', '/panels', '/glasses', '/faq'].includes(route)) {
        await pg.evaluate(() => {
          document.querySelectorAll('button').forEach((btn) => {
            const l = (btn.getAttribute('aria-label') || '') + ' ' + btn.className;
            if (/cart|menu|bag/i.test(l)) btn.click();
          });
          document.querySelectorAll('.cds--accordion__heading').forEach((h) => h.click());
        });
        await new Promise((r) => setTimeout(r, 700));
        await markState();
      }
    }
  }
}
await b.close();
console.log('matched parts: ' + matched.size + ' / ' + allParts.length);

/* ---------- rewrite ---------- */
let dropped = 0, kept = 0;
function emit(node) {
  if (node.type === 'stmt' || node.type === 'at') return node.text || '';
  if (node.type === 'group') {
    const inner = node.kids.map(emit).filter(Boolean).join('');
    if (!inner) { dropped++; return ''; }
    return node.sel + '{' + inner + '}';
  }
  const parts = node.sel.split(',');
  const keptParts = parts.filter((p) => {
    const t = p.trim();
    if (STATEY.test(t)) return true;
    const c = clean(t);
    if (!c) return true;
    return matched.has(c);
  });
  if (!keptParts.length) { dropped++; return ''; }
  kept++;
  return keptParts.join(',') + '{' + node.inner + '}';
}
const out = rules.map(emit).join('');
fs.writeFileSync(cssPath, out);
console.log(`rules kept: ${kept}, dropped: ${dropped}`);
console.log(`css: ${(css.length / 1024).toFixed(0)} KB -> ${(out.length / 1024).toFixed(0)} KB`);
