#!/usr/bin/env node
/* Motion-safety static gate (CANON s10): no full rotation animation may exceed ~0.2 rad/s.
   This is the assert that was missing when two instrument orbs shipped at 0.33 / 0.23 rad/s.
   It scans src/index.scss: finds @keyframes that do a full turn (rotate(360deg) / rotate(1turn)),
   then every `animation:` using one of those names, and computes 2*pi / durationSeconds.
   Fails (exit 1) if any exceeds the cap. Static + conservative; run in the gate loop. */
import { readFileSync } from 'node:fs';

const CAP = 0.2;                 // rad/s, CANON s10
const src = readFileSync(new URL('../src/index.scss', import.meta.url), 'utf8');

// 1) names of keyframes that perform a full 360 rotation
const fullTurn = new Set();
const kfRe = /@keyframes\s+([\w-]+)\s*\{([^@]*?)\}\s*(?=@|\.|\/|$)/gs;
let m;
while ((m = kfRe.exec(src))) {
  const [, name, body] = m;
  if (/rotate\(\s*(360deg|1turn|-360deg|-1turn)\s*\)/.test(body)) fullTurn.add(name);
}

// 2) every animation shorthand using one of those names + its duration
const problems = [];
const animRe = /animation:\s*([^;]+);/g;
while ((m = animRe.exec(src))) {
  const decl = m[1];
  const name = [...fullTurn].find((n) => new RegExp('(^|\\s)' + n + '(\\s|$)').test(decl));
  if (!name) continue;
  const dur = decl.match(/(\d+(?:\.\d+)?)(ms|s)\b/);
  if (!dur) continue;
  const seconds = dur[2] === 'ms' ? parseFloat(dur[1]) / 1000 : parseFloat(dur[1]);
  const radPerSec = (2 * Math.PI) / seconds;
  if (radPerSec > CAP + 1e-6) {
    problems.push({ name, seconds, radPerSec: radPerSec.toFixed(3), decl: decl.trim().slice(0, 60) });
  }
}

if (problems.length) {
  console.error(`motion-safety gate: ${problems.length} rotation(s) exceed ${CAP} rad/s (CANON s10):`);
  for (const p of problems) {
    console.error(`  - ${p.name}: ${p.seconds}s/rev = ${p.radPerSec} rad/s  [${p.decl}]  -> need >= ${(2 * Math.PI / CAP).toFixed(1)}s`);
  }
  process.exit(1);
}
console.log(`motion-safety gate: OK (0 full-rotation animations exceed ${CAP} rad/s; ${fullTurn.size} full-turn keyframe(s) checked)`);
