/* Standing verification runner (the Codex-CI conversation, 2026-07-27):
   verify:fast = the pre-commit invariant set (~4 min);
   verify:full = the whole battery (run before reporting a round).
   Each script is a self-contained puppeteer probe that exits non-zero on
   failure; this runner reports a summary table and exits non-zero if any
   member failed. Usage: node scripts/verify-all.mjs [fast|full] */
import { spawnSync } from 'node:child_process';

const FAST = [
  ['lint:css', 'npm', ['run', 'lint:css']],
  ['motion gate', 'npm', ['run', 'check:motion']],
  ['copy gate', 'npm', ['run', 'check:copy']],
  ['pinning', 'node', ['scripts/_verify-pinning.mjs']],
  ['buy added-state', 'node', ['scripts/_verify-buy-added.mjs']],
  ['RM final word', 'node', ['scripts/_verify-rm-final.mjs']],
];
const FULL = [
  ...FAST,
  ['skin fingerprints', 'node', ['scripts/_verify-newskins.mjs']],
  ['r3/r4 skin battery', 'node', ['scripts/_verify-r3.mjs']],
  ['buy battery', 'node', ['scripts/_verify-buy-r3.mjs']],
  ['bg dials (keepers)', 'node', ['scripts/_verify-bg-dials.mjs']],
  ['bg dials (r3/r4)', 'node', ['scripts/_verify-bg-dials.mjs', 'r3']],
  ['bg purity (r3/r4)', 'node', ['scripts/_verify-bg-purity.mjs', 'r3']],
  ['orbs battery', 'node', ['scripts/_verify-orbs-r2.mjs']],
  ['hue-link', 'node', ['scripts/_verify-huelink.mjs']],
  ['hue-link stale target', 'node', ['scripts/_verify-huestale.mjs']],
  ['honeycomb wrap seam', 'node', ['scripts/_verify-hyseam.mjs']],
  ['fallback tier', 'node', ['scripts/_verify-r4-tier.mjs']],
  ['interaction states', 'node', ['scripts/_verify-interaction-states.mjs']],
  ['auto-tier fallback', 'node', ['scripts/_verify-autotier.mjs']],
];

const mode = process.argv[2] === 'full' ? FULL : FAST;
const results = [];
for (const [name, cmd, args] of mode) {
  const t0 = Date.now();
  const r = spawnSync(cmd, args, { shell: true, stdio: 'pipe', encoding: 'utf8' });
  const ok = r.status === 0;
  results.push([name, ok, ((Date.now() - t0) / 1000).toFixed(0)]);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} (${results[results.length - 1][2]}s)`);
  if (!ok) {
    console.log((r.stdout || '').split('\n').filter((l) => /FAIL|error/i.test(l)).slice(0, 6).join('\n'));
  }
}
const fails = results.filter(([, ok]) => !ok);
console.log(`\n${results.length - fails.length}/${results.length} suites green${fails.length ? ' - FAILURES: ' + fails.map(([n]) => n).join(', ') : ''}`);
process.exit(fails.length ? 1 : 0);
