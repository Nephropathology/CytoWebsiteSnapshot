#!/usr/bin/env node
/* Deterministic copy gate (foundation Rule 5 / design A18): NO em dashes in shipped copy.
   Scans the BUILT output (dist/) so it checks exactly what users see, not source comments
   (which the production build strips). Also flags en dashes used as sentence punctuation
   (an en dash with a space on at least one side); numeric ranges like 1990-2025 are allowed.
   Run after `npm run build`. Exit 1 on any hit so it can never ship.  */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const EM = '—';            // —
const EN = '–';            // –
const enPunct = new RegExp(`\\s${EN}|${EN}\\s`, 'g'); // en dash used as a dash, not a numeric range

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(html|js|css)$/.test(e.name)) out.push(p);
  }
  return out;
}

let failed = false;
for (const f of walk(DIST)) {
  const t = readFileSync(f, 'utf8');
  const em = (t.match(new RegExp(EM, 'g')) || []).length;
  const en = (t.match(enPunct) || []).length;
  if (em || en) {
    failed = true;
    console.error(`  ${f}: ${em} em-dash, ${en} en-dash-as-punctuation`);
  }
}

if (failed) {
  console.error('COPY GATE FAILED: em/en dashes found in built output. Replace with commas, colons, "to", or periods.');
  process.exit(1);
}
console.log('copy gate: 0 em/en dashes in dist OK');
