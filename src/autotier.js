/* AUTOMATIC FALLBACK (Maurits 2026-07-29: "strong automatic fallback is
   the next thing"). The light tiers existed but were dial-picked only -
   a weak phone got the FULL tier by default. This module is the
   automatic transmission over the existing gearbox:

   - BOOT heuristic: deviceMemory / hardwareConcurrency / saveData /
     connection class pick bgq + glass + video tiers before first paint
     of the heavy systems.
   - RUNTIME backstop (in BgField): if the full tier's render-cost
     governor stays engaged for 10s, the background demotes to lite for
     the session - catches weak hardware the heuristic cannot see
     (Firefox/Safari report no deviceMemory).
   - PRECEDENCE: any EXPLICIT tier choice in the Variant Control strip
     sets a permanent flag and auto-tier never touches the lab again.
     Files/localStorage defaults are presets, not choices - auto-tier
     outranks them ONLY on detected-weak devices.

   orbeng is never auto-set: the DOM engine costs MORE CPU than WebGL
   (measured +47%) - its only honest trigger is WebGL being absent,
   which already falls back automatically in orbgl.js. */
import { readLab, writeLab } from './variantlab.js';

/* v9 M-02: PER-CATEGORY choice flags - one explicit bgq pick must not
   orphan glass/video from auto management. The old v1 boolean migrates
   as "all categories chosen" (conservative). */
const USER_FLAG = 'cyto-tier-user-v2';
const TIER_KEYS = ['bgq', 'glass', 'video', 'orbeng'];

function readFlags() {
  try {
    /* Sol v9: the v1 boolean only ever existed on dev machines (2 days,
       our own probes) - a sticky all-chosen migration would exempt those
       profiles from per-category automation forever. One-time convert:
       drop v1, keep whatever v2 says. */
    if (localStorage.getItem('cyto-tier-user-v1')) localStorage.removeItem('cyto-tier-user-v1');
    return JSON.parse(localStorage.getItem(USER_FLAG)) || {};
  } catch (_) { return {}; }
}

export function markTierChoice(key) {
  if (!TIER_KEYS.includes(key)) return;
  try {
    const f = readFlags(); f[key] = 1;
    localStorage.setItem(USER_FLAG, JSON.stringify(f));
  } catch (_) { /* noop */ }
}

export function userChoseTier(key) {
  const f = readFlags();
  return key ? !!f[key] : Object.keys(f).length > 0;
}

export function detectTier() {
  const mem = navigator.deviceMemory || 8;          /* undefined (FF/Safari) = no signal */
  const cores = navigator.hardwareConcurrency || 8;
  const conn = navigator.connection || {};
  const slowNet = !!conn.saveData || ['slow-2g', '2g', '3g'].includes(conn.effectiveType);
  /* v9 M-01: 4GB/4-core describes half the world's mid phones and they
     run lite fine - veryWeak is <=2GB only */
  const veryWeak = mem <= 2;
  const weak = mem <= 4 || cores <= 4;
  const out = {};
  if (veryWeak) { out.bgq = 'min'; out.glass = 'lite'; }
  else if (weak) { out.bgq = 'lite'; out.glass = 'lite'; }
  if (slowNet || veryWeak) out.video = 'still';      /* the videos are multi-MB */
  return out;
}

/* call AFTER initVariantState resolves so the auto decision is the last
   word at boot (explicit user choices still short-circuit it, per key) */
export function applyAutoTier() {
  const t = detectTier();
  const lab = readLab();
  const patch = {};
  for (const [k, v] of Object.entries(t)) if (lab[k] !== v && !userChoseTier(k)) patch[k] = v;
  if (!Object.keys(patch).length) return null;
  writeLab(patch);
  /* honest breadcrumb for anyone (incl. Maurits reviewing on a phone)
     wondering why the tiers moved */
  console.info('[cyto] light tiers applied for this device/network:', patch,
    '- any Variant Control tier change makes your own choice permanent.');
  return patch;
}
