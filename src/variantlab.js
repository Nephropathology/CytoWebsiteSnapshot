import { useEffect, useState } from 'react';

/* ============================================================================
   SNAPSHOT LOCK 2026-08-09 (Maurits sign-off, live picking session).
   The variant lab is GONE from this build - every pick below is baked. The
   main build (WJRDirectedWebsite/variant-a-text-2026-07-29) keeps the full
   lab and stays the source of truth; this snapshot is a hosting artifact.

   The tiny store + event bus remain for ONE job: progressive enhancement.
   Quality tiers start at a safe baseline and autotier.js RAISES them to the
   chosen full experience once the device proves capable (Maurits ruling
   2026-08-09: "progressive enhancement over auto-demotion").
   ============================================================================ */

export const PICKS = {
  graph: 'g9',
  huelink: 'on',
  /* progressive-enhancement BASELINE tiers; TARGET_TIERS is the chosen full
     experience autotier.js upgrades to (instantly on strong devices) */
  bgq: 'lite',
  orbeng: 'gl',
  glass: 'lite',
  video: 'still',
  dial: 'w2',
  fam: 'f12',
  mela: 'm2',
  depth: 'd38',
  hero: 'h8',
  orbs: 'o9',
  buy: 'b32',
  cart: 'c11',
  cards: 'k11',
};

/* what Maurits picked for capable devices */
export const TARGET_TIERS = { bgq: 'full', glass: 'full', video: 'motion' };

/* saved dial positions, verbatim from the variant-state files at lock time */
export const DIALS = {
  orbs: { tint: 0.7, disp: 0.245, reflect: 0.56, transp: 1, rough: 0.15, rim: 2, ember: 0.49, moons: 1.27, orbit: 1.24 },
  cards: { blur: 8, alpha: 0.51, border: 0 },
  cart: { alpha: 0.78, blur: 5 },
  buy: { glow: 0.81, corner: 0, depth: 0.62 },
  depth: { ground: 0.32, glow: 1 },
  fam: { glow: 0, ease: 390 },
};

/* units for the CSS custom properties the skins consume */
export const DIAL_UNITS = { cards: { blur: 'px' }, cart: { blur: 'px' }, buy: { corner: 'px' }, fam: { ease: 'ms' } };

const EVT = 'cyto-varlab';
let state = { ...PICKS, dials: DIALS };

export function readLab() { return state; }

/* only the PE tier upgrades write here; no persistence - every boot re-runs
   the capability check, so a device upgrade day-to-day is picked up */
export function writeLab(patch) {
  state = { ...state, ...patch, dials: DIALS };
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(EVT, { detail: state }));
  return state;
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
