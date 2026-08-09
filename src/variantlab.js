import { useEffect, useState } from 'react';

/* TEMPORARY VARIANT LAB (formal brief 2026-07-21, Comment 5 meta-preference):
   one shared store for every "N variants + a dropdown" preview. Values persist
   in localStorage and broadcast via a window event so any component can ride
   them live. The dropdowns render inside the BgField dev strip. ALL of this is
   preview chrome - delete this file and the strip once Maurits has picked. */

const KEY = 'cyto-varlab-v1';
const EVT = 'cyto-varlab';

export const DEFAULTS = {
  graph: 'g9',   /* graph skin (Maurits 2026-07-24: "G9 floating looks by far the
                    best" - default while the 5 new competitors land) */
  /* 2026-07-24 evening DECIDED + deleted: LED (the flipped ceil-diagonal is
     hard-wired in src/ledpattern.js; picker gone like vid + dial before it) */
  /* Maurits 2026-07-25 verdicts: defaults sit on his keepers/favorites */
  huelink: 'on', /* 2026-07-26: interaction-driven bg hue shift (orbs first) */
  /* R4 fallback tier (Maurits: every heavy element gets a lab-switchable
     light version) */
  bgq: 'full',
  orbeng: 'gl',
  glass: 'full',
  video: 'motion',
  dial: 'w2',   /* 2026-07-26: "Two lights, one rhythm" presentation */
  fam: 'f1',    /* 2026-07-26: "One head, docked more times" presentation */
  mela: 'm2',
  depth: 'd14',
  /* Maurits 2026-07-31 (v9 H-04 verdict): "mobile needs a bit of text" -
     H8 stacks the EXISTING approved copy above the instrument on phones;
     desktop is untouched by the hero variants. The wording itself stays
     gated on the text rounds. */
  hero: 'h8',
  orbs: 'o9',   /* water sphere = the favorite */
  buy: 'b1',
  cart: 'c2',
  cards: 'k2',
};

/* Maurits 2026-07-24: "for each variant you make, give me some sliders to
   adjust various properties". Per-category dial definitions; values live in
   lab.dials[cat] and land as CSS custom properties --lab-<cat>-<key> on the
   root (LabDials in BgField.jsx), which the skins consume. null = the skin's
   own default. Orbs dials are read directly by orbgl.js as uniform overrides. */
export const DIAL_DEFS = {
  orbs: [
    ['reflect', 'mirror', 0, 1, 0.01],
    ['transp', 'glass', 0, 1, 0.01],
    ['rough', 'frost', 0, 1, 0.01],
    ['ior', 'refract', 1, 1.9, 0.01],
    ['tint', 'tint', 0, 1, 0.01],
    ['disp', 'prism', 0, 0.35, 0.005],
    ['rim', 'rim light', 0, 2, 0.02],
    ['ember', 'ember', 0, 1, 0.01],
    ['moons', 'moon size', 0.5, 1.6, 0.01],
    ['orbit', 'orbit speed', 0, 2.5, 0.01],
  ],
  huelink: [
    ['speed', 'shift speed', 0.2, 3, 0.05],
  ],
  cards: [
    ['blur', 'blur', 0, 40, 1, 'px'],
    ['alpha', 'surface', 0.05, 1, 0.01],
    ['border', 'border', 0, 1, 0.01],
  ],
  buy: [
    ['glow', 'glow', 0, 1, 0.01],
    ['depth', 'depth', 0, 1, 0.01],
    ['corner', 'corner', 0, 24, 1, 'px'],
  ],
  graph: [
    ['alpha', 'surface', 0, 1, 0.01],
    ['blur', 'blur', 0, 30, 1, 'px'],
  ],
  mela: [
    ['alpha', 'surface', 0, 1, 0.01],
  ],
  cart: [
    ['alpha', 'surface', 0.3, 1, 0.01],
    ['blur', 'blur', 0, 30, 1, 'px'],
  ],
  depth: [
    ['glow', 'beam glow', 0, 1, 0.01],
    ['ground', 'ground', 0, 1, 0.01],
  ],
  hero: [
    ['size', 'instrument', 0.6, 1.3, 0.01],
    ['copy', 'copy size', 0.7, 1.4, 0.01],
  ],
  dial: [
    ['wash', 'sky wash', 0, 1, 0.01],
    ['fade', 'crossfade', 100, 1400, 10, 'ms'],
  ],
  fam: [
    ['glow', 'led glow', 0, 1, 0.01],
    ['ease', 'assembly ease', 0, 420, 10, 'ms'],
  ],
};

export function readLab() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY));
    if (o && typeof o === 'object') return { ...DEFAULTS, ...o, dials: { ...(o.dials || {}) } };
  } catch (_) { /* fall through */ }
  return { ...DEFAULTS, dials: {} };
}

/* provenance stamping lives on the EVENT, not only inside writeLab:
   probes (per the standing law) and any external driver mutate the lab by
   dispatching cyto-varlab directly - those changes are just as legitimate
   as a writeLab call and must never be reverted by the boot re-assert.
   The listener diffs each event against the previous lab snapshot and
   stamps exactly the keys that changed. (Limitation, documented: a stale
   write that ALSO flows through the event system is indistinguishable -
   value provenance cannot be proven from outside; the re-assert protects
   against non-event localStorage clobbers only.) */
if (typeof window !== 'undefined') {
  let prevLab = null;
  window.addEventListener('cyto-varlab', (e) => {
    const d = e.detail || {};
    window.__cytoLabTouch = window.__cytoLabTouch || {};
    for (const k of Object.keys(d)) {
      if (k === 'dials') continue;
      if (!prevLab || d[k] !== prevLab[k]) window.__cytoLabTouch[k] = Date.now();
    }
    prevLab = { ...d };
  });
}

export function writeLab(patch) {
  /* Sol v9: provenance for the boot re-assert - every legitimate write
     stamps its keys, so only UN-stamped drift (a stale restore that
     bypassed writeLab) gets reverted */
  try {
    window.__cytoLabTouch = window.__cytoLabTouch || {};
    for (const k of Object.keys(patch)) if (k !== 'dials') window.__cytoLabTouch[k] = Date.now();
  } catch (_) { /* noop */ }
  const next = { ...readLab(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (_) { /* noop */ }
  window.dispatchEvent(new CustomEvent(EVT, { detail: next }));
  return next;
}

export function useLab() {
  const [lab, setLab] = useState(readLab);
  useEffect(() => {
    const on = (e) => setLab(e.detail || readLab());
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, []);
  return lab;
}
