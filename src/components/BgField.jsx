import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useLab, writeLab, DIAL_DEFS } from '../variantlab.js';
import { markTierChoice, userChoseTier } from '../autotier.js';
import { saveVariantFile } from '../variantstate.js';

/* TEMPORARY BACKGROUND + VARIANT LAB v7 (Maurits pass 2026-07-22, item 11).

   THE MODEL, FINAL: the category system is GONE. One flat dropdown of ~28
   variants + the dials; Maurits browses with a variant selected and tells us
   which page gets which. Deleted for good: Loom, Light Shafts (lightfall +
   prism), Waterlight (ripples + caustics), Moon. Slow Sun and Halo became
   FAMILIES (their old per-page compositions are now variants in their own
   right, including the halo mandala / instrument rings / counter-pair that
   the earlier rewrite flattened). NEW concepts distilled from the brand art
   folders (Art/, EarlyHyperbolicInspiration/, DryDesert/): the luminous
   parametric mesh membrane, the orange-violet particle meridian, the
   perspective grid with a glowing horizon, the mesh-caged sun, the pastel
   biomorph day-wash, a slow lissajous line, and a star lattice.

   Codex-safe default: S1 Slow sun at scale 1.0, panel collapsed.
   ALL of this is preview chrome - deleted once Maurits picks. */

const KEY = 'cyto-bglab-v7';

/* the flat variant list: [id, label, draw, comp] */
/* Maurits evening review 2026-07-24: PRUNED to his candidate list verbatim -
   "only these backgrounds are somewhat candidates... the others aren't even
   worth considering anywhere". Deleted: H2, G1, G2, O1, O2, Z1, Z2, M1, M3,
   X2, X3, A2, N1, Q3, Q5, Q7, hairlines. New rounds append below the keepers. */
const VARIANTS = [
  ['s1', 'S1 Slow sun · two lights', 'slowsun', { kind: 'meeting' }],
  ['s2', 'S2 Slow sun · overhead', 'slowsun', { kind: 'overhead' }],
  ['s3', 'S3 Slow sun · moonrise', 'slowsun', { kind: 'moonrise' }],
  ['s4', 'S4 Slow sun · twin instruments', 'slowsun', { kind: 'instrument' }],
  ['s5', 'S5 Slow sun · hearth', 'slowsun', { kind: 'hearth' }],
  ['s6', 'S6 Slow sun · quiet corner', 'slowsun', { kind: 'corner' }],
  ['h1', 'H1 Halo · corner rings', 'halo', { cx: 0.84, cy: 0.06, n: 4, arc: 0.55, dir: 1 }],
  ['h3', 'H3 Halo · instrument rings', 'halo', { cx: 0.5, cy: 0.4, n: 8, arc: 1.7, dir: 1, tight: true }],
  ['h4', 'H4 Halo · counter pair', 'halo', { cx: 0.78, cy: 0.12, n: 3, arc: 0.5, dir: 1, second: { cx: 0.12, cy: 0.8, n: 3, dir: -1 } }],
  ['h5', 'H5 Halo · reverse arc', 'halo', { cx: 0.16, cy: 0.85, n: 4, arc: 0.42, dir: -1 }],
  ['h6', 'H6 Halo · caged sun', 'halo', { cx: 0.7, cy: 0.3, n: 6, arc: 1.9, dir: 1, tight: true, caged: true }],
  ['c1', 'C1 Constellation · sparse', 'constellation', { base: 14 }],
  ['c2', 'C2 Constellation · dense sky', 'constellation', { base: 30 }],
  ['m2', 'M2 Particle meridian', 'meridian', { n: 42 }],
  ['m7', 'M7 Rising dust', 'dust', { n: 22 }],
  ['x1', 'X1 Grid · blueprint', 'gridfine', { minor: 34, major: 5 }],
  ['x4', 'X4 Grid · polar', 'gridpolar', { rings: 7, spokes: 12 }],
  /* Maurits 2026-07-25 prune: V1, N8, N10, Q2, Q9, HY1-HY4, W1-W7 deleted
     ("not viable"). Favorites: Q1 + Q8, the slow suns (S1 top), the halos,
     and W8 anneal pulse. */
  ['q1', 'Q1 3D cube lattice', 'cubelattice', {}],
  ['q4', 'Q4 Grid corner room', 'gridcorner', {}],
  ['q6', 'Q6 Cube hall', 'cubehall', {}],
  ['q8', 'Q8 Cube orbit', 'cubeorbit', {}],
  ['q10', 'Q10 Inside the lattice', 'cubeinside', {}],
  ['w8', 'W8 Anneal pulse', 'pulsegrid', {}],
  /* ---- 2026-07-25 round 2: 15 new (AP anneal DNA, CB cube DNA, F free) ---- */
  ['ap1', 'AP1 Anneal rings', 'annealrings', {}],
  ['ap2', 'AP2 Anneal lattice', 'anneallattice', {}],
  ['ap3', 'AP3 Dual anneal', 'dualanneal', {}],
  ['ap4', 'AP4 Anneal front', 'annealfront', {}],
  ['ap5', 'AP5 Ember anneal', 'emberanneal', {}],
  ['cb1', 'CB1 Breathing lattice', 'cubebreathe', {}],
  ['cb2', 'CB2 Lattice depth fog', 'cubefog', {}],
  ['cb3', 'CB3 Twin lattices', 'cubetwin', {}],
  ['cb4', 'CB4 Lattice horizon', 'cubehorizon', {}],
  ['f1', 'F1 Orbit pulse', 'orbitpulse', {}],
  ['f2', 'F2 Warm grain', 'warmgrain', {}],
  ['f3', 'F3 Sky arcs', 'skyarcs', {}],
  ['f4', 'F4 Light pool', 'lightpool', {}],
  ['f5', 'F5 Beacon line', 'beaconline', {}],
  ['f6', 'F6 Quiet constellation', 'quietstars', {}],
  /* ---- 2026-07-26 round 3: 15 new (REAL inside-view hyperbolic honeycombs,
     more anneal + cube DNA, rising-dust evolutions, three free) ---- */
  ['hy6', 'HY6 Cubic honeycomb {4,3,5}', 'cubicflight', {}],
  ['hy7', 'HY7 Hyperbolic starfield', 'hstars', {}],
  ['ap6', 'AP6 Anneal bloom', 'annealbloom', {}],
  ['ap7', 'AP7 Anneal weave', 'annealweave', {}],
  ['ap8', 'AP8 Crystal growth', 'crystalgrow', {}],
  ['cb5', 'CB5 Lattice pulse', 'latticepulse', {}],
  ['cb6', 'CB6 Lattice flight', 'latticeflight', {}],
  ['du2', 'DU2 Dust horizon', 'dusthorizon', {}],
  ['fr3', 'FR3 Breath halo', 'breathhalo', {}],
  /* ---- 2026-07-26 round 4: 8 new (rooms-not-wireframes hyperbolic, anneal
     evolutions Maurits asked for, sunbeam dust, DryDesert rooms) ---- */
  ['hy8', 'HY8 Dodecahedral rooms {5,3,4}', 'dodecarooms', {}],
  ['hy9', 'HY9 Cubic chambers {4,3,5}', 'cubicrooms', {}],
  ['hy10', 'HY10 Hyperbolic atrium {7,3}', 'atrium73', {}],
  /* R6 prune (Maurits): AP11 recrystallize, AP12 zone refine, CB7 room grid */
  ['ap13', 'AP13 Anneal breath', 'annealbreath', {}],
  ['ap14', 'AP14 Anneal tide (in + out)', 'annealtide', {}],
  ['du3', 'DU3 Sunbeam dust', 'sunbeam', {}],
  /* ---- 2026-07-27 R6d: 8 new (Maurits: some anneal, some lattices "more
     original than cubes or spheres", some slow-sun types, some own ideas) */
  ['ap15', 'AP15 Anneal sweep', 'annealsweep', {}],
  ['ap16', 'AP16 Kiln patches', 'kilnpatch', {}],
  ['lt1', 'LT1 Kagome lattice', 'kagome', {}],
  ['lt2', 'LT2 Quasicrystal', 'quasicrystal', {}],
  ['s7', 'S7 Ember horizon', 'emberhorizon', {}],
  ['s8', 'S8 Sun through blinds', 'sunblinds', {}],
  ['fr4', 'FR4 Caustic pool', 'causticpool', {}],
  ['fr5', 'FR5 Phyllotaxis bloom', 'phyllotaxis', {}],
  /* ---- 2026-07-31 round: 10 new, aimed at Maurits's recorded keepers
     (slow suns, anneal/settle, breath-to-core, Q1/Q8 lattice DNA,
     hyperbolic, halos, dust) ---- */
  ['s9', 'S9 Coronal sun', 'coronalsun', {}],
  ['ap17', 'AP17 Anneal rain', 'annealrain', {}],
  ['ap18', 'AP18 Kintsugi seams', 'kintsugi', {}],
  ['hy11', 'HY11 Poincare disk', 'poincare', {}],
  ['lt3', 'LT3 Woven lattice', 'weavelattice', {}],
  ['lt4', 'LT4 Voronoi glass', 'voronoiglass', {}],
  ['cb8', 'CB8 Lattice tide', 'latticetide', {}],
  ['du4', 'DU4 Ember drift', 'emberdrift', {}],
  ['fr6', 'FR6 Moire rings', 'moirerings', {}],
  ['fr7', 'FR7 Hex bloom', 'hexbloom', {}],
  /* ---- 2026-08-01 round: 5 new off the recorded keepers (Q1+Q8, slow
     suns S1 top, halos, W8 anneal; asks: dust, breath-to-core) ---- */
  ['s10', 'S10 Sun ladder', 'sunladder', {}],
  ['h7', 'H7 Ring ripple', 'ringripple', {}],
  ['ap19', 'AP19 Anneal basin', 'annealbasin', {}],
  ['cb9', 'CB9 Lattice gyre', 'latticegyre', {}],
  ['du5', 'DU5 Dust meridian', 'dustmeridian', {}],
  /* ---- 2026-08-01b: the REAL hyperbolic five (Maurits: animate by
     isometry and metric, never by spinning the picture) ---- */
  ['hy12', 'HY12 Geodesic sway', 'geosway', {}],
  ['hy13', 'HY13 Horocycle rain', 'hororain', {}],
  ['hy14', 'HY14 Honeycomb anneal', 'honeyanneal', {}],
  ['hy15', 'HY15 Horolation', 'horolation', {}],
  ['hy16', 'HY16 Pseudosphere lamp', 'pseudolamp', {}],
  ['off', 'Off (ambient only)', 'off', {}],
];

const DEF_CFG = { style: 's1', intensity: 2.4, speed: 1, density: 1, scale: 1, hue: 0, glo: 1, cglow: 1, lumen: 0.55, cover: 0.55, posx: 0.5, posy: 0.5 };
const CLAMPS = { intensity: [0.1, 20], speed: [0.02, 16], density: [0.1, 12], scale: [0.05, 8], hue: [-180, 180], glo: [0.1, 6], cglow: [0, 6], lumen: [0, 1], cover: [0, 1], posx: [0, 1], posy: [0, 1] };

function sane(cfg) {
  const out = { ...DEF_CFG, ...cfg };
  for (const [k, [lo, hi]] of Object.entries(CLAMPS)) {
    const v = Number(out[k]);
    out[k] = Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : DEF_CFG[k];
  }
  if (!VARIANTS.some(([v]) => v === out.style)) out.style = DEF_CFG.style;
  return out;
}

function load() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY));
    if (o && o.style) return sane(o);
  } catch (_) { /* fall through */ }
  return { ...DEF_CFG };
}

/* HUE LINK (Maurits 2026-07-26): interactions can GRADUALLY pull the
   background's hue family toward an element of importance - the day/night
   LIGHTNESS register never changes, only the hue family. Each family has a
   day and a night register so "orange in night mode" still looks like night.
   First wired interaction: hovering the hero orbs (HeroScene dispatches
   cyto-bghue). The lab HUE LINK switch turns the whole behavior off. */
const HUEFAMS = {
  orange: {
    day: { deep: [214, 78, 16], mid: [255, 118, 44], soft: [255, 160, 92], pale: [255, 208, 156] },
    night: { deep: [170, 80, 18], mid: [230, 120, 40], soft: [255, 168, 88], pale: [255, 208, 150] },
  },
  violet: {
    day: { deep: [120, 70, 230], mid: [160, 110, 255], soft: [190, 160, 255], pale: [225, 210, 255] },
    night: { deep: [96, 58, 220], mid: [140, 100, 255], soft: [185, 163, 255], pale: [214, 202, 255] },
  },
  silver: {
    day: { deep: [128, 120, 118], mid: [176, 168, 166], soft: [210, 204, 202], pale: [240, 236, 234] },
    night: { deep: [84, 82, 96], mid: [124, 122, 140], soft: [168, 166, 184], pale: [205, 203, 220] },
  },
};
const HUEPALS = {
  orange: { day: { a: [255, 106, 44], b: [255, 138, 69] }, night: { a: [235, 120, 40], b: [255, 170, 95] } },
  violet: { day: { a: [140, 90, 255], b: [185, 155, 255] }, night: { a: [122, 77, 255], b: [185, 163, 255] } },
  silver: { day: { a: [180, 175, 172], b: [215, 210, 208] }, night: { a: [130, 128, 145], b: [175, 173, 192] } },
};

function ConceptCanvas({ draw: drawKey, comp, intensity, speed, density: densityIn, scale, glo, cglow = 1, lumen = 0.55, cover = 0.55, hue, posx = 0.5, posy = 0.5, huelink = 'on', quality = 'full' }) {
  const ref = useRef(null);
  /* v7 finding 5: reduced-motion is LIVE state - a mid-session OS toggle
     must stop (or restart) the canvas loop, not wait for a reload */
  const [rmLive, setRmLive] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setRmLive(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d');
    const reduce = rmLive;
    /* R4 BG QUALITY tier: lite = fewer elements, flat glows, DPR 1, half
       frame rate; off = TRULY off - 1x1 buffer, no rAF loop at all (Sol #2:
       a blank canvas that still clears at full rate is not "off") */
    if (quality === 'off') {
      cv.width = 1; cv.height = 1;
      return undefined;
    }
    /* R6c third tier (Maurits): MIN = one static frame, no animation loop
       at all - lighter than lite, but the page still has its background.
       It inherits lite's cheap rendering (flat glows, DPR 1, thinned
       counts, thinner still) and paints exactly once per theme/size. */
    const mini = quality === 'min';
    const lite = quality === 'lite' || mini;
    /* lite thins ELEMENT COUNTS via N(), never the raw density value - the
       honeycomb draws use 1/density as a depth cutoff, so scaling density
       down made lite draw MORE geometry there (Sol #3) */
    const density = densityIn;
    let fskip = false;
    let hueRate = 1;
    let W = 0, H = 0, raf = 0, t = 0, last = 0, hidden = false, amb = 0.4, night = false, poll = 0;
    /* v8 M-01: the front TRAINS multiply flash frequency - at speed 16 with
       4 fronts several draws passed a fixed point above the 3 Hz
       photosensitive ceiling (AP2 measured 4.09 Hz). The pulse draws run
       on a clock whose rate caps at 8: worst case (w8: 0.09 c/s x 8 x 4
       fronts) = 2.88 Hz. Non-pulse draws keep the full dial range. */
    let tPulse = 0;
    const PULSE_T = new Set(['pulsegrid', 'annealrings', 'anneallattice', 'annealfront', 'emberanneal',
      'annealbloom', 'annealweave', 'crystalgrow', 'latticepulse', 'annealbreath', 'annealtide', 'annealsweep',
      'annealrain', 'kintsugi', 'latticetide', 'hexbloom', 'ringripple', 'annealbasin', 'hororain', 'honeyanneal', 'pseudolamp']);
    /* v9 H-06: Q1 (rot 0.03) and Q8 (ry 0.022) exceeded 0.2 rad/s at speed
       16. Same cure as the pulse clock: an accumulated clock whose rate
       caps at 6.6 (Q1 worst case 0.198 rad/s) - accumulation, never
       scaling t, so dial moves cause no phase jump. Shares the frame
       loop's clamped dt, so the clocks cannot desync (Sol check). */
    let tRot = 0;
    const ROT_T = new Set(['cubelattice', 'cubeorbit', 'latticegyre']);
    let motes = null;
    let hyc = null; /* lazy cache for the hyperbolic-honeycomb precomputes */
    /* hue-link state: eases toward the hovered element's family */
    let hueFam = null, hueMix = 0;
    const onHue = (e) => {
      /* off = also CLEAR any stale global target (Sol: a target set while
         on, then the switch flipped, must not revive on re-enable) */
      if (huelink !== 'on') { window.__cytoHueTarget = null; return; }
      const f = e.detail && e.detail.fam;
      if (f && HUEFAMS[f]) hueFam = f; /* keep the last family while fading out */
      window.__cytoHueTarget = f || null;
    };
    window.addEventListener('cyto-bghue', onHue);
    if (huelink !== 'on') window.__cytoHueTarget = null;
    const mixC = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    /* Maurits 2026-07-23 (the phone flicker): assigning canvas.width BLANKS
       the buffer, and mobile URL-bar animation fires resize storms - every
       event was a blank frame. The buffer now sizes from the element's own
       box (CSS 100lvh: constant during bar animation) and a same-size resize
       is a no-op, so scrolling can never clear the canvas. */
    const size = () => {
      const box = cv.getBoundingClientRect();
      const w = Math.max(1, Math.round(box.width || innerWidth));
      const h = Math.max(1, Math.round(box.height || innerHeight));
      const dpr = lite ? 1 : Math.min(devicePixelRatio || 1, 1.5);
      if (w === W && h === H && cv.width === (w * dpr | 0) && cv.height === (h * dpr | 0)) return;
      W = w; H = h;
      cv.width = w * dpr | 0; cv.height = h * dpr | 0; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const readEnv = () => {
      /* probe pin (2026-08-01): the circadian effect rewrites --amb on its
         ~15s tick, so a probe's one-shot setProperty pin silently dies
         mid-run - wash draws then measure at a different alpha register
         and temporal diffs swing 100x between runs. Probes set
         window.__cytoPinAmb for a deterministic ambient. */
      if (typeof window.__cytoPinAmb === 'number') { amb = window.__cytoPinAmb; }
      else {
        const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--amb'));
        if (!isNaN(v)) amb = v;
      }
      night = document.documentElement.getAttribute('data-carbon-theme') === 'night';
    };
    const PAL = () => {
      const dayA = [255, 106, 44], dayB = [255, 138, 69];
      const nightA = [122, 77, 255], nightB = [185, 163, 255];
      const base = night ? { a: nightA, b: nightB } : { a: dayA, b: dayB };
      if (hueMix > 0.005 && hueFam) {
        const tgt = HUEPALS[hueFam][night ? 'night' : 'day'];
        return { a: mixC(base.a, tgt.a, hueMix), b: mixC(base.b, tgt.b, hueMix) };
      }
      return base;
    };
    /* THEME PURITY (Maurits 2026-07-23): one hue family per theme - warm
       oranges by day, violets by night; no draw may mix both at once.
       HUE LINK (2026-07-26) blends toward the interaction family while
       keeping the theme's lightness register. */
    const FAM = () => {
      const L = !night && lumen > 0.01 ? lumen : 0;
      const base = night
        ? { deep: [96, 58, 220], mid: [140, 100, 255], soft: [185, 163, 255], pale: [214, 202, 255] }
        : {
          /* under lumen the day family runs hotter: strokes head toward
             white-orange so they sit ABOVE the shaded ground */
          deep: [214 + 20 * L, 78 + 30 * L, 16 + 20 * L],
          mid: [255, 118 + 40 * L, 44 + 46 * L],
          soft: [255, 160 + 40 * L, 92 + 70 * L],
          pale: [255, 208 + 30 * L, 156 + 70 * L],
        };
      if (hueMix > 0.005 && hueFam) {
        const tgt = HUEFAMS[hueFam][night ? 'night' : 'day'];
        return {
          deep: mixC(base.deep, tgt.deep, hueMix),
          mid: mixC(base.mid, tgt.mid, hueMix),
          soft: mixC(base.soft, tgt.soft, hueMix),
          pale: mixC(base.pale, tgt.pale, hueMix),
        };
      }
      return base;
    };
    const S = () => (0.55 + amb * 0.45) * intensity * (night ? 1 : 2.2);
    /* POS X/Y: every variant's primary anchor rides the position sliders -
       new draws use AX()/AY() directly; legacy anchored draws add DX()/DY() */
    const AX = () => W * posx;
    const AY = () => H * posy;
    const DX = () => (posx - 0.5) * W;
    const DY = () => (posy - 0.5) * H;
    const N = (base) => Math.max(1, Math.round(base * density * (mini ? 0.35 : lite ? 0.55 : 1)));
    /* R6c COVERAGE (Maurits): the pulse draws ran ONE front per cycle, so
       the screen sat mostly dark between pulses, and speeding the cycle up
       made the movement too fast. The cover dial decouples the two:
       - NF(): how many concurrent fronts ride the same loop (1..4), evenly
         phase-offset, so a front is almost always on screen at any speed;
       - covB(): a floor boost for base/settled marks, so the lattice stays
         populated between fronts. cover 0 = the old single-front look. */
    const NF = () => 1 + Math.round(cover * 3);
    /* v7 finding 10: the three cover positions must be identifiable at a
       glance - the base floor swings harder, and radial draws also
       EXTEND their reach with cover (occupied area, not just weight) */
    const covB = () => 1 + cover * 2.4;
    const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${Math.min(1, Math.max(0, a)).toFixed(3)})`;
    /* LUMEN (Maurits 2026-07-27): night backgrounds read as MADE OF LIGHT
       because marks are brighter than their surround. Day gets the same
       physics on demand: a local shade field buys luminance headroom
       (painted in draw()), glow cores go white-hot, and glows composite
       ADDITIVELY ('lighter') so overlaps accumulate like light, not paint.
       The lumen dial (0-1) scales the whole treatment; night is already
       luminous and ignores it. */
    const lum = () => (!night && lumen > 0.01 ? lumen : 0);
    const toWhite = (c, k) => [c[0] + (255 - c[0]) * k, c[1] + (255 - c[1]) * k, c[2] + (255 - c[2]) * k];
    const glow = (x, y, r, col, a) => {
      const rr = r * glo;
      if (rr <= 0) return;
      const L = lum();
      /* R6c lite fix (Maurits: "some variants show only a partial glow"):
         the flat disc replaced EVERY gradient, so the big ambient washes
         rendered as hard-edged pastel circles. Small dot glows keep the
         cheap disc (they are the thousands-per-frame case); the few large
         washes get the real gradient - that is where the look lives. */
      if (lite && rr < 48) { /* flat disc instead of a radial gradient */
        ctx.fillStyle = rgba(L ? toWhite(col, 0.35 * L) : col, Math.min(1, a * 0.6));
        ctx.beginPath(); ctx.arc(x, y, rr * 0.66, 0, 6.2832); ctx.fill();
        return;
      }
      const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
      if (L) {
        g.addColorStop(0, rgba(toWhite(col, 0.55 + 0.35 * L), Math.min(1, a * (1 + 0.4 * L))));
        g.addColorStop(0.32, rgba(col, a * 0.85));
        g.addColorStop(1, rgba(col, 0));
        const prev = ctx.globalCompositeOperation;
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
        ctx.globalCompositeOperation = prev;
        return;
      }
      g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    };
    /* CENTER/ambience glow (Maurits R4): the soft anchor blob most draws
       paint is now on its OWN dial - it ignores glo entirely and reaches a
       true zero, so the animated glowing parts and the center wash are
       finally separate controls. */
    const CG = (x, y, r, col, a) => {
      if (cglow <= 0.01) return;
      const rr = r * (0.55 + 0.45 * cglow);
      if (rr <= 0) return;
      /* R6c: the center wash is one or two calls per frame - the lite
         flat-disc shortcut here bought nothing and looked like a sticker */
      const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
      g.addColorStop(0, rgba(col, Math.min(1, a * Math.min(cglow, 2))));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    };
    function ringSet(tt, cx, cy, n, r0, step, colA, colB, alpha, arcFrac, dir) {
      /* liveness 2026-08-01: the rotation term sits AT the 0.2 rad/s cap, so
         the halos animate by NON-angular means - a staggered radial breath
         (rings swell in sequence) + an outward luminance ripple
         (0.06 rad/unit = 0.15 Hz at dial 16, far under the flash law) */
      for (let i = 0; i < n; i++) {
        const breathe = Math.sin(tt * 0.05 + i * 0.9);
        const ripple = 0.5 + 0.5 * Math.sin(tt * 0.09 - i * 0.9);
        /* v11 M-02: deeper swing - the 08-01 ripple measured 0.045 luminance
           range on a sparse grid (fails the unmistakable-in-10s bar) */
        const alpha2 = alpha * (0.3 + 1.3 * ripple);
        const r = (r0 + i * step) * scale + breathe * Math.min(step * 0.35, 9) * scale;
        const rot = dir * tt * (0.012 - i * 0.008 / Math.max(1, n)) + i * 2.1;
        const arc = Math.PI * (arcFrac + (i % 3) * 0.08);
        const col = i % 2 ? colB : colA;
        const lw = (1 + (i % 3) * 0.5) * Math.min(2, scale);
        ctx.lineWidth = lw;
        if (ctx.createConicGradient) {
          const g = ctx.createConicGradient(rot, cx, cy);
          g.addColorStop(0, rgba(col, 0));
          g.addColorStop(0.22, rgba(col, alpha2));
          g.addColorStop(0.5, rgba(col, alpha2 * 0.2));
          g.addColorStop(1, rgba(col, 0));
          ctx.strokeStyle = g;
        } else ctx.strokeStyle = rgba(col, alpha2 * 0.5);
        ctx.beginPath(); ctx.arc(cx, cy, r, rot, rot + arc); ctx.stroke();
        ctx.lineWidth = lw * 7 * glo; ctx.globalAlpha = 0.16;
        ctx.beginPath(); ctx.arc(cx, cy, r, rot, rot + arc); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      /* v11 M-02 round 2: thin arcs slip between sample points and read
         static at area level (h1/h4/h5 measured 0-1 active grid points).
         The family gets AREA presence: a breathing bloom filling the ring
         annulus (big soft luminance swing - the metric humans actually see)
         plus a glowing radial crest climbing the set. Both non-angular. */
      {
        const Rset = (r0 + n * step) * scale;
        const bloom2 = 0.5 + 0.5 * Math.sin(tt * 0.35); /* 18s period - a 57s breath can present a near-zero derivative to any 10s watch (phase luck; h5 measured 0.025 at peak while h1 hit 0.76 mid-slope) */
        /* corner halos (h1/h5) put the ring center at the canvas edge - the
           bloom's bright core must stay ON canvas or the breath is invisible */
        const bx2 = Math.min(W * 0.86, Math.max(W * 0.14, cx));
        const by2 = Math.min(H * 0.86, Math.max(H * 0.14, cy));
        const g2 = ctx.createRadialGradient(bx2, by2, 0, bx2, by2, Rset * 1.05);
        g2.addColorStop(0, `rgba(${colA[0]},${colA[1]},${colA[2]},${(0.16 * bloom2).toFixed(3)})`);
        g2.addColorStop(0.7, `rgba(${colB[0]},${colB[1]},${colB[2]},${(0.09 * bloom2).toFixed(3)})`);
        g2.addColorStop(1, `rgba(${colB[0]},${colB[1]},${colB[2]},0)`);
        ctx.fillStyle = g2;
        ctx.fillRect(bx2 - Rset * 1.05, by2 - Rset * 1.05, Rset * 2.1, Rset * 2.1);
        const p = (tt * 0.09) % 1; /* 11s climb */
        const rr = (r0 + p * n * step) * scale;
        const th2 = 1.9 + 0.4 * Math.sin(tt * 0.05);
        const gx = cx + rr * Math.cos(th2), gy = cy + rr * Math.sin(th2);
        const fadeC = Math.sin(3.1416 * p);
        if (fadeC > 0.02) {
          const gA = Math.min(1, alpha * 2.8 * fadeC);
          const g3 = ctx.createRadialGradient(gx, gy, 0, gx, gy, 16 * glo);
          g3.addColorStop(0, `rgba(255,255,255,${(gA * 0.9).toFixed(3)})`);
          g3.addColorStop(0.35, `rgba(${colA[0]},${colA[1]},${colA[2]},${(gA * 0.7).toFixed(3)})`);
          g3.addColorStop(1, `rgba(${colA[0]},${colA[1]},${colA[2]},0)`);
          ctx.fillStyle = g3;
          ctx.fillRect(gx - 16 * glo, gy - 16 * glo, 32 * glo, 32 * glo);
        }
      }
    }

    const DRAW = {
      off() {},
      /* liveness 2026-08-01: shared rising-ember motes - small BRIGHT
         discrete movers; the sun/hearth family read as static because its
         only motion was micro-drift on giant soft washes */
      /* corner variant: embers drift DOWN-AND-IN from an edge anchor so the
         motion lives on-canvas (the upward version exits immediately) */
      embersDown(tt, ex, ey, n2, P) {
        for (let i = 0; i < n2; i += 1) {
          const seed = Math.sin(i * 91.7 + ex) * 43758.5453;
          const h1 = seed - Math.floor(seed);
          const fall = ((tt * 0.03 * (0.7 + 0.6 * h1)) + h1) % 1;
          const x = ex - fall * W * 0.34 * (0.4 + 0.6 * h1) + Math.sin(tt * 0.06 + i * 2.1) * 10;
          const y = ey + fall * H * 0.5;
          const a = Math.sin(3.1416 * Math.min(1, fall * 1.2)) * (0.55 + 0.45 * Math.sin(tt * 0.09 + i * 1.7));
          glow(x, y, 3 + 2.6 * (1 - fall), fall > 0.55 ? P.b : P.a, 0.3 * S() * Math.max(0, a));
        }
      },
      embers(tt, ex, ey, n2, P) {
        for (let i = 0; i < n2; i += 1) {
          const seed = Math.sin(i * 73.1 + ex) * 43758.5453;
          const h1 = seed - Math.floor(seed);
          const rise = ((tt * 0.02 * (0.7 + 0.6 * h1)) + h1) % 1;
          const x = ex + (h1 - 0.5) * W * 0.16 + Math.sin(tt * 0.06 + i * 2.1) * 14 * (1 - rise);
          const y = ey - rise * H * 0.42;
          const a = Math.sin(3.1416 * Math.min(1, rise * 1.2)) * (0.55 + 0.45 * Math.sin(tt * 0.09 + i * 1.7));
          glow(x, y, 2 + 2.5 * (1 - rise), rise > 0.55 ? P.b : P.a, 0.24 * S() * Math.max(0, a));
        }
      },
      slowsun(tt) {
        const P = PAL(), s = S(), R = Math.max(W, H) * scale;
        ctx.save(); ctx.translate(DX(), DY());
        const d1 = tt * 0.008, d2 = tt * 0.011;
        const k = comp.kind;
        /* slider audit 2026-07-24: density adds satellite embers around the
           composition (was the one dead dial on the slow suns) */
        const extra = Math.min(9, N(1) - 1);
        for (let e = 0; e < extra; e += 1) {
          const a = e * 2.39996 + tt * 0.006;
          glow(W * (0.5 + 0.38 * Math.cos(a)), H * (0.5 + 0.38 * Math.sin(a)), R * 0.14, e % 2 ? P.b : P.a, 0.05 * s);
        }
        if (k === 'overhead') {
          glow(W * (0.5 + 0.04 * Math.sin(d1)), H * -0.12, R * 0.75, P.a, 0.2 * s * (1 + 0.16 * Math.sin(tt * 0.045)));
          CG(W * 0.88, H * 0.92, R * 0.4, P.b, 0.08 * s);
          /* liveness (honest-pin round): light motes FALL from the overhead
             sun - the only motion was wash micro-drift */
          for (let i = 0; i < 7; i += 1) {
            const seed = Math.sin(i * 41.3) * 43758.5453;
            const h1 = seed - Math.floor(seed);
            const fall = ((tt * 0.022 * (0.7 + 0.5 * h1)) + h1) % 1;
            const a = Math.sin(3.1416 * Math.min(1, fall * 1.2)) * (0.5 + 0.5 * Math.sin(tt * 0.08 + i * 2.3));
            glow(W * (0.28 + 0.44 * h1) + Math.sin(tt * 0.05 + i) * 12, H * (0.02 + fall * 0.5), 2 + 2 * (1 - fall), i % 2 ? P.b : P.a, 0.22 * s * Math.max(0, a));
          }
        } else if (k === 'moonrise') {
          glow(W * (0.16 + 0.04 * Math.cos(d2)), H * 0.9, R * 0.55, P.a, 0.15 * s * (1 + 0.16 * Math.sin(tt * 0.05)));
          CG(W * 0.85, H * 0.08, R * 0.3, P.b, 0.06 * s);
          DRAW.embers(tt, W * 0.16, H * 0.9, 6, P);
        } else if (k === 'instrument') {
          /* slider audit 2026-07-24: the twin instruments were fully static -
             speed did nothing. They breathe in counterphase now. */
          glow(W * (0.3 + 0.015 * Math.sin(d1)), H * 0.2, R * 0.26, P.a, 0.14 * s * (1 + 0.35 * Math.sin(tt * 0.05)));
          glow(W * (0.74 + 0.015 * Math.cos(d2)), H * 0.66, R * 0.24, P.b, 0.11 * s * (1 - 0.35 * Math.sin(tt * 0.05)));
          CG(W * 0.52, H * 0.43, R * 0.6, P.a, 0.05 * s);
          /* liveness: the two lights EXCHANGE - motes travel between the
             twin instruments both ways ("two lights, one rhythm"); sized
             and paced to be unmistakable (327px round-1 catch) */
          for (const dir2 of [0, 0.33, 0.66]) {
            const u = ((tt * 0.035) + dir2) % 1;
            const uu = dir2 > 0.5 ? 1 - u : u;
            const bx = W * (0.3 + 0.44 * uu), by = H * (0.2 + 0.46 * uu) - Math.sin(3.1416 * uu) * H * 0.1;
            glow(bx, by, 5, dir2 > 0.5 ? P.b : P.a, 0.3 * s * Math.sin(3.1416 * Math.min(1, u * 1.08)));
            glow(bx, by, 2.2, P.a, 0.34 * s * Math.sin(3.1416 * Math.min(1, u * 1.08)));
          }
        } else if (k === 'hearth') {
          glow(W * 0.5, H * (0.34 + 0.03 * Math.sin(d1)), R * 0.62, P.a, 0.15 * s * (1 + 0.16 * Math.sin(tt * 0.055)));
          DRAW.embers(tt, W * 0.5, H * 0.6, 8, P);
        } else if (k === 'corner') {
          glow(W * (0.88 + 0.04 * Math.sin(d1)), H * 0.04, R * 0.5, P.a, 0.12 * s * (1 + 0.16 * Math.sin(tt * 0.09)));
          /* liveness round 3: the corner sun SEARCHES the room - one soft
             beam sweeping +-0.15 rad (0.0032 rad/s at dial 1, 0.05 at 16 -
             far under the 0.2 cap); a long thin mover carries thousands of
             px per frame where embers alone carried ~600 per gap */
          {
            const bx0 = W * 0.88, by0 = H * 0.05;
            const ang = 2.38 + 0.15 * Math.sin(tt * 0.09); /* v11 M-02: 0.021 = 300s period, invisible in a 10s watch; 70s period reads (max 0.0135 rad/s at dial 1, 0.216... capped visually small; still far under 0.2 rad/s at dial 1 - dial 16 rides the same sin amplitude) */
            const len = Math.max(W, H) * 0.78;
            const ex2 = bx0 + Math.cos(ang) * len, ey2 = by0 + Math.sin(ang) * len;
            const bg2 = ctx.createLinearGradient(bx0, by0, ex2, ey2);
            bg2.addColorStop(0, rgba(P.a, 0.16 * s));
            bg2.addColorStop(0.6, rgba(P.b, 0.07 * s));
            bg2.addColorStop(1, rgba(P.b, 0));
            ctx.save();
            ctx.strokeStyle = bg2;
            ctx.lineCap = 'round';
            ctx.lineWidth = 30 * Math.min(2, scale);
            ctx.beginPath(); ctx.moveTo(bx0, by0); ctx.lineTo(ex2, ey2); ctx.stroke();
            ctx.lineWidth = 68 * Math.min(2, scale);
            ctx.globalAlpha = 0.35;
            ctx.beginPath(); ctx.moveTo(bx0, by0); ctx.lineTo(ex2, ey2); ctx.stroke();
            ctx.restore();
          }
          DRAW.embersDown(tt, W * 0.86, H * 0.1, 10, P); /* corner sun sheds INTO the page - upward embers left the canvas instantly */
        } else { /* meeting */
          glow(W * (0.84 + 0.05 * Math.sin(d1)), H * (0.06 + 0.06 * Math.cos(d1 * 0.8)), R * 0.55, P.a, 0.16 * s * (1 + 0.12 * Math.sin(tt * 0.045)));
          CG(W * (0.1 + 0.05 * Math.cos(d2)), H * (0.82 + 0.05 * Math.sin(d2 * 0.9)), R * 0.48, P.b, 0.11 * s * (1 + 0.12 * Math.cos(tt * 0.05)));
          CG(W * (0.42 + 0.07 * Math.sin(d1 * 0.6 + 2)), H * (0.4 + 0.05 * Math.cos(d2 * 0.7)), R * 0.36, P.a, 0.06 * s);
        }
        ctx.restore();
      },
      halo(tt) {
        const P = PAL(), s = S(), R = Math.max(W, H);
        const cx = W * comp.cx + DX(), cy = H * comp.cy + DY();
        const n = N(comp.n);
        CG(cx, cy, R * 0.45 * scale, P.a, 0.12 * s);
        if (comp.tight) ringSet(tt, cx, cy, n, R * 0.12, R * 0.5 / n, P.a, P.b, 0.1 * s, comp.arc, comp.dir);
        else if (comp.mandala) ringSet(tt, cx, cy, n, R * 0.14, R * 0.4 / n, P.a, P.b, 0.12 * s, comp.arc, comp.dir);
        else ringSet(tt, cx, cy, n, R * 0.28, R * 0.85 / n, P.a, P.b, 0.14 * s, comp.arc, comp.dir);
        if (comp.second) {
          const s2 = comp.second;
          ringSet(tt, W * s2.cx, H * s2.cy, Math.max(1, N(s2.n)), R * 0.22, R * 0.5 / Math.max(1, s2.n), P.b, P.a, 0.07 * s, 0.4, s2.dir);
        }
        if (comp.caged) {
          /* the mesh-caged sun: fine straight chords over the ring system */
          ctx.lineWidth = 0.75;
          for (let i = 0; i < 7; i++) {
            const a1 = tt * 0.006 + i * 0.9, r1 = R * 0.34 * scale;
            ctx.strokeStyle = rgba(P.b, 0.05 * s);
            ctx.beginPath();
            ctx.moveTo(cx + r1 * Math.cos(a1), cy + r1 * Math.sin(a1));
            ctx.lineTo(cx + r1 * Math.cos(a1 + 2.4), cy + r1 * Math.sin(a1 + 2.4));
            ctx.stroke();
          }
        }
      },
      glowfx(tt) {
        const P = PAL(), s = S(), R = Math.max(W, H) * scale;
        const br = 1 + 0.1 * Math.sin(tt * 0.045);
        CG(W * comp.x + DX(), H * comp.y + DY(), R * 0.6 * br, P.a, 0.15 * s);
        CG(W * comp.x, H * comp.y, R * 0.28 * br, P.b, 0.1 * s);
        CG(W * (1 - comp.x * 0.8), H * (1 - comp.y * 0.6), R * 0.34, P.b, 0.06 * s);
      },
      constellation(tt) {
        const P = PAL(), s = S();
        const n = Math.min(140, Math.max(6, Math.round(comp.base * density)));
        /* slider audit 2026-07-24: the whole sky rides the position dials */
        ctx.save(); ctx.translate(DX(), DY());
        CG(W * 0.8, H * 0.1, Math.max(W, H) * 0.4 * scale, P.a, 0.09 * s);
        if (!motes || motes.length !== n) motes = Array.from({ length: n }, (_, i) => ({
          x: (i * 0.618) % 1, y: (i * 0.412) % 1, ph: i * 2.3 }));
        const pos = motes.map((st) => ({
          x: (st.x + 0.015 * Math.sin(tt * 0.03 + st.ph)) * W,
          y: (st.y + 0.015 * Math.cos(tt * 0.026 + st.ph)) * H, ph: st.ph }));
        const maxD = 170 * scale;
        for (let i = 0; i < pos.length; i++) {
          for (let j = i + 1; j < pos.length; j++) {
            const dx = pos[i].x - pos[j].x, dy = pos[i].y - pos[j].y, d = Math.hypot(dx, dy);
            if (d < maxD) {
              ctx.strokeStyle = rgba(P.a, 0.1 * s * (1 - d / maxD));
              ctx.lineWidth = 1;
              ctx.beginPath(); ctx.moveTo(pos[i].x, pos[i].y); ctx.lineTo(pos[j].x, pos[j].y); ctx.stroke();
            }
          }
        }
        for (const p of pos) {
          const tw = 0.6 + 0.4 * Math.sin(tt * 0.14 + p.ph);
          glow(p.x, p.y, 9 * scale, P.b, 0.3 * s * tw);
        }
        ctx.restore();
      },
      orbits(tt) {
        const P = PAL(), s = S(), R = Math.min(W, H) * scale;
        const cx = W * comp.x, cy = H * comp.y, n = Math.max(1, Math.round(comp.n * density));
        CG(cx, cy, R * 0.3, P.a, 0.14 * s);
        for (let i = 0; i < n; i++) {
          const a = R * (0.22 + i * 0.15), b = a * (0.38 + 0.12 * (i % 2)), tilt = comp.t0 + i * 0.45;
          ctx.strokeStyle = rgba(P.b, 0.055 * s);
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(cx, cy, a, b, tilt, 0, Math.PI * 2); ctx.stroke();
          const th = tt * (0.011 - i * 0.0018) + i * 2.4;
          const ct = Math.cos(tilt), st = Math.sin(tilt);
          const ex = a * Math.cos(th), ey = b * Math.sin(th);
          glow(cx + ex * ct - ey * st, cy + ex * st + ey * ct, (10 + i * 3) * scale, i % 2 ? P.b : P.a, 0.3 * s);
        }
      },
      horizon(tt) {
        const P = PAL(), s = S(), R = Math.min(W, H) * scale;
        const yb = H * comp.band;
        const g = ctx.createLinearGradient(0, yb - H * 0.2, 0, yb + H * 0.14);
        g.addColorStop(0, rgba(P.a, 0));
        g.addColorStop(0.62, rgba(P.a, (comp.thin ? 0.05 : 0.09) * s));
        g.addColorStop(0.68, rgba(P.b, (comp.thin ? 0.08 : 0.11) * s));
        g.addColorStop(1, rgba(P.b, 0));
        ctx.fillStyle = g;
        ctx.fillRect(0, yb - H * 0.2, W, H * 0.34);
        ctx.strokeStyle = rgba(P.b, (comp.thin ? 0.2 : 0.12) * s);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, yb); ctx.lineTo(W, yb); ctx.stroke();
        const dx = W * (comp.disc + 0.12 * Math.sin(tt * 0.008));
        const dy = yb - H * (0.1 + 0.04 * Math.sin(tt * 0.011));
        glow(dx, dy, R * (comp.moon ? 0.22 : 0.34), comp.moon ? P.b : P.a, 0.16 * s);
        if (comp.thin) {
          ctx.strokeStyle = rgba(P.b, 0.14 * s);
          for (let x = 0; x < W; x += 90 * scale) {
            ctx.beginPath(); ctx.moveTo(x, yb - 5); ctx.lineTo(x, yb + 5); ctx.stroke();
          }
        }
      },
      dust(tt) {
        const P = PAL(), s = S();
        const n = Math.min(220, N(comp.n));
        /* slider audit 2026-07-24: the column + its source glow ride position */
        ctx.save(); ctx.translate(DX(), DY());
        CG(W * 0.85, H * 0.08, Math.max(W, H) * 0.35 * scale, P.a, 0.08 * s);
        if (!motes || motes.length !== n) motes = Array.from({ length: n }, (_, i) => ({
          x: (i * 0.618) % 1, y: (i * 0.437) % 1, ph: i * 2.1, r: 3 + (i % 5) * 2 }));
        for (const m of motes) {
          const x = (m.x + 0.02 * Math.sin(tt * 0.02 + m.ph)) * W;
          const y = ((m.y - tt * 0.0022 * (0.6 + 0.4 * Math.sin(m.ph)) % 1) % 1 + 1) % 1 * H;
          const tw = 0.55 + 0.45 * Math.sin(tt * 0.1 + m.ph);
          glow(x, y, m.r * scale, m.r > 7 ? P.b : P.a, 0.24 * s * tw);
        }
        ctx.restore();
      },
      /* M1 - the luminous parametric MESH MEMBRANE (the brand wireframe art):
         one warped grid sheet drifting, orange->violet across its width */
      mesh(tt) {
        const s = S(), F = FAM();
        const rows = Math.min(40, N(comp.rows));
        const dayL = F.mid, dayR = F.pale;
        for (let i = 0; i < rows; i++) {
          const f = (i + 0.5) / rows;
          ctx.beginPath();
          for (let x = -30; x <= W + 30; x += 26) {
            const warp = Math.sin(x * 0.0022 + tt * 0.03 + i * 0.42) * H * 0.06 * comp.amp * scale
              + Math.sin(x * 0.0045 - tt * 0.02 + i * 0.2) * H * 0.025 * comp.amp * scale;
            const y = H * (0.18 + 0.62 * f) + warp;
            if (x <= -30) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          const grad = ctx.createLinearGradient(0, 0, W, 0);
          grad.addColorStop(0, rgba(dayL, 0.1 * s));
          grad.addColorStop(1, rgba(dayR, 0.1 * s));
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.lineWidth = 5 * glo; ctx.globalAlpha = 0.16; ctx.stroke(); ctx.globalAlpha = 1;
        }
        /* cross threads: sparse verticals following the warp */
        for (let j = 0; j <= 10; j++) {
          const x = W * j / 10;
          ctx.beginPath();
          for (let i = 0; i <= rows; i++) {
            const f = i / rows;
            const warp = Math.sin(x * 0.0022 + tt * 0.03 + (i - 0.5) * 0.42) * H * 0.06 * comp.amp * scale;
            const y = H * (0.18 + 0.62 * f) + warp;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          const mixc = j / 10;
          const col = dayL.map((v, k) => Math.round(v + (dayR[k] - v) * mixc));
          ctx.strokeStyle = rgba(col, 0.07 * s);
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      },
      /* M2 - the PARTICLE MERIDIAN (DryDesert): an orange swarm and a violet
         swarm facing each other across a glowing seam */
      meridian(tt) {
        const s = S(), F = FAM();
        const orange = F.mid, violet = F.pale; /* deep vs pale of ONE family */
        const n = Math.min(300, N(comp.n));
        /* slider audit 2026-07-24: the seam + both swarms ride position */
        ctx.save(); ctx.translate(DX(), DY());
        if (!motes || motes.length !== n) motes = Array.from({ length: n }, (_, i) => ({
          x: (i * 0.618) % 1, y: (i * 0.412) % 1, ph: i * 2.3 }));
        CG(W * 0.5, H * 0.46, Math.max(W, H) * 0.2 * scale, F.soft, 0.12 * s);
        ctx.strokeStyle = rgba(F.pale, 0.1 * s);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(W * 0.5, H * 0.08); ctx.lineTo(W * 0.5, H * 0.9); ctx.stroke();
        for (let i = 0; i < motes.length; i++) {
          const m = motes[i];
          const side = i % 2 ? 1 : -1; /* -1 = orange left, 1 = violet right */
          const bx = 0.5 + side * (0.08 + 0.36 * m.x);
          const x = (bx + 0.02 * Math.sin(tt * 0.025 + m.ph)) * W;
          const y = (0.12 + 0.72 * m.y + 0.02 * Math.cos(tt * 0.02 + m.ph)) * H;
          const tw = 0.5 + 0.5 * Math.sin(tt * 0.12 + m.ph);
          glow(x, y, (4 + (i % 4) * 3) * scale, side < 0 ? orange : violet, 0.26 * s * tw);
        }
        ctx.restore();
      },
      /* M3 - the PERSPECTIVE GRID with a glowing horizon (DryDesert) */
      gridhorizon(tt) {
        const s = S(), F = FAM();
        const yb = H * comp.band;
        const vx = W * 0.5;
        const orange = F.mid, violet = F.soft;
        glow(vx, yb, Math.max(W, H) * 0.3 * scale, F.soft, 0.14 * s);
        ctx.lineWidth = 1;
        /* radial floor lines from the vanishing point */
        for (let i = -8; i <= 8; i++) {
          const drift = Math.sin(tt * 0.01) * 0.4;
          const xEnd = vx + (i + drift) * W * 0.16;
          const col = i < 0 ? orange : violet;
          ctx.strokeStyle = rgba(col, 0.07 * s);
          ctx.beginPath(); ctx.moveTo(vx, yb); ctx.lineTo(xEnd, H + 10); ctx.stroke();
        }
        /* horizontal scan lines, exponentially spaced */
        for (let j = 1; j <= 8; j++) {
          const f = j / 8;
          const y = yb + (H - yb) * f * f;
          ctx.strokeStyle = rgba(j % 2 ? violet : orange, 0.06 * s);
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }
        ctx.strokeStyle = rgba(F.pale, 0.16 * s);
        ctx.beginPath(); ctx.moveTo(0, yb); ctx.lineTo(W, yb); ctx.stroke();
      },
      /* M4 - PASTEL BIOMORPH (the day-hero softness): huge soft organic
         blobs of warm cream and lavender, barely drifting */
      biomorph(tt) {
        const s = S(), F = FAM();
        const cream = F.pale, lav = F.soft, blush = F.mid;
        const n = Math.min(24, N(comp.n));
        for (let i = 0; i < n; i++) {
          const ph = i * 2.1;
          const x = (0.15 + (i * 0.618) % 0.7 + 0.03 * Math.sin(tt * 0.012 + ph)) * W;
          const y = (0.15 + (i * 0.41) % 0.66 + 0.03 * Math.cos(tt * 0.01 + ph)) * H;
          const col = i % 3 === 0 ? cream : i % 3 === 1 ? lav : blush;
          glow(x, y, Math.max(W, H) * (0.22 + (i % 3) * 0.08) * scale, col, 0.1 * s);
        }
      },
      /* ============ 2026-07-24 art-sourced set (see ActualArtInspiration/,
         DryDesert/, EarlyHyperbolic*) ============ */

      /* N1 - 3D GRID FLOOR: one-point-perspective square floor + horizon
         glow + a low sun disc, drifting slowly forward (DryDesert) */
      g3dfloor(tt) {
        const s = S(), F = FAM();
        const hy = AY() * 0.9 + H * 0.05; /* horizon rides posY */
        const vx = AX();
        glow(vx, hy, Math.max(W, H) * 0.38 * scale, F.mid, 0.16 * s);
        ctx.fillStyle = rgba(F.soft, 0.10 * s);
        ctx.beginPath(); ctx.arc(vx, hy - H * 0.055, H * 0.052 * scale, 0, 6.2832); ctx.fill();
        glow(vx, hy - H * 0.055, H * 0.16 * scale, F.pale, 0.2 * s);
        ctx.lineWidth = 1;
        for (let i = -14; i <= 14; i += 1) { /* radial floor lines */
          ctx.strokeStyle = rgba(F.mid, (Math.abs(i) % 4 === 0 ? 0.10 : 0.05) * s);
          ctx.beginPath(); ctx.moveTo(vx, hy);
          ctx.lineTo(vx + i * W * 0.135, H + 12); ctx.stroke();
        }
        const drift = (tt * 5) % 1; /* forward motion: rows stream toward the eye */
        for (let j = 0; j < 15; j += 1) {
          const f = (j + drift) / 15;
          const y = hy + (H - hy) * f * f;
          ctx.strokeStyle = rgba(F.soft, 0.085 * s * (0.25 + 0.75 * f));
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }
        ctx.strokeStyle = rgba(F.pale, 0.2 * s);
        ctx.beginPath(); ctx.moveTo(0, hy); ctx.lineTo(W, hy); ctx.stroke();
        CG(vx, hy, Math.max(W, H) * 0.24 * scale, F.mid, 0.07 * s);
      },
      /* N2 - 3D GRID ROOM: floor AND ceiling planes converging on the
         vanishing point, gentle parallax sway (the grid-room art) */
      g3droom(tt) {
        const s = S(), F = FAM();
        const vx = AX() + Math.sin(tt * 0.02) * W * 0.012;
        const vy = AY();
        ctx.lineWidth = 1;
        const plane = (yEdge, sign) => {
          for (let j = 1; j <= 10; j += 1) {
            const f = j / 10;
            const y = vy + (yEdge - vy) * f * f;
            ctx.strokeStyle = rgba(F.soft, 0.075 * s * (0.3 + 0.7 * f));
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
          }
          for (let i = -12; i <= 12; i += 1) {
            ctx.strokeStyle = rgba(F.mid, (i % 4 === 0 ? 0.085 : 0.045) * s);
            ctx.beginPath(); ctx.moveTo(vx, vy);
            ctx.lineTo(vx + i * W * 0.16, yEdge + sign * 12); ctx.stroke();
          }
        };
        plane(H * 1.02, 1);   /* floor */
        plane(-H * 0.02, -1); /* ceiling */
        glow(vx, vy, Math.max(W, H) * 0.3 * scale, F.mid, 0.13 * s);
      },
      /* N3 - 3D GRID TUNNEL: receding square frames, slow zoom drift with
         re-spawning rings (depth fog) */
      g3dtunnel(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const RINGS = 14;
        const zdrift = (tt * 0.16) % 1;
        ctx.lineWidth = 1;
        const corner = [];
        for (let j = 0; j < RINGS; j += 1) {
          const z = ((j + zdrift) / RINGS);
          const k = Math.pow(z, 2.1); /* perspective compression */
          const wHalf = W * 0.62 * k * scale + 8;
          const hHalf = H * 0.62 * k * scale + 8;
          const a = 0.11 * s * z;
          ctx.strokeStyle = rgba(j % 3 === 0 ? F.mid : F.soft, a);
          ctx.strokeRect(cx - wHalf, cy - hHalf, wHalf * 2, hHalf * 2);
          corner.push([wHalf, hHalf, a]);
        }
        ctx.strokeStyle = rgba(F.soft, 0.05 * s);
        const last = corner[corner.length - 1];
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
          ctx.beginPath(); ctx.moveTo(cx, cy);
          ctx.lineTo(cx + sx * last[0], cy + sy * last[1]); ctx.stroke();
        });
        CG(cx, cy, Math.max(W, H) * 0.18 * scale, F.pale, 0.14 * s);
      },
      /* N4 - 3D WAVE SHEET: a perspective quad grid whose height follows a
         travelling wave - the "surface plot" from the futuristic-grid art */
      g3dwave(tt) {
        const s = S(), F = FAM();
        const rowsN = 16, colsN = 26;
        const oy = AY() + H * 0.12;
        const pt = (i, j) => {
          const u = i / colsN - 0.5;
          const v = j / rowsN;
          const persp = 0.32 + 0.68 * v;
          const wave = Math.sin(u * 7 + tt * 0.5 + v * 3) * 26 * scale * (0.4 + 0.6 * v)
            + Math.sin(u * 3 - tt * 0.3) * 14 * scale * v;
          return [AX() + u * W * 1.5 * persp, oy + (v - 0.55) * H * 0.66 - wave];
        };
        ctx.lineWidth = 1;
        for (let j = 0; j <= rowsN; j += 1) {
          ctx.strokeStyle = rgba(j % 4 === 0 ? F.mid : F.soft, (0.045 + 0.055 * (j / rowsN)) * s);
          ctx.beginPath();
          for (let i = 0; i <= colsN; i += 1) { const [x, y] = pt(i, j); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
          ctx.stroke();
        }
        for (let i = 0; i <= colsN; i += 2) {
          ctx.strokeStyle = rgba(F.soft, 0.04 * s);
          ctx.beginPath();
          for (let j = 0; j <= rowsN; j += 1) { const [x, y] = pt(i, j); if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
          ctx.stroke();
        }
      },
      /* N5 - HYPERBOLIC FLOW: a TRUE Mobius isometry animates the Poincare
         disk - geodesic diameters + equidistant circles stream through the
         map, cells compress into the rim and re-emerge: the "moving,
         re-tessellating hyperbolic structure" ask */
      hypflow(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const R = Math.min(W, H) * 0.62 * scale;
        /* the isometry: a(t) wanders inside the disk */
        const ar = 0.42 * Math.sin(tt * 0.045);
        const aa = tt * 0.03;
        const a = [ar * Math.cos(aa), ar * Math.sin(aa)];
        const mob = (z) => { /* (z + a) / (1 + conj(a) z) */
          const num = [z[0] + a[0], z[1] + a[1]];
          const den = [1 + a[0] * z[0] + a[1] * z[1], a[0] * z[1] - a[1] * z[0]];
          const d2 = den[0] * den[0] + den[1] * den[1];
          return [(num[0] * den[0] + num[1] * den[1]) / d2, (num[1] * den[0] - num[0] * den[1]) / d2];
        };
        const draw = (pts, col, alpha) => {
          ctx.strokeStyle = rgba(col, alpha);
          ctx.beginPath();
          for (let i = 0; i < pts.length; i += 1) {
            const z = mob(pts[i]);
            const x = cx + z[0] * R, y = cy + z[1] * R;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        };
        ctx.lineWidth = 1;
        const DIAM = Math.max(6, Math.min(14, N(9)));
        for (let k = 0; k < DIAM; k += 1) { /* geodesic diameters */
          const th = (k / DIAM) * Math.PI;
          const pts = [];
          for (let q = -20; q <= 20; q += 1) {
            const r = Math.tanh(q * 0.11);
            pts.push([r * Math.cos(th), r * Math.sin(th)]);
          }
          draw(pts, k % 3 === 0 ? F.mid : F.soft, 0.085 * s);
        }
        for (let c = 1; c <= 7; c += 1) { /* hyperbolic circles, denser at rim */
          const r = Math.tanh(c * 0.42);
          const pts = [];
          for (let q = 0; q <= 60; q += 1) {
            const th = (q / 60) * Math.PI * 2;
            pts.push([r * Math.cos(th), r * Math.sin(th)]);
          }
          draw(pts, c % 2 ? F.soft : F.pale, 0.075 * s);
        }
        ctx.strokeStyle = rgba(F.mid, 0.14 * s);
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.stroke();
        CG(cx, cy, R * 0.5, F.mid, 0.05 * s);
      },
      /* N6 - HYPERBOLIC HORN: a tractrix-revolution wireframe (the membrane
         horn from the day-hero art), slowly turning far under the motion law */
      hyphorn(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const rot = tt * 0.05;
        const Rr = Math.min(W, H) * 0.5 * scale;
        const proj = (u, v) => {
          /* u along the horn axis, v around it */
          const rad = 1.1 / Math.cosh(u);           /* tractrix radius */
          const px = u * 0.42;
          const x3 = rad * Math.cos(v + rot), y3 = rad * Math.sin(v + rot);
          /* tilted axonometric projection */
          return [cx + (px * 0.86 - x3 * 0.5) * Rr, cy + (x3 * 0.28 + px * 0.3 + -y3 * 0.62) * Rr * -1 + Rr * 0.05];
        };
        ctx.lineWidth = 1;
        for (let ui = 0; ui <= 14; ui += 1) { /* rings */
          const u = -1.2 + ui * 0.34;
          ctx.strokeStyle = rgba(ui % 3 === 0 ? F.mid : F.soft, 0.075 * s);
          ctx.beginPath();
          for (let vi = 0; vi <= 40; vi += 1) {
            const [x, y] = proj(u, (vi / 40) * Math.PI * 2);
            if (vi === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        for (let vi = 0; vi < 16; vi += 1) { /* meridians */
          ctx.strokeStyle = rgba(F.soft, 0.055 * s);
          ctx.beginPath();
          for (let ui = 0; ui <= 40; ui += 1) {
            const [x, y] = proj(-1.2 + ui * 0.119, (vi / 16) * Math.PI * 2);
            if (ui === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        glow(cx + Rr * 0.5, cy - Rr * 0.32, Rr * 0.5, F.mid, 0.1 * s);
      },
      /* N7 - HYPERBOLIC TILED WEB: geodesic web with alternate cells softly
         FILLED, breathing conformal zoom (self-similar re-tessellation) */
      hypweb(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const R = Math.min(W, H) * 0.58 * scale;
        const zoomC = 0.36 * (0.5 + 0.5 * Math.sin(tt * 0.05));
        const SP = 12;
        for (let ring = 0; ring < 6; ring += 1) {
          const r0 = Math.tanh((ring + zoomC) * 0.5);
          const r1 = Math.tanh((ring + 1 + zoomC) * 0.5);
          for (let k = 0; k < SP; k += 1) {
            const th0 = (k / SP) * Math.PI * 2 + ring * 0.26;
            const th1 = ((k + 1) / SP) * Math.PI * 2 + ring * 0.26;
            if ((k + ring) % 2 === 0) {
              ctx.fillStyle = rgba(ring % 2 ? F.soft : F.mid, 0.028 * s);
              ctx.beginPath();
              ctx.arc(cx, cy, r0 * R, th0, th1);
              ctx.arc(cx, cy, r1 * R, th1, th0, true);
              ctx.closePath(); ctx.fill();
            }
            ctx.strokeStyle = rgba(F.soft, 0.06 * s);
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(cx + r0 * R * Math.cos(th0), cy + r0 * R * Math.sin(th0));
            ctx.lineTo(cx + r1 * R * Math.cos(th0), cy + r1 * R * Math.sin(th0)); ctx.stroke();
          }
          ctx.strokeStyle = rgba(F.mid, 0.055 * s);
          ctx.beginPath(); ctx.arc(cx, cy, r1 * R, 0, 6.2832); ctx.stroke();
        }
        ctx.strokeStyle = rgba(F.mid, 0.12 * s);
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.stroke();
      },
      /* N8 - MEMBRANE ARCS: overlapping circular apertures on a curved band
         with a warm backlight (the day-hero membrane) */
      membrane(tt) {
        const s = S(), F = FAM();
        const bx = AX(), by = AY();
        glow(bx + W * 0.18, by - H * 0.1, Math.max(W, H) * 0.34 * scale, F.mid, 0.14 * s);
        ctx.lineWidth = 1.2;
        const CIRC = Math.max(5, Math.min(12, N(8)));
        for (let i = 0; i < CIRC; i += 1) {
          const f = i / (CIRC - 1);
          const px = bx + (f - 0.5) * W * 0.8;
          const py = by + Math.sin(f * Math.PI) * -H * 0.14 + Math.sin(tt * 0.03 + i) * 6;
          const r = (H * 0.11 + (i % 3) * H * 0.05) * scale;
          ctx.strokeStyle = rgba(i % 2 ? F.soft : F.pale, 0.11 * s);
          ctx.beginPath(); ctx.arc(px, py, r, 0, 6.2832); ctx.stroke();
          ctx.strokeStyle = rgba(F.soft, 0.045 * s);
          for (let m = 1; m <= 3; m += 1) { /* the fine mesh inside each aperture */
            ctx.beginPath(); ctx.arc(px, py, r * (1 - m * 0.18), 0, 6.2832); ctx.stroke();
          }
        }
      },
      /* N9 - SPARK VEIL: luminous fog bank + drifting spark motes (the
         day-hero atmosphere) */
      sparkveil(tt) {
        const s = S(), F = FAM();
        CG(AX(), AY(), Math.max(W, H) * 0.55 * scale, F.soft, 0.10 * s);
        glow(AX() - W * 0.2, AY() + H * 0.18, Math.max(W, H) * 0.4 * scale, F.pale, 0.07 * s);
        const nn = Math.min(80, N(26));
        if (!motes || motes.length !== nn) motes = Array.from({ length: nn }, (_, i) => ({
          x: (i * 0.618) % 1, y: (i * 0.379) % 1, ph: i * 1.7 }));
        for (const m of motes) {
          const x = (m.x + 0.012 * Math.sin(tt * 0.03 + m.ph)) * W;
          const y = (m.y + 0.012 * Math.cos(tt * 0.024 + m.ph)) * H;
          const tw = 0.5 + 0.5 * Math.sin(tt * 0.6 + m.ph);
          glow(x, y, (2.5 + (m.ph % 3)) * scale, F.pale, 0.3 * s * tw);
        }
      },
      /* N10 - SUN ON THE BASELINE: one large quiet disc on a measured
         dot-baseline with crosshair ticks (the DryDesert split piece) */
      sundial(tt) {
        const s = S(), F = FAM();
        const dx = AX(), dy = AY();
        const R = Math.min(W, H) * 0.16 * scale * (1 + 0.02 * Math.sin(tt * 0.05));
        glow(dx, dy, R * 3.2, F.mid, 0.13 * s);
        ctx.fillStyle = rgba(F.soft, 0.16 * s);
        ctx.beginPath(); ctx.arc(dx, dy, R, 0, 6.2832); ctx.fill();
        ctx.strokeStyle = rgba(F.pale, 0.2 * s);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(dx, dy, R, 0, 6.2832); ctx.stroke();
        const by = dy + R * 1.6;
        /* slider audit 2026-07-24: density packs the baseline dots AND adds
           further measured rows below (default = the single approved row) */
        const pitch = (34 * Math.max(scale, 0.4)) / Math.max(0.4, Math.sqrt(density));
        const rowsN = Math.max(1, Math.min(6, Math.round(density)));
        for (let rI = 0; rI < rowsN; rI += 1) {
          const ry = by + rI * 26 * Math.max(scale, 0.4);
          const fade = 1 - rI / 7;
          for (let x = (dx % pitch) - pitch; x < W; x += pitch) {
            ctx.fillStyle = rgba(F.soft, 0.12 * s * fade);
            ctx.beginPath(); ctx.arc(x, ry, 1.4, 0, 6.2832); ctx.fill();
          }
        }
        ctx.strokeStyle = rgba(F.mid, 0.14 * s);
        [[-R * 2.1, 0], [R * 2.1, 0], [0, -R * 2.1]].forEach(([ox, oy]) => {
          ctx.beginPath(); ctx.moveTo(dx + ox - 6, dy + oy); ctx.lineTo(dx + ox + 6, dy + oy); ctx.stroke();
        });
      },
      /* N11 - DATA STREAM: a faint measured polyline drifting across a
         dotted band (the science-graph wall) */
      datastream(tt) {
        const s = S(), F = FAM();
        const by = AY();
        for (let gx = 0; gx < W; gx += 46 * Math.max(scale, 0.4)) {
          for (let gy = -3; gy <= 3; gy += 1) {
            ctx.fillStyle = rgba(F.soft, 0.07 * s);
            ctx.beginPath(); ctx.arc(gx, by + gy * 30 * scale, 1.2, 0, 6.2832); ctx.fill();
          }
        }
        const shift = (tt * 12) % (W * 2);
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = rgba(F.mid, 0.16 * s);
        ctx.beginPath();
        for (let x = -20; x <= W + 20; x += 14) {
          const q = (x + shift) * 0.011;
          const y = by + (Math.sin(q) * 0.5 + Math.sin(q * 2.7) * 0.3 + Math.sin(q * 0.4) * 0.6) * 34 * scale;
          if (x <= -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        glow(AX(), by, Math.max(W, H) * 0.25 * scale, F.mid, 0.06 * s);
      },
      /* N12 - DUSK BANDS: wide horizontal light bands with slow drift (the
         dry-desert sky) */
      duskband(tt) {
        const s = S(), F = FAM();
        const base = AY();
        const cols = [F.pale, F.soft, F.mid, F.deep];
        for (let i = 0; i < 4; i += 1) {
          const y = base + (i - 1.5) * H * 0.16 + Math.sin(tt * 0.02 + i) * 8;
          const g = ctx.createLinearGradient(0, y - H * 0.12, 0, y + H * 0.12);
          g.addColorStop(0, rgba(cols[i], 0));
          g.addColorStop(0.5, rgba(cols[i], 0.075 * s));
          g.addColorStop(1, rgba(cols[i], 0));
          ctx.fillStyle = g;
          ctx.fillRect(0, y - H * 0.12, W, H * 0.24);
        }
      },
      /* N13 - EMBER RISE: sparks rising in a soft thermal column */
      emberrise(tt) {
        const s = S(), F = FAM();
        const cxE = AX();
        glow(cxE, H * 0.92, Math.max(W, H) * 0.3 * scale, F.mid, 0.12 * s);
        const nn = Math.min(60, N(20));
        if (!motes || motes.length !== nn) motes = Array.from({ length: nn }, (_, i) => ({
          x: (i * 0.618) % 1, y: (i * 0.43) % 1, ph: i * 2.3 }));
        for (const m of motes) {
          const rise = ((m.y - tt * 0.02 * (0.5 + 0.5 * Math.sin(m.ph))) % 1 + 1) % 1;
          const spread = 0.06 + (1 - rise) * 0.16;
          const x = cxE + Math.sin(tt * 0.15 + m.ph) * W * spread * 0.4 + (m.x - 0.5) * W * spread;
          const y = rise * H;
          glow(x, y, (2 + (m.ph % 3)) * scale, rise > 0.5 ? F.mid : F.pale, 0.3 * s * (1 - Math.abs(rise - 0.5)));
        }
      },
      /* N14 - ARC SWEEP: a slow luminous wedge on a polar graticule
         (0.05 rad/s x speed - far under the motion law at default) */
      arcsweep(tt) {
        const s = S(), F = FAM();
        const cx2 = AX(), cy2 = AY();
        const R = Math.max(W, H) * 0.5 * scale;
        ctx.lineWidth = 1;
        for (let i = 1; i <= 5; i += 1) {
          ctx.strokeStyle = rgba(F.soft, 0.05 * s);
          ctx.beginPath(); ctx.arc(cx2, cy2, R * i / 5, 0, 6.2832); ctx.stroke();
        }
        const ang = tt * 0.05;
        if (ctx.createConicGradient) {
          const g = ctx.createConicGradient(ang, cx2, cy2);
          g.addColorStop(0, rgba(F.mid, 0.11 * s));
          g.addColorStop(0.1, rgba(F.mid, 0));
          g.addColorStop(1, rgba(F.mid, 0));
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(cx2, cy2, R, 0, 6.2832); ctx.fill();
        }
        ctx.strokeStyle = rgba(F.pale, 0.14 * s);
        ctx.beginPath(); ctx.moveTo(cx2, cy2);
        ctx.lineTo(cx2 + Math.cos(ang) * R, cy2 + Math.sin(ang) * R); ctx.stroke();
      },
      /* N15 - BOKEH DRIFT: a few huge soft out-of-focus discs */
      bokehdrift(tt) {
        const s = S(), F = FAM();
        const nn = Math.min(12, Math.max(4, N(6)));
        for (let i = 0; i < nn; i += 1) {
          const ph = i * 2.4;
          const x = AX() + Math.sin(tt * 0.014 + ph) * W * 0.34 + (((i * 0.618) % 1) - 0.5) * W * 0.7;
          const y = AY() + Math.cos(tt * 0.011 + ph) * H * 0.26 + (((i * 0.41) % 1) - 0.5) * H * 0.6;
          const r = (H * 0.06 + (i % 4) * H * 0.045) * scale;
          const col = i % 3 === 0 ? F.pale : i % 3 === 1 ? F.soft : F.mid;
          const g = ctx.createRadialGradient(x, y, r * 0.55, x, y, r);
          g.addColorStop(0, rgba(col, 0.075 * s));
          g.addColorStop(0.86, rgba(col, 0.105 * s));
          g.addColorStop(1, rgba(col, 0));
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
        }
      },

      /* Q1 - FULL 3D CUBE LATTICE (the explicit ask): a volumetric grid of
         cube wireframes, perspective-projected, turning far under the motion
         law with a slow drift through depth */
      cubelattice(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        /* slider audit 2026-07-24: density grows the lattice (cbrt so the
           cell COUNT tracks the dial roughly linearly), clamped for perf */
        const df = Math.cbrt(Math.max(0.3, density));
        const NX = Math.max(2, Math.min(9, Math.round(5 * df)));
        const NY = Math.max(2, Math.min(7, Math.round(4 * df)));
        const NZ = Math.max(2, Math.min(9, Math.round(5 * df)));
        const SP2 = Math.min(W, H) * 0.34 * scale * (5 / NX);
        const rot = tt * 0.03;
        const drift = (tt * 0.05) % 1;
        const cam = 5.2;
        const proj = (ix, iy, iz) => {
          let x = (ix - (NX - 1) / 2);
          const y = (iy - (NY - 1) / 2);
          let z = (iz - (NZ - 1) / 2) + drift;
          const xr = x * Math.cos(rot) - z * Math.sin(rot);
          const zr = x * Math.sin(rot) + z * Math.cos(rot);
          const k = cam / (cam + zr + NZ / 2);
          return [cx + xr * SP2 * k, cy + y * SP2 * k * 0.92, k, zr];
        };
        ctx.lineWidth = 1;
        for (let ix = 0; ix < NX; ix += 1) {
          for (let iy = 0; iy < NY; iy += 1) {
            for (let iz = 0; iz < NZ; iz += 1) {
              const a = proj(ix, iy, iz);
              const alpha = 0.10 * s * (a[2] * a[2]);
              if (ix + 1 < NX) { const b = proj(ix + 1, iy, iz);
                ctx.strokeStyle = rgba(F.soft, alpha);
                ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
              if (iy + 1 < NY) { const b = proj(ix, iy + 1, iz);
                ctx.strokeStyle = rgba(F.soft, alpha * 0.8);
                ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
              if (iz + 1 < NZ) { const b = proj(ix, iy, iz + 1);
                ctx.strokeStyle = rgba(F.mid, alpha * 0.9);
                ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
              /* node points, brighter when nearer */
              ctx.fillStyle = rgba(F.pale, 0.16 * s * a[2] * a[2]);
              ctx.beginPath(); ctx.arc(a[0], a[1], 1.4 * a[2] * Math.min(2, scale + 0.5), 0, 6.2832); ctx.fill();
              if (a[2] > 0.86) glow(a[0], a[1], 4.5 * a[2], F.mid, 0.045 * s);
            }
          }
        }
        CG(cx, cy, SP2 * 1.6, F.mid, 0.05 * s);
      },
      /* Q2 - GRID SPHERE: a lat/long wireframe globe, slow turn */
      gridsphere(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const R = Math.min(W, H) * 0.42 * scale;
        /* slider audit 2026-07-24: density = graticule fineness */
        const LATS = Math.max(4, Math.min(16, N(7)));
        const LONS = Math.max(5, Math.min(20, N(9)));
        const rot = tt * 0.04;
        ctx.lineWidth = 1;
        for (let la = 1; la < LATS; la += 1) { /* latitudes */
          const phi = (la / LATS - 0.5) * Math.PI;
          const r = Math.cos(phi) * R, y = Math.sin(phi) * R * 0.96;
          const eq = Math.abs(la - LATS / 2) <= 0.5;
          ctx.strokeStyle = rgba(eq ? F.mid : F.soft, 0.075 * s);
          ctx.beginPath(); ctx.ellipse(cx, cy + y, r, r * 0.22, 0, 0, 6.2832); ctx.stroke();
        }
        for (let lo = 0; lo < LONS; lo += 1) { /* longitudes, turning */
          const th = rot + (lo / LONS) * Math.PI;
          const rx = Math.abs(Math.cos(th)) * R;
          const front = Math.sin(th) > 0;
          ctx.strokeStyle = rgba(front ? F.mid : F.soft, (front ? 0.085 : 0.04) * s);
          ctx.beginPath(); ctx.ellipse(cx, cy, rx, R * 0.96, 0, 0, 6.2832); ctx.stroke();
        }
        CG(cx, cy, R * 1.3, F.mid, 0.06 * s);
      },
      /* Q3 - GRID PLANES IN DEPTH: three translucent square grids stacked in
         z with parallax drift */
      gridplanes(tt) {
        const s = S(), F = FAM();
        for (let pl = 0; pl < 3; pl += 1) {
          const k = 1 - pl * 0.26;
          const step = Math.max(64 * scale * k, 18);
          const ox = AX() * 0.2 + Math.sin(tt * 0.02 + pl * 2) * 14 * k + pl * 23;
          const oy = AY() * 0.2 + Math.cos(tt * 0.016 + pl) * 10 * k + pl * 17;
          const col = pl === 0 ? F.mid : pl === 1 ? F.soft : F.pale;
          const al = (0.075 - pl * 0.018) * s;
          ctx.lineWidth = 1;
          ctx.strokeStyle = rgba(col, al);
          for (let x = (ox % step) - step; x < W + step; x += step) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
          }
          for (let y = (oy % step) - step; y < H + step; y += step) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
          }
        }
      },
      /* Q4 - GRID CORNER ROOM: floor + two gridded walls meeting in a
         corner (the DryDesert room read, quiet) */
      gridcorner(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        /* slider audit 2026-07-24: scale ZOOMS the whole room around its
           corner (was glow-only) and density adds receding grid lines */
        const LINES = Math.max(3, Math.min(16, N(7)));
        const zoom = Math.max(0.35, Math.min(3, scale));
        ctx.save();
        ctx.translate(cx, cy); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);
        ctx.lineWidth = 1 / zoom;
        const sway = Math.sin(tt * 0.02) * W * 0.006;
        glow(cx + sway, cy, 9, F.pale, 0.12 * s);
        /* three edges from the corner (rays: longer = same line on screen) */
        const edges = [[-W, H * 0.9], [W * 1.2, H * 0.9], [0, -H]];
        edges.forEach(([ex, ey]) => {
          ctx.strokeStyle = rgba(F.mid, 0.10 * s);
          ctx.beginPath(); ctx.moveTo(cx + sway, cy); ctx.lineTo(cx + ex * 3, cy + ey * 3); ctx.stroke();
        });
        /* receding grid lines on each plane - geometry IDENTICAL to the
           approved look at zoom 1 (the room zooms as one object) */
        for (let j = 1; j <= LINES; j += 1) {
          const f = j / LINES;
          const al = 0.055 * s * (1 - f * 0.55);
          ctx.strokeStyle = rgba(F.soft, al);
          const yf = cy + H * 0.9 * f;
          const xl = cx + sway - W * f;
          const xr = cx + sway + W * 1.2 * f;
          /* floor scans */
          ctx.beginPath(); ctx.moveTo(xl, yf); ctx.lineTo(xr, yf); ctx.stroke();
          /* left wall verticals */
          ctx.beginPath(); ctx.moveTo(xl, yf); ctx.lineTo(xl, yf - H); ctx.stroke();
          /* right wall verticals */
          ctx.beginPath(); ctx.moveTo(xr, yf); ctx.lineTo(xr, yf - H); ctx.stroke();
        }
        ctx.restore();
        CG(cx, cy, Math.max(W, H) * 0.3 * scale, F.mid, 0.09 * s);
      },
      /* Q5 - ISOMETRIC CUBE FIELD: a floor of iso cubes with a slow
         breathing height wave */
      isocubes(tt) {
        const s = S(), F = FAM();
        const u = Math.max(30 * scale, 16);
        const ox = AX() - W * 0.5, oy = AY() - H * 0.18;
        ctx.lineWidth = 1;
        for (let gy = 0; gy < 7; gy += 1) {
          for (let gx = 0; gx < 15; gx += 1) {
            const x = W * 0.06 + (gx + (gy % 2) * 0.5) * u * 1.75 + ox * 0.2;
            const y = H * 0.6 + gy * u * 0.9 + oy * 0.2;
            const h = u * (0.35 + 0.3 * Math.sin(tt * 0.35 + gx * 0.7 + gy * 1.1));
            const a = (0.05 + gy * 0.008) * s;
            /* top diamond */
            ctx.strokeStyle = rgba(F.mid, a * 1.4);
            ctx.beginPath();
            ctx.moveTo(x, y - h); ctx.lineTo(x + u * 0.87, y - h + u * 0.5);
            ctx.lineTo(x, y - h + u); ctx.lineTo(x - u * 0.87, y - h + u * 0.5);
            ctx.closePath(); ctx.stroke();
            /* verticals */
            ctx.strokeStyle = rgba(F.soft, a);
            ctx.beginPath(); ctx.moveTo(x - u * 0.87, y - h + u * 0.5); ctx.lineTo(x - u * 0.87, y + u * 0.5); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x + u * 0.87, y - h + u * 0.5); ctx.lineTo(x + u * 0.87, y + u * 0.5); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x, y - h + u); ctx.lineTo(x, y + u); ctx.stroke();
          }
        }
      },
      /* Q6 - CUBE HALL: receding rectangular cells left and right of a
         central axis - a gridded corridor */
      cubehall(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        /* slider audit 2026-07-24: density = frame count, scale = corridor
           aperture, glo = vanishing-point glow (all three were dead) */
        const FRAMES = Math.max(4, Math.min(24, N(10)));
        const ap = Math.max(0.3, Math.min(2.2, scale));
        CG(cx, cy, Math.min(W, H) * 0.22 * scale, F.mid, 0.08 * s);
        const drift = (tt * 0.12) % 1;
        const k0 = 1 / (1 + (2 + drift) * 0.5); /* frame 2: its corners are ON-SCREEN */
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx2, sy2]) => {
          glow(cx + sx2 * W * 0.72 * ap * k0, cy + sy2 * H * 0.58 * ap * k0, 6, F.pale, 0.09 * s);
        });
        ctx.lineWidth = 1;
        for (let j = 0; j < FRAMES; j += 1) {
          const z = (j + drift);
          const k = 1 / (1 + z * 0.5);
          const wHalf = W * 0.72 * ap * k, hHalf = H * 0.58 * ap * k;
          const a = 0.10 * s * k;
          ctx.strokeStyle = rgba(j % 2 ? F.soft : F.mid, a);
          ctx.strokeRect(cx - wHalf, cy - hHalf, wHalf * 2, hHalf * 2);
          /* side rails connecting frames */
          if (j > 0) {
            const kp = 1 / (1 + (z - 1) * 0.5);
            const wp = W * 0.72 * ap * kp, hp = H * 0.58 * ap * kp;
            ctx.strokeStyle = rgba(F.soft, a * 0.6);
            [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
              ctx.beginPath();
              ctx.moveTo(cx + sx * wHalf, cy + sy * hHalf);
              ctx.lineTo(cx + sx * wp, cy + sy * hp);
              ctx.stroke();
            });
          }
        }
      },
      /* Q7 - GRID RAIN: a static fine grid with slow falling highlights
         running down a few columns */
      gridrain(tt) {
        const s = S(), F = FAM();
        const step = Math.max(52 * scale, 20);
        ctx.lineWidth = 1;
        ctx.strokeStyle = rgba(F.soft, 0.045 * s);
        for (let x = step / 2; x < W; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = step / 2; y < H; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
        for (let c = 0; c < 6; c += 1) {
          const col = Math.floor(((c * 0.618) % 1) * (W / step)) * step + step / 2 + (AX() - W / 2) * 0.3;
          const head = ((tt * 0.06 * (0.6 + (c % 3) * 0.25) + c * 0.37) % 1) * (H + 160) - 80;
          const g = ctx.createLinearGradient(0, head - 120, 0, head);
          g.addColorStop(0, rgba(F.mid, 0));
          g.addColorStop(1, rgba(F.mid, 0.16 * s));
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(col, Math.max(0, head - 120)); ctx.lineTo(col, Math.min(H, head)); ctx.stroke();
          ctx.lineWidth = 1;
        }
      },
      /* X1 - BLUEPRINT GRID (science register): fine minor grid + heavier
         majors, breathing gently, drifting a few px - instrument paper */
      gridfine(tt) {
        const s = S(), F = FAM();
        /* slider audit 2026-07-24: density packs the grid tighter (scale
           stays the zoom), position shifts the grid phase + the accent glow */
        const minor = Math.max((comp.minor * scale) / Math.sqrt(density), 10);
        const drift = ((tt * 0.6) + DX()) % minor;
        const breathe = 1 + 0.18 * Math.sin(tt * 0.05);
        for (let x = -minor + drift; x < W + minor; x += minor) {
          const isMajor = Math.round(x / minor) % comp.major === 0;
          ctx.strokeStyle = rgba(isMajor ? F.mid : F.soft, (isMajor ? 0.085 : 0.038) * s * breathe);
          ctx.lineWidth = isMajor ? 1 : 0.75;
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
        }
        for (let y = -minor + ((drift * 0.6 + DY()) % minor); y < H + minor; y += minor) {
          const isMajor = Math.round(y / minor) % comp.major === 0;
          ctx.strokeStyle = rgba(isMajor ? F.mid : F.soft, (isMajor ? 0.085 : 0.038) * s * breathe);
          ctx.lineWidth = isMajor ? 1 : 0.75;
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }
        const majStep = minor * comp.major;
        for (let mx = -minor + drift; mx < W + minor; mx += majStep) {
          for (let my = -minor + ((drift * 0.6 + DY()) % minor); my < H + minor; my += majStep) {
            glow(mx, my, 3, F.mid, 0.05 * s);
          }
        }
        CG(W * 0.78 + DX(), H * 0.16 + DY(), Math.max(W, H) * 0.3 * scale, F.mid, 0.07 * s);
      },
      /* X2 - MEASUREMENT GRATICULE: real axes with graduated ticks, faint
         rules, and one slow scan line - the site's instrument register */
      gridmeasure(tt) {
        const s = S(), F = FAM();
        const ax = W * 0.07, ay = H * 0.88;
        ctx.strokeStyle = rgba(F.mid, 0.16 * s); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(ax, H * 0.06); ctx.lineTo(ax, ay); ctx.lineTo(W * 0.96, ay); ctx.stroke();
        const step = Math.max(26 * scale, 12);
        for (let x = ax, i = 0; x < W * 0.96; x += step, i += 1) {
          const maj = i % 5 === 0;
          ctx.strokeStyle = rgba(F.mid, (maj ? 0.14 : 0.07) * s);
          ctx.beginPath(); ctx.moveTo(x, ay); ctx.lineTo(x, ay + (maj ? 9 : 5)); ctx.stroke();
        }
        for (let y = ay, i = 0; y > H * 0.06; y -= step, i += 1) {
          const maj = i % 5 === 0;
          ctx.strokeStyle = rgba(F.mid, (maj ? 0.14 : 0.07) * s);
          ctx.beginPath(); ctx.moveTo(ax, y); ctx.lineTo(ax - (maj ? 9 : 5), y); ctx.stroke();
          if (maj) {
            ctx.strokeStyle = rgba(F.soft, 0.045 * s);
            ctx.beginPath(); ctx.moveTo(ax, y); ctx.lineTo(W * 0.96, y); ctx.stroke();
          }
        }
        const sx = ax + ((tt * 9) % (W * 0.89));
        const g = ctx.createLinearGradient(sx - 60, 0, sx, 0);
        g.addColorStop(0, rgba(F.mid, 0)); g.addColorStop(1, rgba(F.mid, 0.09 * s));
        ctx.fillStyle = g; ctx.fillRect(sx - 60, H * 0.06, 60, ay - H * 0.06);
        ctx.strokeStyle = rgba(F.mid, 0.14 * s);
        ctx.beginPath(); ctx.moveTo(sx, H * 0.06); ctx.lineTo(sx, ay); ctx.stroke();
      },
      /* X3 - DOT WAVE: a dot lattice with a slow travelling luminance wave */
      griddots(tt) {
        const s = S(), F = FAM();
        const step = Math.max(comp.step * scale, Math.max(W, H) / 40);
        for (let gx = step / 2; gx < W; gx += step) {
          for (let gy = step / 2; gy < H; gy += step) {
            const wave = 0.5 + 0.5 * Math.sin(tt * 0.6 - (gx + gy * 0.6) * 0.006);
            const a = (0.05 + 0.14 * wave) * s;
            ctx.fillStyle = rgba(wave > 0.82 ? F.pale : F.soft, a);
            ctx.beginPath(); ctx.arc(gx, gy, Math.max(1, 1.5 * Math.min(2, scale)), 0, 6.2832); ctx.fill();
          }
        }
      },
      /* X4 - POLAR GRATICULE: concentric rings + spokes, barely turning
         (0.012 rad/s x speed<=16 = 0.19 rad/s max, under the motion law) */
      gridpolar(tt) {
        const s = S(), F = FAM();
        /* slider audit 2026-07-24: the graticule centre rides position and
           density scales the ring + spoke counts (were fixed comp values) */
        const cx = W * 0.72 + DX(), cy = H * 0.3 + DY(), R = Math.max(W, H) * 0.5 * scale;
        const rings = Math.min(24, N(comp.rings));
        const spokes = Math.min(36, Math.max(4, N(comp.spokes)));
        const rot = tt * 0.012;
        for (let i = 1; i <= rings; i += 1) {
          ctx.strokeStyle = rgba(i % 3 === 0 ? F.mid : F.soft, (i % 3 === 0 ? 0.09 : 0.05) * s);
          ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.arc(cx, cy, R * i / rings, 0, 6.2832); ctx.stroke();
        }
        for (let k = 0; k < spokes; k += 1) {
          const a = rot + (k / spokes) * 6.2832;
          ctx.strokeStyle = rgba(F.soft, 0.045 * s);
          ctx.beginPath(); ctx.moveTo(cx + R * 0.08 * Math.cos(a), cy + R * 0.08 * Math.sin(a));
          ctx.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a)); ctx.stroke();
          if (k % 3 === 0) glow(cx + R * Math.cos(a), cy + R * Math.sin(a), 3.2, F.mid, 0.05 * s);
        }
        CG(cx, cy, R * 0.2, F.mid, 0.1 * s);
      },
      /* V1 - VEIL BANDS: wide soft diagonal bands drifting like late light */
      veil(tt) {
        const s = S(), F = FAM();
        const n = Math.min(8, N(comp.n));
        /* slider audit 2026-07-24: scale widens the bands, posx slides the
           whole band train, posy tilts nothing (bands are full-height) but
           moves the corner glow */
        const bw = W * 0.24 * Math.max(0.35, Math.min(2.5, scale));
        for (let i = 0; i < n; i += 1) {
          const ph = i * 1.9;
          const cxb = (((0.2 + i * 0.24 + 0.03 * Math.sin(tt * 0.02 + ph)) % 1.2) + (posx - 0.5)) * W;
          const g = ctx.createLinearGradient(cxb - bw, 0, cxb + bw, H);
          const col = i % 2 ? F.soft : F.pale;
          g.addColorStop(0, rgba(col, 0));
          g.addColorStop(0.5, rgba(col, 0.07 * s));
          g.addColorStop(1, rgba(col, 0));
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, W, H);
        }
        glow(W * 0.16 + DX() * 0.4, H * 0.12 + DY(), Math.max(W, H) * 0.35 * scale, F.mid, 0.08 * s);
      },
      /* A2 - AURORA CURTAIN: tall slow-wavering light curtains */
      aurora(tt) {
        const s = S(), F = FAM();
        const n = Math.min(6, N(comp.n));
        for (let i = 0; i < n; i += 1) {
          const bx = W * (0.22 + i * 0.55 / Math.max(1, n - 1));
          ctx.beginPath();
          for (let y = H * 0.05; y <= H * 0.85; y += 18) {
            const x = bx + Math.sin(y * 0.004 + tt * 0.06 + i * 2.2) * W * 0.05 * scale
              + Math.sin(y * 0.0016 - tt * 0.04 + i) * W * 0.03 * scale;
            if (y <= H * 0.05) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          const col = i % 2 ? F.soft : F.mid;
          ctx.strokeStyle = rgba(col, 0.1 * s);
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.lineWidth = 26 * glo; ctx.globalAlpha = 0.1; ctx.stroke();
          ctx.lineWidth = 60 * glo; ctx.globalAlpha = 0.05; ctx.stroke();
          ctx.globalAlpha = 1;
        }
      },
      /* ============ 2026-07-24 EVENING ROUND: 15 new (Maurits: "at least a
         few actual proper 3d hyperbolic ones that make sense. More cube
         lattice ones too. And then 9-10 that are whatever you think could
         make sense"). HY = genuinely three-dimensional hyperbolic geometry
         (the morning's flat disk diagrams were cut); Q8-Q10 = cube-lattice
         family; W = builder's picks in the warm-dry-clean register. ============ */

      /* HY1 - HYPERBOLOID SHEET: the upper sheet of x^2+y^2-z^2 = -1 (the
         Minkowski model of the hyperbolic plane itself) as a rotating 3D
         wireframe bowl - geodesic meridians + equidistant circles */
      hypboloid(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const Rr = Math.min(W, H) * 0.34 * scale;
        const rot = tt * 0.03, tilt = 0.42;
        const proj = (r, th) => {
          /* point on the sheet: (r cos, r sin, sqrt(1+r^2)) */
          const x = r * Math.cos(th + rot), y = r * Math.sin(th + rot);
          const z = Math.sqrt(1 + r * r) - 1.4;
          const y2 = y * Math.cos(tilt) - z * Math.sin(tilt);
          const z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
          const k = 3.2 / (3.2 + z2);
          return [cx + x * Rr * k, cy - y2 * Rr * k, k];
        };
        ctx.lineWidth = 1;
        const RINGS = Math.max(4, Math.min(12, N(7)));
        for (let ri = 1; ri <= RINGS; ri += 1) {
          /* equal HYPERBOLIC spacing: r = sinh(d), so rings crowd outward */
          const r = Math.sinh(ri * 1.9 / RINGS);
          ctx.strokeStyle = rgba(ri % 3 === 0 ? F.mid : F.soft, 0.085 * s);
          ctx.beginPath();
          for (let q = 0; q <= 56; q += 1) {
            const [x, y] = proj(r, (q / 56) * 6.2832);
            if (q === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        for (let m = 0; m < 12; m += 1) {
          ctx.strokeStyle = rgba(F.soft, 0.06 * s);
          ctx.beginPath();
          for (let q = 0; q <= 24; q += 1) {
            const [x, y] = proj(Math.sinh((q / 24) * 1.9), (m / 12) * 6.2832);
            if (q === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        CG(cx, cy, Rr * 1.5, F.mid, 0.07 * s);
      },
      /* HY2 - HYPERBOLIC DOME: the Poincare tessellation LIFTED onto a 3D
         hemisphere seen in tilted perspective, with a true Mobius flow
         streaming the cells through it */
      hypdome(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY() + H * 0.06;
        const Rr = Math.min(W, H) * 0.44 * scale;
        const tilt = 0.9;
        const ar = 0.36 * Math.sin(tt * 0.04);
        const a = [ar * Math.cos(tt * 0.025), ar * Math.sin(tt * 0.025)];
        const mob = (z) => {
          const num = [z[0] + a[0], z[1] + a[1]];
          const den = [1 + a[0] * z[0] + a[1] * z[1], a[0] * z[1] - a[1] * z[0]];
          const d2 = Math.max(1e-6, den[0] * den[0] + den[1] * den[1]);
          return [(num[0] * den[0] + num[1] * den[1]) / d2, (num[1] * den[0] - num[0] * den[1]) / d2];
        };
        const lift = (z) => {
          /* disk -> hemisphere (inverse stereographic), then tilt + project */
          const d2 = z[0] * z[0] + z[1] * z[1];
          const X = 2 * z[0] / (1 + d2), Y = 2 * z[1] / (1 + d2), Z = (1 - d2) / (1 + d2);
          const Y2 = Y * Math.cos(tilt) - Z * Math.sin(tilt);
          const Z2 = Y * Math.sin(tilt) + Z * Math.cos(tilt);
          const k = 3.4 / (3.4 - Z2);
          return [cx + X * Rr * k, cy - Y2 * Rr * k];
        };
        const path = (pts, col, alpha) => {
          ctx.strokeStyle = rgba(col, alpha); ctx.beginPath();
          for (let i = 0; i < pts.length; i += 1) {
            const q = lift(mob(pts[i]));
            if (i === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
          }
          ctx.stroke();
        };
        ctx.lineWidth = 1;
        const DIAM = Math.max(5, Math.min(12, N(8)));
        for (let k2 = 0; k2 < DIAM; k2 += 1) {
          const th = (k2 / DIAM) * Math.PI;
          const pts = [];
          for (let q = -18; q <= 18; q += 1) { const r = Math.tanh(q * 0.12); pts.push([r * Math.cos(th), r * Math.sin(th)]); }
          path(pts, k2 % 3 === 0 ? F.mid : F.soft, 0.09 * s);
        }
        for (let c = 1; c <= 6; c += 1) {
          const r = Math.tanh(c * 0.45);
          const pts = [];
          for (let q = 0; q <= 48; q += 1) { const th = (q / 48) * 6.2832; pts.push([r * Math.cos(th), r * Math.sin(th)]); }
          path(pts, c % 2 ? F.soft : F.pale, 0.07 * s);
        }
        CG(cx, cy - Rr * 0.5, Rr * 0.9, F.mid, 0.08 * s);
      },
      /* HY3 - HYPERBOLIC TUNNEL: flying INTO the disk - nested geodesic
         polygon frames shrink EXPONENTIALLY toward the boundary (the
         negative-curvature signature) with a seamless conformal zoom loop */
      hyptunnel(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const Rr = Math.min(W, H) * 0.56 * scale;
        const SIDES = Math.max(5, Math.min(9, Math.round(7 * Math.sqrt(Math.min(2, density)))));
        const zoom = (tt * 0.1) % 1; /* one ring per loop = seamless */
        ctx.lineWidth = 1;
        for (let ring = 0; ring < 11; ring += 1) {
          const d = ring + zoom;
          const r = Math.tanh(d * 0.34) * Rr;
          const fade = Math.min(1, d * 0.7) * (1 - Math.pow(d / 11, 3));
          const rotr = d * 0.22;
          ctx.strokeStyle = rgba(ring % 2 ? F.soft : F.mid, 0.1 * s * fade);
          ctx.beginPath();
          for (let k = 0; k <= SIDES * 6; k += 1) {
            const th = (k / (SIDES * 6)) * 6.2832 + rotr;
            /* geodesic-bulged polygon: radius dips between the corners */
            const ph = (k % 6) / 6;
            const bulge = 1 - 0.055 * Math.sin(ph * Math.PI);
            const x = cx + r * bulge * Math.cos(th);
            const y = cy + r * bulge * Math.sin(th);
            if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.strokeStyle = rgba(F.pale, 0.16 * s);
        ctx.beginPath(); ctx.arc(cx, cy, Rr, 0, 6.2832); ctx.stroke();
        CG(cx, cy, Rr * 0.35, F.mid, 0.1 * s);
      },
      /* HY4 - SADDLE SHEET: z = (x^2 - y^2) negative-curvature wire surface
         precessing slowly - the classic saddle, drawn as a 3D object */
      hypsaddle(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const Rr = Math.min(W, H) * 0.36 * scale;
        const rot = tt * 0.025, tilt = 0.5;
        const proj = (u, v) => {
          const x0 = u * Math.cos(rot) - v * Math.sin(rot);
          const y0 = u * Math.sin(rot) + v * Math.cos(rot);
          const z0 = (x0 * x0 - y0 * y0) * 0.55;
          const y2 = y0 * Math.cos(tilt) - z0 * Math.sin(tilt);
          const z2 = y0 * Math.sin(tilt) + z0 * Math.cos(tilt);
          const k = 3.6 / (3.6 + z2);
          return [cx + x0 * Rr * k, cy - y2 * Rr * k];
        };
        ctx.lineWidth = 1;
        const NL = Math.max(6, Math.min(16, N(10)));
        for (let i = 0; i <= NL; i += 1) {
          const u = (i / NL - 0.5) * 2.2;
          ctx.strokeStyle = rgba(i % 4 === 0 ? F.mid : F.soft, 0.075 * s);
          ctx.beginPath();
          for (let q = 0; q <= 26; q += 1) {
            const [x, y] = proj(u, (q / 26 - 0.5) * 2.2);
            if (q === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.strokeStyle = rgba(F.soft, 0.055 * s);
          ctx.beginPath();
          for (let q = 0; q <= 26; q += 1) {
            const [x, y] = proj((q / 26 - 0.5) * 2.2, u);
            if (q === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        CG(cx, cy, Rr * 1.2, F.mid, 0.06 * s);
      },

      /* Q8 - CUBE ORBIT: the Q1 lattice under a slowly ORBITING dimetric
         camera (two axes of rotation, nearer faces brighter) */
      cubeorbit(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const df = Math.cbrt(Math.max(0.3, density));
        const NC = Math.max(2, Math.min(7, Math.round(4 * df)));
        const SP2 = Math.min(W, H) * 0.4 * scale * (4 / NC);
        const ry = tt * 0.022, rx = 0.42 + 0.18 * Math.sin(tt * 0.015);
        const proj = (ix, iy, iz) => {
          let x = ix - (NC - 1) / 2, y = iy - (NC - 1) / 2, z = iz - (NC - 1) / 2;
          const x1 = x * Math.cos(ry) - z * Math.sin(ry);
          const z1 = x * Math.sin(ry) + z * Math.cos(ry);
          const y1 = y * Math.cos(rx) - z1 * Math.sin(rx);
          const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
          const k = 5.5 / (5.5 + z2);
          return [cx + x1 * SP2 * k, cy + y1 * SP2 * k, k];
        };
        ctx.lineWidth = 1;
        for (let ix = 0; ix < NC; ix += 1) for (let iy = 0; iy < NC; iy += 1) for (let iz = 0; iz < NC; iz += 1) {
          const p0 = proj(ix, iy, iz);
          const al = 0.10 * s * p0[2] * p0[2];
          if (ix + 1 < NC) { const b = proj(ix + 1, iy, iz); ctx.strokeStyle = rgba(F.soft, al); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          if (iy + 1 < NC) { const b = proj(ix, iy + 1, iz); ctx.strokeStyle = rgba(F.soft, al * 0.85); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          if (iz + 1 < NC) { const b = proj(ix, iy, iz + 1); ctx.strokeStyle = rgba(F.mid, al); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          ctx.fillStyle = rgba(F.pale, 0.14 * s * p0[2] * p0[2]);
          ctx.beginPath(); ctx.arc(p0[0], p0[1], 1.3 * p0[2] * Math.min(2, scale + 0.5), 0, 6.2832); ctx.fill();
          if (p0[2] > 0.9) glow(p0[0], p0[1], 4 * p0[2], F.mid, 0.05 * s);
        }
        CG(cx, cy, SP2 * 1.7, F.mid, 0.05 * s);
      },
      /* Q9 - CUBE TOWERS: isometric wireframe cube stacks of varying height
         on a ground plane - a quiet skyline of lattice towers */
      cubetower(tt) {
        const s = S(), F = FAM();
        const u = Math.max(26 * scale, 14);
        const ox = DX() * 0.4, oy = DY() * 0.4;
        ctx.lineWidth = 1;
        const COLS = Math.max(5, Math.min(13, N(9)));
        for (let c = 0; c < COLS; c += 1) {
          const fx = (c + 0.5) / COLS;
          const x = W * fx + ox;
          const ground = H * 0.78 + oy;
          const hCubes = 1 + Math.round(2.2 + 2 * Math.sin(c * 2.7 + 0.6));
          const breathe = Math.sin(tt * 0.04 + c * 1.3) * u * 0.12;
          for (let k = 0; k < hCubes; k += 1) {
            const y = ground - k * u * 1.02 + breathe * (k / hCubes);
            const a = (0.05 + 0.028 * k) * s;
            /* iso cube: top diamond + front faces */
            ctx.strokeStyle = rgba(k === hCubes - 1 ? F.mid : F.soft, a * 1.3);
            ctx.beginPath();
            ctx.moveTo(x, y - u * 0.5); ctx.lineTo(x + u * 0.87, y);
            ctx.lineTo(x, y + u * 0.5); ctx.lineTo(x - u * 0.87, y); ctx.closePath(); ctx.stroke();
            ctx.strokeStyle = rgba(F.soft, a);
            ctx.beginPath(); ctx.moveTo(x - u * 0.87, y); ctx.lineTo(x - u * 0.87, y + u * 0.62); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x + u * 0.87, y); ctx.lineTo(x + u * 0.87, y + u * 0.62); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x, y + u * 0.5); ctx.lineTo(x, y + u * 1.12); ctx.stroke();
          }
          glow(x, ground - hCubes * u, u * 1.6, F.mid, 0.05 * s);
        }
        ctx.strokeStyle = rgba(F.soft, 0.07 * s);
        ctx.beginPath(); ctx.moveTo(0, H * 0.78 + oy + u * 1.15); ctx.lineTo(W, H * 0.78 + oy + u * 1.15); ctx.stroke();
      },
      /* Q10 - INSIDE THE LATTICE: the camera sits INSIDE an infinite cube
         grid; cell walls stream slowly past on both sides (one-cell loop) */
      cubeinside(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const drift = (tt * 0.07) % 1;
        const cell = Math.min(W, H) * 0.5 * scale;
        const CELLS = Math.max(5, Math.min(26, N(12)));
        ctx.lineWidth = 1;
        /* receding wall grid: verticals on left + right walls, rungs on
           floor + ceiling, all projected from the eye at (cx, cy) */
        for (let j = 0; j < CELLS; j += 1) {
          const z = j + drift;
          const k = 1.6 / (1.6 + z * 0.85);
          const a = 0.10 * s * k * Math.min(1, z * 0.8);
          const xl = cx - cell * 2.4 * k, xr = cx + cell * 2.4 * k;
          const yt = cy - cell * 1.7 * k, yb = cy + cell * 1.7 * k;
          ctx.strokeStyle = rgba(j % 2 ? F.soft : F.mid, a);
          ctx.strokeRect(xl, yt, xr - xl, yb - yt);
          /* lattice nodes along the frame */
          ctx.fillStyle = rgba(F.pale, 0.14 * s * k);
          [[xl, yt], [xr, yt], [xl, yb], [xr, yb]].forEach(([nx, ny]) => {
            ctx.beginPath(); ctx.arc(nx, ny, 1.5 * Math.min(2, scale + 0.5), 0, 6.2832); ctx.fill();
            if (j === 2 || j === 3) glow(nx, ny, 4.5, F.mid, 0.06 * s);
          });
        }
        /* the four receding corner rails */
        ctx.strokeStyle = rgba(F.soft, 0.08 * s);
        [[-2.4, -1.7], [2.4, -1.7], [-2.4, 1.7], [2.4, 1.7]].forEach(([sx, sy]) => {
          ctx.beginPath(); ctx.moveTo(cx + sx * cell, cy + sy * cell); ctx.lineTo(cx, cy); ctx.stroke();
        });
        CG(cx, cy, cell * 0.5, F.mid, 0.09 * s);
      },

      /* W1 - CONTOUR FIELD: slow topographic contour bands around two
         anchors (the dry-desert survey map) */
      contour(tt) {
        const s = S(), F = FAM();
        const ax2 = AX(), ay2 = AY();
        const bx = W - AX() * 0.6, by = H * 0.85 - AY() * 0.3;
        ctx.lineWidth = 1;
        const LEVELS = Math.max(5, Math.min(16, N(9)));
        for (let i = 1; i <= LEVELS; i += 1) {
          const base = i / LEVELS;
          const r1 = base * Math.max(W, H) * 0.8 * scale * (1 + 0.02 * Math.sin(tt * 0.03 + i));
          ctx.strokeStyle = rgba(i % 4 === 0 ? F.mid : F.soft, (i % 4 === 0 ? 0.085 : 0.05) * s);
          ctx.beginPath();
          for (let q = 0; q <= 72; q += 1) {
            const th = (q / 72) * 6.2832;
            const wob = 1 + 0.14 * Math.sin(th * 3 + i * 1.7) + 0.07 * Math.sin(th * 7 - i);
            const x = ax2 + r1 * wob * Math.cos(th);
            const y = ay2 + r1 * wob * 0.72 * Math.sin(th);
            if (q === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        glow(ax2, ay2, Math.max(W, H) * 0.2 * scale, F.mid, 0.1 * s);
        glow(bx, by, Math.max(W, H) * 0.16 * scale, F.soft, 0.06 * s);
      },
      /* W2 - TERRACES: receding luminous mesa edges (DryDesert horizon
         stack), each stepping back and up with haze between */
      terrace(tt) {
        const s = S(), F = FAM();
        const baseY = AY() + H * 0.3;
        const STEPS = Math.max(3, Math.min(9, N(5)));
        for (let i = 0; i < STEPS; i += 1) {
          const f = i / STEPS;
          const y = baseY - f * H * 0.42 * scale;
          /* dial audit: real drift + edge breathing so speed visibly works */
          const drift2 = Math.sin(tt * 0.05 + i * 1.2) * W * 0.035;
          const breathe2 = 1 + 0.25 * Math.sin(tt * 0.07 + i * 0.9);
          const col = i % 2 ? F.soft : F.mid;
          const g = ctx.createLinearGradient(0, y - 3, 0, y + H * 0.1);
          g.addColorStop(0, rgba(col, 0.14 * s * (1 - f * 0.5) * breathe2));
          g.addColorStop(1, rgba(col, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(-20, y);
          for (let x = -20; x <= W + 20; x += 40) {
            ctx.lineTo(x + drift2, y + Math.sin(x * 0.008 + i * 2.4) * 7);
          }
          ctx.lineTo(W + 20, y + H * 0.1); ctx.lineTo(-20, y + H * 0.1); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = rgba(F.pale, 0.12 * s * (1 - f * 0.4));
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let x = -20; x <= W + 20; x += 40) {
            const yy = y + Math.sin(x * 0.008 + i * 2.4) * 7;
            if (x <= -20) ctx.moveTo(x + drift2, yy); else ctx.lineTo(x + drift2, yy);
          }
          ctx.stroke();
        }
        glow(AX(), baseY - H * 0.46 * scale, Math.max(W, H) * 0.3 * scale, F.mid, 0.1 * s);
      },
      /* W3 - RIBBON: one wide parametric ribbon twisting through 3D,
         drawn as rungs + rails (the wireframe membrane language) */
      ribbon(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const Rr = Math.min(W, H) * 0.4 * scale;
        ctx.lineWidth = 1;
        const P0 = [];
        const P1 = [];
        for (let q = 0; q <= 60; q += 1) {
          const u = q / 60;
          const th = u * 4.4 + tt * 0.03;
          const rad = Rr * (0.45 + 0.4 * u);
          const twist = u * 5 - tt * 0.02;
          const wHalf = Rr * 0.13;
          const bx = cx + rad * Math.cos(th) * (1 - u * 0.3);
          const by = cy + rad * Math.sin(th) * 0.6 - (u - 0.5) * H * 0.3;
          const nx = Math.cos(twist) * wHalf, ny = Math.sin(twist) * wHalf * 0.8;
          P0.push([bx - nx, by - ny]); P1.push([bx + nx, by + ny]);
        }
        [P0, P1].forEach((rail, ri) => {
          ctx.strokeStyle = rgba(ri ? F.soft : F.mid, 0.11 * s);
          ctx.beginPath();
          rail.forEach(([x, y], i2) => { if (i2 === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
          ctx.stroke();
        });
        const RUNGS = Math.max(10, Math.min(40, N(20)));
        for (let r2 = 0; r2 <= RUNGS; r2 += 1) {
          const i2 = Math.round((r2 / RUNGS) * 60);
          ctx.strokeStyle = rgba(F.pale, 0.06 * s);
          ctx.beginPath(); ctx.moveTo(P0[i2][0], P0[i2][1]); ctx.lineTo(P1[i2][0], P1[i2][1]); ctx.stroke();
        }
        CG(cx, cy, Rr, F.mid, 0.06 * s);
      },
      /* W4 - ORBIT SHELLS: the hero armillary echoed as a large quiet
         background instrument - three tilted rings on one sphere + slow
         phase-locked satellites (brand-coherent) */
      orbitshell(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const Rr = Math.min(W, H) * 0.42 * scale;
        ctx.lineWidth = 1;
        const RN = Math.max(2, Math.min(6, N(3)));
        for (let i = 0; i < RN; i += 1) {
          const yaw = (i / RN) * Math.PI;
          const th0 = tt * 0.012 + i * 2.1;
          ctx.strokeStyle = rgba(i % 2 ? F.soft : F.mid, 0.09 * s);
          ctx.beginPath();
          for (let q = 0; q <= 64; q += 1) {
            const a = (q / 64) * 6.2832;
            let x = Math.cos(a), y = Math.sin(a) * 0.42, z = Math.sin(a);
            const x2 = x * Math.cos(yaw) - y * Math.sin(yaw);
            const y2 = x * Math.sin(yaw) * 0.4 + y * Math.cos(yaw);
            if (q === 0) ctx.moveTo(cx + x2 * Rr, cy + y2 * Rr); else ctx.lineTo(cx + x2 * Rr, cy + y2 * Rr);
            void z;
          }
          ctx.stroke();
          const sx = cx + Math.cos(th0) * Rr * Math.cos(yaw);
          const sy = cy + (Math.cos(th0) * Math.sin(yaw) * 0.4 + Math.sin(th0) * 0.42) * Rr;
          glow(sx, sy, 7 * Math.min(2.5, scale + 0.5), i % 2 ? F.pale : F.mid, 0.3 * s);
        }
        CG(cx, cy, Rr * 0.5, F.mid, 0.08 * s);
      },
      /* W5 - LIGHT SWEEP: a lighthouse-slow soft conic beam from an anchor,
         far under the motion law (2pi / ~310s at speed 1) */
      raysweep(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY() * 0.4;
        const th = tt * 0.02 + 0.6;
        const Rr = Math.max(W, H) * 1.3;
        /* dial audit: density = number of beams around the source */
        const BEAMS = Math.max(1, Math.min(5, N(1)));
        if (ctx.createConicGradient) {
          for (let b = 0; b < BEAMS; b += 1) {
            const g = ctx.createConicGradient(th + (b / BEAMS) * 6.2832, cx, cy);
            g.addColorStop(0, rgba(F.mid, 0));
            g.addColorStop(0.04, rgba(F.mid, 0.10 * s / Math.sqrt(BEAMS)));
            g.addColorStop(0.10, rgba(F.soft, 0.03 * s / Math.sqrt(BEAMS)));
            g.addColorStop(0.16, rgba(F.mid, 0));
            g.addColorStop(1, rgba(F.mid, 0));
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, W, H);
          }
        }
        CG(cx, cy, Math.max(W, H) * 0.3 * scale, F.mid, 0.14 * s);
        /* faint measured ring so the source reads as an instrument */
        ctx.strokeStyle = rgba(F.pale, 0.12 * s);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx, cy, Math.min(W, H) * 0.13 * scale, 0, 6.2832); ctx.stroke();
        void Rr;
      },
      /* W6 - FILAMENTS: a few long luminous threads drifting like slow
         smoke lines (sparse, calm) */
      filaments(tt) {
        const s = S(), F = FAM();
        ctx.lineWidth = 1.2;
        const FN = Math.max(3, Math.min(10, N(5)));
        for (let i = 0; i < FN; i += 1) {
          const ph = i * 2.3;
          const bx = ((i + 0.5) / FN + (posx - 0.5) * 0.6) * W;
          ctx.strokeStyle = rgba(i % 2 ? F.soft : F.mid, 0.10 * s);
          ctx.beginPath();
          for (let q = 0; q <= 40; q += 1) {
            const v = q / 40;
            const x = bx + Math.sin(v * 5 + tt * 0.04 + ph) * W * 0.04 * scale
              + Math.sin(v * 2.2 - tt * 0.03 + ph) * W * 0.025 * scale;
            const y = H * (0.06 + 0.88 * v) + DY() * 0.3;
            if (q === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.lineWidth = 7 * glo; ctx.globalAlpha = 0.08; ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = 1.2;
        }
      },
      /* W7 - THE MARK: the cyto half-disc + crescent geometry echoed as a
         very faint, very large watermark instrument (brand anchor) */
      markecho(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const Rr = Math.min(W, H) * 0.4 * scale * (1 + 0.008 * Math.sin(tt * 0.05));
        ctx.lineWidth = 1.4;
        /* half disc */
        ctx.strokeStyle = rgba(F.mid, 0.11 * s);
        ctx.beginPath(); ctx.arc(cx, cy, Rr, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx, cy - Rr); ctx.lineTo(cx, cy + Rr); ctx.stroke();
        /* crescent to the right */
        ctx.strokeStyle = rgba(F.soft, 0.09 * s);
        ctx.beginPath(); ctx.arc(cx + Rr * 0.62, cy, Rr * 0.56, -Math.PI * 0.42, Math.PI * 0.42); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + Rr * 0.98, cy, Rr * 0.56, Math.PI * 0.75, Math.PI * 1.25, true);
        ctx.stroke();
        /* the three dots of the wordmark colon, orbiting VERY slowly */
        const DOTS = Math.max(2, Math.min(6, N(3)));
        for (let i = 0; i < DOTS; i += 1) {
          const a = tt * 0.01 + (i / DOTS) * 6.2832;
          glow(cx + Math.cos(a) * Rr * 1.18, cy + Math.sin(a) * Rr * 1.18, 6 * Math.min(2, scale + 0.5), i % 2 ? F.pale : F.mid, 0.22 * s);
        }
        /* density also draws concentric echo rings around the mark */
        const ECHOES = Math.max(0, Math.min(6, Math.round(density) - 1));
        for (let e = 1; e <= ECHOES; e += 1) {
          ctx.lineWidth = 1;
          ctx.strokeStyle = rgba(F.soft, 0.05 * s * (1 - e / 8));
          ctx.beginPath(); ctx.arc(cx, cy, Rr * (1.3 + e * 0.24), 0, 6.2832); ctx.stroke();
        }
        CG(cx, cy, Rr * 1.1, F.mid, 0.05 * s);
      },
      /* W8 - ANNEAL PULSE: a fine square grid with a slow luminance wave
         radiating from the anchor every few seconds (the annealing story) */
      pulsegrid(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const step = Math.max(46 * scale, 20) / Math.max(0.5, Math.sqrt(density));
        const RM = Math.max(W, H) * 1.2;
        const ph = (tt * 0.09) % 1;
        const n = NF(), cb = covB();
        const band = Math.max(W, H) * 0.16;
        ctx.lineWidth = 1;
        for (let x = step / 2; x < W; x += step) {
          for (let y = step / 2; y < H; y += step) {
            const d = Math.hypot(x - cx, y - cy);
            let k = 0;
            for (let i = 0; i < n; i += 1) k = Math.max(k, Math.exp(-Math.pow((d - ((ph + i / n) % 1) * RM) / band, 2)));
            const a = (0.045 * cb + 0.16 * k) * s;
            ctx.fillStyle = rgba(k > 0.5 ? F.pale : F.soft, a);
            ctx.beginPath(); ctx.arc(x, y, 1.3 + k * 1.6, 0, 6.2832); ctx.fill();
            if (d < Math.max(W, H) * 0.07) glow(x, y, 3.5, F.mid, 0.05 * s);
          }
        }
        CG(cx, cy, Math.max(W, H) * 0.14 * scale, F.mid, 0.09 * s);
      },

      /* ============ 2026-07-25 ROUND 2: 15 new. Maurits: ">= 8 heavily
         inspired by Anneal pulse and 3d cube lattice / cube orbit" (AP + CB
         families below), 7 free. Favorites to echo: Q1/Q8, slow suns, halos,
         W8. All dials live; theme-pure via FAM(). ============ */

      /* AP1 - ANNEAL RINGS: the pulse as expanding ring WAVEFRONTS with a
         slow afterglow, radiating from the anchor */
      annealrings(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const RMAX = Math.max(W, H) * 1.1;
        const NW = Math.max(2, Math.min(9, Math.round(N(3) * (1 + cover))));
        ctx.lineWidth = 1.2;
        for (let i = 0; i < NW; i += 1) {
          const ph = ((tt * 0.055 + i / NW) % 1);
          const r = ph * RMAX * scale;
          const fade = Math.sin(Math.PI * Math.min(1, ph * 1.15));
          ctx.strokeStyle = rgba(i % 2 ? F.soft : F.mid, 0.14 * s * fade);
          ctx.beginPath(); ctx.arc(cx, cy, Math.max(1, r), 0, 6.2832); ctx.stroke();
          /* afterglow ring trailing just inside */
          ctx.strokeStyle = rgba(F.pale, 0.05 * s * fade);
          ctx.lineWidth = 7 * glo;
          ctx.beginPath(); ctx.arc(cx, cy, Math.max(1, r * 0.985), 0, 6.2832); ctx.stroke();
          ctx.lineWidth = 1.2;
        }
        CG(cx, cy, Math.max(W, H) * 0.12 * scale, F.mid, 0.12 * s);
      },
      /* AP2 - ANNEAL LATTICE: the pulse travels a TRIANGULAR node lattice;
         nodes flash as the front passes and settle brighter behind it */
      anneallattice(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const step = Math.max(52 * scale, 24) / Math.max(0.5, Math.sqrt(density));
        const SPAN = 1.25 * Math.max(W, H) * 1.15;
        const ph = ((tt * 0.08) % 1.25) / 1.25;
        const n = NF(), cb = covB();
        const band = Math.max(W, H) * 0.12;
        const rowH = step * 0.866;
        const RREF = Math.max(W, H) * (0.7 + 0.35 * cover);
        for (let ry = 0, y = step / 2; y < H + rowH; y += rowH, ry += 1) {
          for (let x = ((ry % 2) * step) / 2 + step / 2; x < W + step; x += step) {
            const d = Math.hypot(x - cx, y - cy);
            let k = 0, wmax = 0; /* front response over the train + outermost front */
            for (let i = 0; i < n; i += 1) {
              const w = ((ph + i / n) % 1) * SPAN;
              k = Math.max(k, Math.exp(-Math.pow((d - w) / band, 2)));
              wmax = Math.max(wmax, w);
            }
            const settled = d < wmax ? 0.5 : 0.12 * cb;           /* annealed behind */
            /* permanent radial falloff from the anchor: the lattice is
               structured even at t=0 / reduced motion, and position reads */
            const falloff = Math.max(0, 1 - d / RREF);
            const a = (0.03 + 0.09 * falloff + 0.1 * settled + 0.22 * k) * s;
            ctx.fillStyle = rgba(k > 0.45 ? F.pale : F.soft, a);
            ctx.beginPath(); ctx.arc(x, y, 1.2 + falloff * 0.8 + k * 2.2, 0, 6.2832); ctx.fill();
            if (k > 0.5) glow(x, y, 6, F.mid, 0.1 * s * k);
            if (falloff > 0.74) glow(x, y, 3 + falloff * 2, F.mid, 0.04 * s);
          }
        }
        CG(cx, cy, Math.max(W, H) * 0.1 * scale, F.mid, 0.12 * s);
      },
      /* AP3 - DUAL ANNEAL: two sources (sun-corner and moon-corner) send
         interfering fronts; the lattice brightens where they agree */
      dualanneal(tt) {
        const s = S(), F = FAM();
        const ax3 = AX() * 0.4 + W * 0.08, ay3 = AY() * 0.4 + H * 0.1;
        const bx3 = W - (W - AX()) * 0.4 - W * 0.08, by3 = H * 0.85;
        const step = Math.max(46 * scale, 22) / Math.max(0.5, Math.sqrt(density));
        const lam = Math.max(W, H) * 0.22;
        const t1 = tt * 0.14;
        for (let x = step / 2; x < W; x += step) {
          for (let y = step / 2; y < H; y += step) {
            const p1 = Math.sin((Math.hypot(x - ax3, y - ay3) / lam) * 6.2832 - t1);
            const p2 = Math.sin((Math.hypot(x - bx3, y - by3) / lam) * 6.2832 - t1);
            const k = Math.max(0, (p1 + p2) / 2);
            const a = (0.03 + 0.16 * k * k) * s;
            ctx.fillStyle = rgba(k > 0.75 ? F.pale : F.soft, a);
            ctx.beginPath(); ctx.arc(x, y, 1.1 + k * 1.9, 0, 6.2832); ctx.fill();
          }
        }
        glow(ax3, ay3, Math.max(W, H) * 0.14 * scale, F.mid, 0.1 * s);
        glow(bx3, by3, Math.max(W, H) * 0.12 * scale, F.soft, 0.08 * s);
        CG((ax3 + bx3) / 2, (ay3 + by3) / 2, Math.max(W, H) * 0.16 * scale, F.soft, 0.05 * s);
      },
      /* AP4 - ANNEAL FRONT: a vertical annealing front sweeps the grid and
         leaves the cells settled-bright behind it, then loops */
      annealfront(tt) {
        const s = S(), F = FAM();
        const step = Math.max(50 * scale, 22) / Math.max(0.5, Math.sqrt(density));
        /* the front starts ON-SCREEN (offset 0.1) so frame zero and reduced
           motion already show the annealing story */
        const phF = ((tt * 0.045 + 0.1) % 1.3) / 1.3;
        const n = NF(), cb = covB();
        const fxAt = (i) => ((((phF + i / n) % 1) * 1.3) - 0.15) * W * 1.15 + DX() * 0.3;
        const fx = fxAt(0);
        const band = W * 0.09;
        const gy = AY();
        for (let x = step / 2; x < W; x += step) {
          let k = 0, fmax = -1e9;
          for (let i = 0; i < n; i += 1) {
            const f = fxAt(i);
            k = Math.max(k, Math.exp(-Math.pow((x - f) / band, 2)));
            fmax = Math.max(fmax, f);
          }
          const settled = x < fmax ? 1 : 0;
          for (let y = step / 2; y < H; y += step) {
            const jitter = Math.sin(x * 0.37 + y * 0.61) * 0.5 + 0.5;
            /* vertical falloff from the anchor row keeps posy live and the
               field structured */
            const vfall = Math.max(0, 1 - Math.abs(y - gy) / (H * 0.9));
            const a = (0.024 * cb + 0.05 * vfall + 0.075 * settled * (0.6 + 0.4 * jitter) + 0.2 * k) * s;
            ctx.fillStyle = rgba(k > 0.5 ? F.pale : settled ? F.mid : F.soft, a);
            ctx.beginPath(); ctx.arc(x, y, 1.2 + k * 2, 0, 6.2832); ctx.fill();
          }
          if (k > 0.6) {
            ctx.strokeStyle = rgba(F.mid, 0.09 * s * k);
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
          }
        }
        /* the front's glow crown at the anchor row */
        glow(Math.max(0, Math.min(W, fx)), gy, Math.max(W, H) * 0.09 * scale, F.mid, 0.12 * s);
        CG(W * 0.5 + DX() * 0.3, gy, Math.max(W, H) * 0.2 * scale, F.soft, 0.05 * s);
      },
      /* AP5 - EMBER ANNEAL: the W8 pulse, but the wavefront leaves slowly
         cooling ember trails (long warm afterglow) */
      emberanneal(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const step = Math.max(46 * scale, 20) / Math.max(0.5, Math.sqrt(density));
        const period = 1.6;
        const ph = ((tt * 0.07) % period) / period;
        const n = NF(), cb = covB();
        const SPAN = Math.max(W, H) * 1.3;
        const emberL = Math.max(W, H) * 0.45 * (0.8 + 0.6 * cover);
        const band = Math.max(W, H) * 0.1;
        for (let x = step / 2; x < W; x += step) {
          for (let y = step / 2; y < H; y += step) {
            const d = Math.hypot(x - cx, y - cy);
            let k = 0, since = -1; /* nearest front + most recent pass */
            for (let i = 0; i < n; i += 1) {
              const w = ((ph + i / n) % 1) * SPAN;
              k = Math.max(k, Math.exp(-Math.pow((d - w) / band, 2)));
              const s2 = w - d;
              if (s2 > 0 && (since < 0 || s2 < since)) since = s2;
            }
            /* ember memory: how recently did the nearest front pass? */
            const ember = since > 0 ? Math.exp(-since / emberL) : 0;
            const a = (0.03 * cb + 0.3 * k + 0.14 * ember) * s;
            const col = k > 0.4 ? F.pale : ember > 0.3 ? F.mid : F.soft;
            ctx.fillStyle = rgba(col, a);
            ctx.beginPath(); ctx.arc(x, y, 1.1 + (k + ember * 0.5) * 2, 0, 6.2832); ctx.fill();
            if (d < Math.max(W, H) * 0.07) glow(x, y, 3.2, F.mid, 0.05 * s);
          }
        }
        CG(cx, cy, Math.max(W, H) * 0.1 * scale, F.mid, 0.14 * s);
      },

      /* CB1 - BREATHING LATTICE: the Q1 cage under a slow scale breath AND
         the Q8 orbit - the two favorites fused */
      cubebreathe(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const df = Math.cbrt(Math.max(0.3, density));
        const NC = Math.max(2, Math.min(7, Math.round(4 * df)));
        const breathe2 = 1 + 0.06 * Math.sin(tt * 0.05);
        const SP2 = Math.min(W, H) * 0.38 * scale * (4 / NC) * breathe2;
        const ry = tt * 0.012, rx = 0.5;
        const proj = (ix, iy, iz) => {
          let x = ix - (NC - 1) / 2, y = iy - (NC - 1) / 2, z = iz - (NC - 1) / 2;
          const x1 = x * Math.cos(ry) - z * Math.sin(ry);
          const z1 = x * Math.sin(ry) + z * Math.cos(ry);
          const y1 = y * Math.cos(rx) - z1 * Math.sin(rx);
          const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
          const k = 5.2 / (5.2 + z2);
          return [cx + x1 * SP2 * k, cy + y1 * SP2 * k, k];
        };
        ctx.lineWidth = 1;
        for (let ix = 0; ix < NC; ix += 1) for (let iy = 0; iy < NC; iy += 1) for (let iz = 0; iz < NC; iz += 1) {
          const a0 = proj(ix, iy, iz);
          const al = 0.095 * s * a0[2] * a0[2];
          if (ix + 1 < NC) { const b = proj(ix + 1, iy, iz); ctx.strokeStyle = rgba(F.soft, al); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          if (iy + 1 < NC) { const b = proj(ix, iy + 1, iz); ctx.strokeStyle = rgba(F.soft, al * 0.85); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          if (iz + 1 < NC) { const b = proj(ix, iy, iz + 1); ctx.strokeStyle = rgba(F.mid, al); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          ctx.fillStyle = rgba(F.pale, 0.15 * s * a0[2] * a0[2]);
          ctx.beginPath(); ctx.arc(a0[0], a0[1], 1.3 * a0[2] * Math.min(2, scale + 0.5), 0, 6.2832); ctx.fill();
          if (a0[2] > 0.9) glow(a0[0], a0[1], 4 * a0[2], F.mid, 0.05 * s);
        }
        CG(cx, cy, SP2 * 1.6, F.mid, 0.05 * s);
      },
      /* CB2 - LATTICE DEPTH FOG: one large lattice with heavy depth fade -
         near nodes glow, far struts dissolve (cinematic Q1) */
      cubefog(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const df = Math.cbrt(Math.max(0.3, density));
        const NC = Math.max(3, Math.min(8, Math.round(5 * df)));
        const SP2 = Math.min(W, H) * 0.42 * scale * (5 / NC);
        const ry = tt * 0.012;
        const proj = (ix, iy, iz) => {
          let x = ix - (NC - 1) / 2, y = iy - (NC - 1) / 2, z = iz - (NC - 1) / 2;
          const x1 = x * Math.cos(ry) - z * Math.sin(ry);
          const z1 = x * Math.sin(ry) + z * Math.cos(ry);
          const k = 3.4 / (3.4 + z1 + NC * 0.35);
          return [cx + x1 * SP2 * k, cy + y * SP2 * k * 0.94, k];
        };
        ctx.lineWidth = 1;
        for (let ix = 0; ix < NC; ix += 1) for (let iy = 0; iy < NC; iy += 1) for (let iz = 0; iz < NC; iz += 1) {
          const a0 = proj(ix, iy, iz);
          const depthK = Math.pow(a0[2], 3.2); /* heavy fog */
          const al = 0.16 * s * depthK;
          if (ix + 1 < NC) { const b = proj(ix + 1, iy, iz); ctx.strokeStyle = rgba(F.soft, al * 0.7); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          if (iy + 1 < NC) { const b = proj(ix, iy + 1, iz); ctx.strokeStyle = rgba(F.soft, al * 0.6); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          if (iz + 1 < NC) { const b = proj(ix, iy, iz + 1); ctx.strokeStyle = rgba(F.mid, al * 0.8); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          if (depthK > 0.5) glow(a0[0], a0[1], 5 * a0[2], F.pale, 0.16 * s * depthK);
        }
        CG(cx, cy, SP2 * 1.4, F.mid, 0.05 * s);
      },
      /* CB3 - TWIN LATTICES: two interpenetrating cages, mid + pale family
         tones, counter-rotating far under the motion law */
      cubetwin(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const df = Math.cbrt(Math.max(0.3, density));
        const NC = Math.max(2, Math.min(6, Math.round(3.5 * df)));
        const SP2 = Math.min(W, H) * 0.36 * scale * (3.5 / NC);
        ctx.lineWidth = 1;
        const drawCage = (ry, col, alpha, off) => {
          const proj = (ix, iy, iz) => {
            let x = ix - (NC - 1) / 2 + off, y = iy - (NC - 1) / 2, z = iz - (NC - 1) / 2;
            const x1 = x * Math.cos(ry) - z * Math.sin(ry);
            const z1 = x * Math.sin(ry) + z * Math.cos(ry);
            const k = 5.4 / (5.4 + z1);
            return [cx + x1 * SP2 * k, cy + y * SP2 * k * 0.92, k];
          };
          for (let ix = 0; ix < NC; ix += 1) for (let iy = 0; iy < NC; iy += 1) for (let iz = 0; iz < NC; iz += 1) {
            const a0 = proj(ix, iy, iz);
            const al = alpha * s * a0[2] * a0[2];
            if (ix + 1 < NC) { const b = proj(ix + 1, iy, iz); ctx.strokeStyle = rgba(col, al); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
            if (iy + 1 < NC) { const b = proj(ix, iy + 1, iz); ctx.strokeStyle = rgba(col, al * 0.85); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
            if (iz + 1 < NC) { const b = proj(ix, iy, iz + 1); ctx.strokeStyle = rgba(col, al); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
            if (a0[2] > 0.93) glow(a0[0], a0[1], 3.5 * a0[2], col, 0.06 * s);
          }
        };
        drawCage(tt * 0.012, F.mid, 0.1, -0.22);
        drawCage(-tt * 0.009 + 0.5, F.pale, 0.07, 0.22);
        CG(cx, cy, SP2 * 1.5, F.mid, 0.05 * s);
      },
      /* CB4 - LATTICE HORIZON: a cube-lattice FLOOR receding to a glowing
         horizon (Q1 meets the grid-floor language) */
      cubehorizon(tt) {
        const s = S(), F = FAM();
        const hy = AY() * 0.8 + H * 0.12;
        const vx = AX();
        glow(vx, hy, Math.max(W, H) * 0.3 * scale, F.mid, 0.14 * s);
        CG(vx, hy - H * 0.08, Math.max(W, H) * 0.26 * scale, F.soft, 0.08 * s);
        ctx.lineWidth = 1;
        const COLS = Math.max(6, Math.min(20, N(11)));
        const drift = (tt * 0.06) % 1;
        /* receding lattice rows: each row is a rank of cube frames */
        for (let j = 0; j < 9; j += 1) {
          const z = j + drift;
          const f = z / 9;
          const y = hy + (H - hy) * f * f;
          const yNext = hy + (H - hy) * Math.pow(Math.min(1, (z + 0.8) / 9), 2);
          const cellH = Math.max(2, (yNext - y) * 0.85);
          const rowW = W * (0.2 + f * 1.15);
          const cell = rowW / COLS;
          const al = 0.1 * s * (0.25 + 0.75 * f);
          ctx.strokeStyle = rgba(j % 2 ? F.soft : F.mid, al);
          for (let c = 0; c <= COLS; c += 1) {
            const x = vx - rowW / 2 + c * cell;
            ctx.strokeRect(x, y, cell, cellH);
          }
        }
        ctx.strokeStyle = rgba(F.pale, 0.2 * s);
        ctx.beginPath(); ctx.moveTo(0, hy); ctx.lineTo(W, hy); ctx.stroke();
      },

      /* F1 - ORBIT PULSE: W8's wave + two slow satellite rings around the
         anchor (anneal meets armillary) */
      orbitpulse(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const step = Math.max(56 * scale, 24) / Math.max(0.5, Math.sqrt(density));
        const wave = ((tt * 0.075) % 1.2) * Math.max(W, H);
        const band = Math.max(W, H) * 0.13;
        for (let x = step / 2; x < W; x += step) {
          for (let y = step / 2; y < H; y += step) {
            const d = Math.hypot(x - cx, y - cy);
            const k = Math.exp(-Math.pow((d - wave) / band, 2));
            ctx.fillStyle = rgba(k > 0.5 ? F.pale : F.soft, (0.035 + 0.14 * k) * s);
            ctx.beginPath(); ctx.arc(x, y, 1.2 + k * 1.6, 0, 6.2832); ctx.fill();
          }
        }
        for (let ringI = 0; ringI < 2; ringI += 1) {
          const Rr = Math.min(W, H) * (0.16 + ringI * 0.1) * scale;
          ctx.strokeStyle = rgba(F.soft, 0.1 * s);
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(cx, cy, Rr, Rr * 0.38, ringI * 0.7, 0, 6.2832); ctx.stroke();
          const th = tt * (0.012 - ringI * 0.004) + ringI * 2.2;
          const ex = Rr * Math.cos(th), ey = Rr * 0.38 * Math.sin(th);
          const ct = Math.cos(ringI * 0.7), st = Math.sin(ringI * 0.7);
          glow(cx + ex * ct - ey * st, cy + ex * st + ey * ct, 6 * Math.min(2, scale + 0.5), ringI ? F.pale : F.mid, 0.3 * s);
        }
        CG(cx, cy, Math.min(W, H) * 0.09 * scale, F.mid, 0.14 * s);
      },
      /* F2 - WARM GRAIN: an extremely quiet drifting luminance grain - film
         texture in the theme family, nothing figurative */
      warmgrain(tt) {
        const s = S(), F = FAM();
        const step = Math.max(34 * scale, 16) / Math.max(0.5, Math.sqrt(density));
        const t2 = tt * 0.2; /* liveness: 0.05 moved the grain ~3px per 6s - static to the eye */
        for (let x = step / 2; x < W; x += step) {
          for (let y = step / 2; y < H; y += step) {
            const n2 = Math.sin(x * 0.093 + t2) * Math.sin(y * 0.081 - t2 * 0.8) * Math.sin((x + y) * 0.037 + t2 * 0.5);
            const k = Math.max(0, n2);
            ctx.fillStyle = rgba(k > 0.72 ? F.pale : F.soft, (0.02 + 0.1 * k * k) * s);
            ctx.beginPath(); ctx.arc(x + DX() * 0.1, y + DY() * 0.1, 0.9 + k * 1.4, 0, 6.2832); ctx.fill();
            if (k > 0.9) glow(x + DX() * 0.1, y + DY() * 0.1, 3.6, F.pale, 0.08 * s);
          }
        }
        CG(AX(), AY(), Math.max(W, H) * 0.3 * scale, F.mid, 0.05 * s);
      },
      /* F3 - MERIDIAN ARCS: a few great-circle flight arcs crossing the sky,
         each with a slow traveling node */
      skyarcs(tt) {
        const s = S(), F = FAM();
        ctx.lineWidth = 1;
        const NA = Math.max(2, Math.min(7, N(4)));
        for (let i = 0; i < NA; i += 1) {
          const f = (i + 0.5) / NA;
          const x0 = -W * 0.05, x1 = W * 1.05;
          const midY = H * (0.15 + 0.6 * f) + DY() * 0.4;
          const bow = H * (0.12 + 0.1 * Math.sin(i * 2.1)) * scale;
          ctx.strokeStyle = rgba(i % 2 ? F.soft : F.mid, 0.08 * s);
          ctx.beginPath();
          ctx.moveTo(x0, midY + bow);
          ctx.quadraticCurveTo(W * 0.5 + DX() * 0.4, midY - bow, x1, midY + bow);
          ctx.stroke();
          /* traveling node */
          /* liveness: node rate 0.02 crossed the sky in 50s+ - trebled, and
             it tows a 3-ghost comet trail so the motion has a wake */
          for (let g2 = 0; g2 < 4; g2 += 1) {
            const u = (((tt - g2 * 0.9) * 0.055 * (0.7 + (i % 3) * 0.3) + i * 0.37) % 1 + 1) % 1;
            const qx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * (W * 0.5 + DX() * 0.4) + u * u * x1;
            const qy = (1 - u) * (1 - u) * (midY + bow) + 2 * (1 - u) * u * (midY - bow) + u * u * (midY + bow);
            glow(qx, qy, (5.5 - g2 * 1.1) * Math.min(2, scale + 0.5), i % 2 ? F.pale : F.mid, (0.26 - g2 * 0.06) * s);
          }
        }
        CG(W * 0.5 + DX() * 0.4, H * 0.3 + DY() * 0.4, Math.max(W, H) * 0.22 * scale, F.mid, 0.05 * s);
      },
      /* F4 - LIGHT POOL: a soft pool of light on a floor plane with a slow
         caustic wobble - quiet, spatial, warm */
      lightpool(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = Math.max(AY(), H * 0.55);
        const Rr = Math.max(W, H) * 0.34 * scale;
        for (let i = 0; i < 4; i += 1) {
          const wob = 1 + 0.05 * Math.sin(tt * 0.05 + i * 1.7);
          const rr2 = Rr * (0.45 + i * 0.2) * wob;
          const col = i % 2 ? F.soft : F.mid;
          if (lite) {
            ctx.fillStyle = rgba(col, 0.028 * s);
          } else {
            const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr2);
            g.addColorStop(0, rgba(col, 0.05 * s));
            g.addColorStop(0.75, rgba(col, 0.018 * s));
            g.addColorStop(1, rgba(col, 0));
            ctx.fillStyle = g;
          }
          ctx.beginPath(); ctx.ellipse(cx, cy, rr2, rr2 * 0.34, 0, 0, 6.2832); ctx.fill();
        }
        /* faint caustic filaments inside the pool */
        ctx.lineWidth = 1;
        const NF = Math.max(3, Math.min(9, N(5)));
        for (let i = 0; i < NF; i += 1) {
          ctx.strokeStyle = rgba(F.pale, 0.07 * s);
          ctx.beginPath();
          for (let q = 0; q <= 30; q += 1) {
            const u = q / 30;
            const a2 = u * 6.2832;
            const rr3 = Rr * (0.25 + 0.4 * (i / NF)) * (1 + 0.09 * Math.sin(a2 * 3 + tt * 0.08 + i));
            const x = cx + rr3 * Math.cos(a2);
            const y = cy + rr3 * 0.34 * Math.sin(a2);
            if (q === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.closePath(); ctx.stroke();
        }
        for (let sp = 0; sp < 5; sp += 1) {
          const a3 = tt * 0.05 + sp * 1.256;
          glow(cx + Rr * 0.4 * Math.cos(a3), cy + Rr * 0.14 * Math.sin(a3), 4, F.pale, 0.10 * s);
        }
        CG(cx, cy - Rr * 0.5, Rr * 0.5, F.mid, 0.07 * s);
      },
      /* F5 - BEACON LINE: one measured horizon rule with a slow traveling
         bright node and tick marks - pure instrument register */
      beaconline(tt) {
        const s = S(), F = FAM();
        const y = AY();
        ctx.strokeStyle = rgba(F.soft, 0.14 * s);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        const pitch = Math.max(40 * scale, 18) / Math.max(0.5, Math.sqrt(density));
        for (let x = (DX() % pitch); x < W; x += pitch) {
          const maj = Math.round(x / pitch) % 5 === 0;
          ctx.strokeStyle = rgba(F.soft, (maj ? 0.14 : 0.07) * s);
          ctx.beginPath(); ctx.moveTo(x, y - (maj ? 8 : 4)); ctx.lineTo(x, y + (maj ? 8 : 4)); ctx.stroke();
        }
        /* the ANCHOR station: a fixed marked node at posx (tick sets can
           alias across pitch multiples; the station cannot) */
        ctx.strokeStyle = rgba(F.mid, 0.2 * s);
        ctx.beginPath(); ctx.moveTo(AX(), y - 14); ctx.lineTo(AX(), y + 14); ctx.stroke();
        glow(AX(), y, 8 * Math.min(2.5, scale + 0.5), F.mid, 0.2 * s);
        CG(AX(), y, Math.max(W, H) * 0.18 * scale, F.soft, 0.05 * s);
        const u = (tt * 0.045) % 1.2;
        const bx = (u - 0.1) * W;
        glow(bx, y, 10 * Math.min(2.5, scale + 0.5), F.mid, 0.3 * s);
        glow(bx, y, 40 * Math.min(2.5, scale + 0.5), F.mid, 0.07 * s);
        /* the second, dimmer counter-running node */
        const u2 = 1.1 - ((tt * 0.028) % 1.2);
        glow(u2 * W, y, 6 * Math.min(2.5, scale + 0.5), F.pale, 0.18 * s);
      },
      /* F6 - QUIET CONSTELLATION 2.0: the C1 DNA - fewer, slower nodes with
         occasional soft link flashes instead of a permanent mesh */
      quietstars(tt) {
        const s = S(), F = FAM();
        const n = Math.min(60, Math.max(6, Math.round(10 * density)));
        ctx.save(); ctx.translate(DX(), DY());
        if (!motes || motes.length !== n) motes = Array.from({ length: n }, (_, i) => ({
          x: (i * 0.618) % 1, y: (i * 0.412) % 1, ph: i * 2.3 }));
        const pos = motes.map((st) => ({
          x: (st.x + 0.025 * Math.sin(tt * 0.05 + st.ph)) * W,
          y: (st.y + 0.025 * Math.cos(tt * 0.043 + st.ph)) * H, ph: st.ph }));
        /* links only FLASH: each pair has a slow phase window */
        const maxD = 200 * scale;
        for (let i = 0; i < pos.length; i += 1) {
          for (let j = i + 1; j < pos.length; j += 1) {
            const dx2 = pos[i].x - pos[j].x, dy2 = pos[i].y - pos[j].y, d = Math.hypot(dx2, dy2);
            if (d < maxD) {
              const win = 0.5 + 0.5 * Math.sin(tt * 0.14 + (i * 7 + j * 13) * 0.7);
              if (win > 0.86) {
                const k = (win - 0.86) / 0.14;
                ctx.strokeStyle = rgba(F.mid, 0.14 * s * k * (1 - d / maxD));
                ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(pos[i].x, pos[i].y); ctx.lineTo(pos[j].x, pos[j].y); ctx.stroke();
              }
            }
          }
        }
        for (const p2 of pos) {
          const tw = 0.45 + 0.55 * Math.sin(tt * 0.24 + p2.ph);
          glow(p2.x, p2.y, 7 * scale, F.pale, 0.26 * s * tw);
        }
        CG(W * 0.5, H * 0.5, Math.max(W, H) * 0.24 * scale, F.mid, 0.045 * s);
        ctx.restore();
      },
      /* ============ 2026-07-26 ROUND 3: 15 new (Maurits). The centerpiece:
         REAL hyperbolic honeycombs seen from INSIDE, built in the hyperboloid
         model of H3 with Lorentz reflections - no fake disk diagrams.
         ============ */

      /* HY6 - ORDER-5 CUBIC HONEYCOMB {4,3,5}, INTERIOR FLIGHT. Cubes with
         72-degree dihedrals tile H3: sinh^2 a = cos 72deg fixes the face
         distance; five cells wrap each edge. Same Lorentz machinery. */
      cubicflight(tt) {
        const s = S(), F = FAM();
        if (!hyc || hyc.kind !== 'cubic') {
          const a = Math.asinh(Math.sqrt(Math.cos(Math.PI * 2 / 5)));
          const sa = Math.sinh(a), ca = Math.cosh(a);
          const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
          const N4 = dirs.map((u) => [sa, ca * u[0], ca * u[1], ca * u[2]]);
          const ldot = (x, y) => -x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3];
          const reflect4 = (x, n) => { const k = 2 * ldot(x, n); return [x[0] - k * n[0], x[1] - k * n[1], x[2] - k * n[2], x[3] - k * n[3]]; };
          const cells = [[1, 0, 0, 0]];
          const seen = new Set(['0,0,0']);
          let frontier = [[1, 0, 0, 0]];
          for (let depth = 0; depth < 5; depth += 1) {
            const next = [];
            for (const c of frontier) {
              for (const n of N4) {
                const r = reflect4(c, n);
                if (r[0] > Math.cosh(9.5 * a)) continue;
                const key = r.slice(1).map((v) => Math.round(v * 4000)).join(',');
                if (!seen.has(key)) { seen.add(key); cells.push(r); next.push(r); }
              }
            }
            frontier = next;
            if (cells.length > 620) break;
          }
          hyc = { kind: 'cubic', ...DRAW.hyColumn(cells, a, ldot) };
        }
        DRAW.hyFlight(tt, hyc, s, F, 0.06);
      },
      /* build a PERIODIC column from a BFS cell ball: keep one 2a-wide slab
         in the boost coordinate, tile it by exact 2a z-translates (a true
         honeycomb symmetry: two parallel face reflections), dedupe, and
         recompute adjacency on the column. The Sol review caught that the
         raw BFS ball popped at every period wrap (16 -> 26 visible centers);
         a translate-invariant column makes the wrap a symmetry of the DRAWN
         set, so the loop is genuinely seamless. */
      hyColumn(cells, a, ldot) {
        const sig = (c) => Math.atanh(c[3] / c[0]);
        let slab = cells.filter((c) => { const t2 = sig(c); return t2 >= -a && t2 < a; });
        /* size cap must trim the SLAB (laterally, by boost-invariant axis
           distance) and never the tile loop: a mid-slab cut makes the column
           aperiodic and the wrap pops again (seam probe caught hy6 doing
           exactly that at 900 cells) */
        const kLo = -1, kHi = Math.min(6, Math.ceil(5.5 / (2 * a)) + 1);
        const maxSlab = Math.floor(900 / (kHi - kLo + 1));
        slab.sort((p, q2) => (p[0] * p[0] - p[3] * p[3]) - (q2[0] * q2[0] - q2[3] * q2[3]));
        slab = slab.slice(0, maxSlab);
        const fwd = (c, sb) => { const ch = Math.cosh(sb), sh = Math.sinh(sb); return [ch * c[0] + sh * c[3], c[1], c[2], sh * c[0] + ch * c[3]]; };
        const col = [];
        const seenK = new Set();
        for (let k = kLo; k <= kHi; k += 1) {
          for (const c of slab) {
            const r = fwd(c, 2 * a * k);
            const key = r.slice(1).map((v) => Math.round(v * 4000)).join(',');
            if (!seenK.has(key)) { seenK.add(key); col.push(r); }
          }
        }
        const target = -Math.cosh(2 * a);
        const edges = [];
        for (let i = 0; i < col.length; i += 1) {
          for (let j = i + 1; j < col.length; j += 1) {
            if (Math.abs(ldot(col[i], col[j]) - target) < 0.002) edges.push([i, j]);
          }
        }
        return { cells: col, edges, period: 2 * a };
      },
      /* shared projector for the honeycomb flights: boost along z (seamless
         modulo the cell period), Klein-project, perspective from inside */
      hyFlight(tt, hc, s, F, rate) {
        const sBoost = (tt * rate) % hc.period;
        const csh = Math.cosh(sBoost), snh = Math.sinh(sBoost);
        const Fov = Math.min(W, H) * 0.62 * scale;
        const cx = W * 0.5 + DX() * 0.4, cy = H * 0.5 + DY() * 0.4;
        const pts = new Array(hc.cells.length);
        const maxX0 = Math.min(lite ? 5.5 : 99, 1 + 10 / Math.max(0.35, density)); /* density = how deep you see; lite caps the depth */
        for (let i = 0; i < hc.cells.length; i += 1) {
          const c = hc.cells[i];
          const x0 = csh * c[0] - snh * c[3];
          const x3 = -snh * c[0] + csh * c[3];
          const kz = x3 / x0, kx = c[1] / x0, ky = c[2] / x0;
          if (kz < 0.045 || x0 > maxX0) { pts[i] = null; continue; }
          pts[i] = [cx + (kx / kz) * Fov, cy + (ky / kz) * Fov, x0, kz];
        }
        ctx.lineWidth = 1;
        for (const [i, j] of hc.edges) {
          const A = pts[i], B2 = pts[j];
          if (!A || !B2) continue;
          const fade = 1 / Math.max(A[2], B2[2]);
          if (fade < 0.06) continue;
          ctx.strokeStyle = rgba(fade > 0.5 ? F.mid : F.soft, Math.min(0.16, 0.19 * fade) * s);
          ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B2[0], B2[1]); ctx.stroke();
        }
        for (const P2 of pts) {
          if (!P2) continue;
          const fade = 1 / P2[2];
          if (fade < 0.12) continue;
          glow(P2[0], P2[1], (2 + 7 * fade), fade > 0.55 ? F.pale : F.soft, 0.22 * s * fade);
        }
        CG(cx, cy, Math.min(W, H) * 0.16 * scale, F.mid, 0.07 * s);
      },
      /* ================= R4 (2026-07-26): the SERIOUS hyperbolic attempt =====
         Sol/v5 direction confirmed by Maurits: fewer, LARGER cells, stable
         vanishing structure, subdued edges, slow camera. These render the
         honeycomb's FACES (flat polygons in the Klein model - straight-edged
         on screen), not a wireframe web: you are inside pentagonal/square
         ROOMS and fly through their doorways. */
      hyRooms(tt, kindKey, rate) {
        const s = S(), F = FAM();
        if (!hyc || hyc.kind !== kindKey) {
          const ldot = (x, y) => -x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3];
          const reflect4 = (x, n) => { const k = 2 * ldot(x, n); return [x[0] - k * n[0], x[1] - k * n[1], x[2] - k * n[2], x[3] - k * n[3]]; };
          let dirs3; let verts3; let a;
          if (kindKey === 'rooms-dodeca') {
            const PHI = (1 + Math.sqrt(5)) / 2;
            dirs3 = [[0, 1, PHI], [0, 1, -PHI], [0, -1, PHI], [0, -1, -PHI],
              [1, PHI, 0], [1, -PHI, 0], [-1, PHI, 0], [-1, -PHI, 0],
              [PHI, 0, 1], [-PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, -1]];
            verts3 = [];
            for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) verts3.push([sx, sy, sz]);
            for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) {
              verts3.push([0, s1 / PHI, s2 * PHI]);
              verts3.push([s1 / PHI, s2 * PHI, 0]);
              verts3.push([s1 * PHI, 0, s2 / PHI]);
            }
            a = Math.atanh(Math.pow(5, -0.25));
          } else {
            dirs3 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
            verts3 = [];
            for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) verts3.push([sx, sy, sz]);
            a = Math.asinh(Math.sqrt(Math.cos(Math.PI * 2 / 5)));
          }
          const nrm = (v) => { const L2 = Math.hypot(v[0], v[1], v[2]); return [v[0] / L2, v[1] / L2, v[2] / L2]; };
          dirs3 = dirs3.map(nrm); verts3 = verts3.map(nrm);
          /* rotate the frame so dirs3[0] is the +z flight axis */
          const zA = dirs3[0];
          const ref = Math.abs(zA[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
          const dd = zA[0] * ref[0] + zA[1] * ref[1] + zA[2] * ref[2];
          const xA = nrm([ref[0] - dd * zA[0], ref[1] - dd * zA[1], ref[2] - dd * zA[2]]);
          const yA = [zA[1] * xA[2] - zA[2] * xA[1], zA[2] * xA[0] - zA[0] * xA[2], zA[0] * xA[1] - zA[1] * xA[0]];
          const rot = (u) => [u[0] * xA[0] + u[1] * xA[1] + u[2] * xA[2], u[0] * yA[0] + u[1] * yA[1] + u[2] * yA[2], u[0] * zA[0] + u[1] * zA[1] + u[2] * zA[2]];
          dirs3 = dirs3.map(rot); verts3 = verts3.map(rot);
          const sa = Math.sinh(a), ca = Math.cosh(a);
          const N4 = dirs3.map((u) => [sa, ca * u[0], ca * u[1], ca * u[2]]);
          /* vertex hyperbolic radius: the vertex lies ON its adjacent face
             planes -> tanh tv = tanh a / cos(angle vertex-to-face) */
          let cosVF = -2;
          for (const u of dirs3) { const d2 = verts3[0][0] * u[0] + verts3[0][1] * u[1] + verts3[0][2] * u[2]; if (d2 > cosVF) cosVF = d2; }
          const tv = Math.atanh(Math.tanh(a) / cosVF);
          const shv = Math.sinh(tv), chv = Math.cosh(tv);
          const V4 = verts3.map((v) => [chv, shv * v[0], shv * v[1], shv * v[2]]);
          /* faces: the verts nearest each face normal, ordered around it */
          const baseFaces = dirs3.map((u) => {
            const idx = verts3.map((v, i) => [v[0] * u[0] + v[1] * u[1] + v[2] * u[2], i])
              .sort((p, q2) => q2[0] - p[0])
              .slice(0, kindKey === 'rooms-dodeca' ? 5 : 4)
              .map((p) => p[1]);
            const e1 = nrm(Math.abs(u[0]) < 0.9 ? [1 - u[0] * u[0], -u[0] * u[1], -u[0] * u[2]] : [-u[1] * u[0], 1 - u[1] * u[1], -u[1] * u[2]]);
            const e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]];
            idx.sort((i, j) => {
              const vi = verts3[i], vj = verts3[j];
              return Math.atan2(vi[0] * e2[0] + vi[1] * e2[1] + vi[2] * e2[2], vi[0] * e1[0] + vi[1] * e1[1] + vi[2] * e1[2])
                - Math.atan2(vj[0] * e2[0] + vj[1] * e2[1] + vj[2] * e2[2], vj[0] * e1[0] + vj[1] * e1[1] + vj[2] * e1[2]);
            });
            return idx.map((i) => V4[i]);
          });
          /* the room column: the base cell's faces tiled by exact 2a
             z-translates (same translate-invariance law the flights learned),
             plus ONE ring of side rooms so the walls have depth behind them */
          const fwd = (p, sb) => { const ch = Math.cosh(sb), sh = Math.sinh(sb); return [ch * p[0] + sh * p[3], p[1], p[2], sh * p[0] + ch * p[3]]; };
          const cellFaceSets = [{ faces: baseFaces, depth: 0 }];
          for (let ni = 0; ni < dirs3.length; ni += 1) {
            if (Math.abs(dirs3[ni][2]) > 0.92) continue; /* skip the axis pair */
            cellFaceSets.push({ faces: baseFaces.map((f2) => f2.map((p) => reflect4(p, N4[ni]))), depth: 1 });
          }
          const faces = [];
          const seenF = new Set();
          for (let k = -1; k <= 3; k += 1) {
            for (const set of cellFaceSets) {
              for (const f2 of set.faces) {
                const tf = f2.map((p) => fwd(p, 2 * a * k));
                const c2 = tf.reduce((acc, p) => [acc[0] + p[1], acc[1] + p[2], acc[2] + p[3], acc[3] + p[0]], [0, 0, 0, 0]);
                const key = c2.map((v) => Math.round(v * 700 / tf.length)).join(',');
                if (seenF.has(key)) continue;
                seenF.add(key);
                faces.push({ v: tf, depth: set.depth });
                if (faces.length > 560) break;
              }
            }
          }
          hyc = { kind: kindKey, faces, period: 2 * a };
        }
        const sB = (tt * rate) % hyc.period;
        const csh = Math.cosh(sB), snh = Math.sinh(sB);
        const Fov = Math.min(W, H) * 0.6 * scale;
        const cx = W * 0.5 + DX() * 0.35, cy = H * 0.5 + DY() * 0.35;
        const maxX0 = Math.min(lite ? 5.5 : 99, 1.5 + 9 / Math.max(0.35, density));
        const drawn = [];
        const NEAR = 0.05;
        for (const f2 of hyc.faces) {
          /* Klein coords per vertex (faces are FLAT planes in Klein space,
             so linear near-plane clipping is exact) */
          let sumX0 = 0; let anyFront = false;
          const kv = f2.v.map((p) => {
            const x0 = csh * p[0] - snh * p[3];
            const x3 = -snh * p[0] + csh * p[3];
            sumX0 += x0;
            if (x3 / x0 > NEAR) anyFront = true;
            return [p[1] / x0, p[2] / x0, x3 / x0];
          });
          if (!anyFront) continue;
          const avg = sumX0 / f2.v.length;
          if (avg > maxX0) continue;
          /* Sutherland-Hodgman against kz = NEAR */
          const clipped = [];
          for (let i = 0; i < kv.length; i += 1) {
            const A2 = kv[i], B3 = kv[(i + 1) % kv.length];
            const aIn = A2[2] > NEAR, bIn = B3[2] > NEAR;
            if (aIn) clipped.push(A2);
            if (aIn !== bIn) {
              const t2 = (NEAR - A2[2]) / (B3[2] - A2[2]);
              clipped.push([A2[0] + (B3[0] - A2[0]) * t2, A2[1] + (B3[1] - A2[1]) * t2, NEAR]);
            }
          }
          if (clipped.length < 3) continue;
          const pts = clipped.map((k2) => [cx + (k2[0] / k2[2]) * Fov, cy + (k2[1] / k2[2]) * Fov]);
          drawn.push({ pts, avg, depth: f2.depth });
        }
        drawn.sort((p, q2) => q2.avg - p.avg);
        for (const d2 of drawn) {
          const fade = Math.min(1, 1.6 / d2.avg) * (d2.depth ? 0.55 : 1);
          ctx.beginPath();
          ctx.moveTo(d2.pts[0][0], d2.pts[0][1]);
          for (let i = 1; i < d2.pts.length; i += 1) ctx.lineTo(d2.pts[i][0], d2.pts[i][1]);
          ctx.closePath();
          ctx.fillStyle = rgba(F.soft, 0.05 * s * fade);
          ctx.fill();
          /* glo = the luminance of the room edges themselves */
          ctx.lineWidth = Math.min(2.6, (0.7 + 1.1 * fade) * (0.7 + 0.3 * Math.min(3, glo)));
          ctx.strokeStyle = rgba(fade > 0.55 ? F.mid : F.soft, 0.16 * s * fade * (0.72 + 0.28 * Math.min(2.2, glo)));
          ctx.stroke();
          if (fade > 0.22) {
            for (const pt of d2.pts) glow(pt[0], pt[1], 5.2 * fade, F.pale, 0.16 * s * fade);
          }
        }
        CG(cx, cy, Math.min(W, H) * 0.2 * scale, F.mid, 0.06 * s);
      },
      dodecarooms(tt) { DRAW.hyRooms(tt, 'rooms-dodeca', 0.035); },
      cubicrooms(tt) { DRAW.hyRooms(tt, 'rooms-cubic', 0.042); },
      /* HY10 - HYPERBOLIC ATRIUM: a real {7,3} tiling laid down as an
         infinite FLOOR (Poincare disk, foreshortened), slowly turning.
         Standing in the atrium, the tiles crowd toward the horizon. */
      atrium73(tt) {
        const s = S(), F = FAM();
        if (!hyc || hyc.kind !== 'floor73') {
          const P2 = 7, Q2 = 3;
          const rIn = Math.acosh(Math.cos(Math.PI / Q2) / Math.sin(Math.PI / P2));
          const rV = Math.acosh(1 / (Math.tan(Math.PI / P2) * Math.tan(Math.PI / Q2)));
          const ld = (x, y) => -x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
          const refl = (x, n) => { const k = 2 * ld(x, n); return [x[0] - k * n[0], x[1] - k * n[1], x[2] - k * n[2]]; };
          const mkTile = () => {
            const vs = [];
            for (let j = 0; j < P2; j += 1) {
              const ps = (2 * Math.PI * (j + 0.5)) / P2;
              vs.push([Math.cosh(rV), Math.sinh(rV) * Math.cos(ps), Math.sinh(rV) * Math.sin(ps)]);
            }
            return vs;
          };
          const tiles = [{ v: mkTile() }];
          const seenT = new Set(['0,0']);
          let frontier = [tiles[0]];
          for (let depth = 0; depth < 4; depth += 1) {
            const next = [];
            for (const t2 of frontier) {
              for (let e = 0; e < P2; e += 1) {
                const A2 = t2.v[e], B3 = t2.v[(e + 1) % P2];
                /* spacelike normal of the edge geodesic: Lorentz cross */
                let n = [A2[1] * B3[2] - A2[2] * B3[1], -(A2[2] * B3[0] - A2[0] * B3[2]), A2[0] * B3[1] - A2[1] * B3[0]];
                n = [-n[0], n[1], n[2]];
                const nn = Math.sqrt(Math.max(1e-9, ld(n, n)));
                n = [n[0] / nn, n[1] / nn, n[2] / nn];
                const child = { v: t2.v.map((p) => refl(p, n)) };
                const cc = child.v.reduce((acc, p) => [acc[0] + p[1] / (1 + p[0]), acc[1] + p[2] / (1 + p[0])], [0, 0]);
                const key = Math.round((cc[0] / P2) * 900) + ',' + Math.round((cc[1] / P2) * 900);
                if (seenT.has(key)) continue;
                seenT.add(key);
                tiles.push(child); next.push(child);
                if (tiles.length > 240) break;
              }
            }
            frontier = next;
            if (tiles.length > 240) break;
          }
            /* store as Poincare-disk polygons, each edge subdivided at its
             TRUE geodesic midpoint (hyperboloid-normalized A+B) so the drawn
             edges follow the real {7,3} geodesics instead of straight
             chords (Sol review, R4) */
          hyc = {
            kind: 'floor73',
            polys: tiles.map((t2) => {
              const out = [];
              for (let j = 0; j < t2.v.length; j += 1) {
                const A2 = t2.v[j], B3 = t2.v[(j + 1) % t2.v.length];
                out.push(A2);
                const sum = [A2[0] + B3[0], A2[1] + B3[1], A2[2] + B3[2]];
                const nn = Math.sqrt(Math.max(1e-9, sum[0] * sum[0] - sum[1] * sum[1] - sum[2] * sum[2]));
                out.push([sum[0] / nn, sum[1] / nn, sum[2] / nn]);
              }
              return out.map((p) => [p[1] / (1 + p[0]), p[2] / (1 + p[0])]);
            }),
          };
        }
        const th = tt * 0.006;
        const cth = Math.cos(th), sth = Math.sin(th);
        const RD = Math.min(W, H) * 0.85 * scale;
        const cx = AX(), fy = H * 0.66 + DY() * 0.2;
        const cyl = H * 0.13 + DY() * 0.1; /* the mirrored ceiling plane */
        ctx.lineWidth = 1;
        const reach = Math.min(0.995, 0.86 + 0.025 * density); /* density = how far toward the horizon tiles resolve */
        for (const poly of hyc.polys) {
          let rho2max = 0;
          const flat = poly.map(([px, py]) => {
            rho2max = Math.max(rho2max, px * px + py * py);
            return [px * cth - py * sth, px * sth + py * cth];
          });
          if (rho2max > reach) continue;
          const fog = Math.pow(Math.max(0, 1 - rho2max), 0.7);
          if (fog < 0.02) continue;
          /* floor tile */
          ctx.beginPath();
          flat.forEach(([rx, ry], i) => {
            const X = cx + rx * RD, Y = fy + ry * RD * 0.42;
            if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
          });
          ctx.closePath();
          ctx.fillStyle = rgba(F.soft, 0.05 * s * fog);
          ctx.fill();
          ctx.strokeStyle = rgba(F.mid, 0.2 * s * fog);
          ctx.stroke();
          /* faint mirrored ceiling (the atrium closes overhead) */
          ctx.beginPath();
          flat.forEach(([rx, ry], i) => {
            const X = cx + rx * RD * 0.9, Y = cyl - ry * RD * 0.24;
            if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
          });
          ctx.closePath();
          ctx.strokeStyle = rgba(F.soft, 0.07 * s * fog);
          ctx.stroke();
          if (fog > 0.5) {
            const mx = cx + (flat.reduce((a2, p2) => a2 + p2[0], 0) / flat.length) * RD;
            const my = fy + (flat.reduce((a2, p2) => a2 + p2[1], 0) / flat.length) * RD * 0.42;
            glow(mx, my, 4.2, F.pale, 0.12 * s * fog);
          }
        }
        /* the atrium's own light stands between ceiling and floor */
        CG(cx, (fy + cyl) / 2, RD * 0.55, F.mid, 0.09 * s);
      },
      /* R6 prune (Maurits): AP11 recrystal + AP12 zonerefine deleted */
      /* AP13 - ANNEAL BREATH: successive settling waves from the anchor,
         each softer than the last - the lattice literally relaxes. */
      annealbreath(tt) {
        const s = S(), F = FAM();
        const step = Math.max(58 * scale, 27) / Math.max(0.5, Math.sqrt(density));
        const cxA = AX(), cyA = AY();
        const period = 17;
        const passN = Math.floor(tt / period) % 4; /* 4-pass settle cycle */
        const amp0 = step * 0.30 * Math.pow(0.62, passN);
        const ph = (tt % period) / period;
        const n = NF(), cb = covB();
        const SPAN = Math.max(W, H) * 1.3;
        const band = Math.max(W, H) * 0.12;
        for (let x = step / 2; x < W; x += step) {
          for (let y = step / 2; y < H; y += step) {
            const d2 = Math.hypot(x - cxA, y - cyA);
            let k = 0;
            for (let i = 0; i < n; i += 1) k = Math.max(k, Math.exp(-Math.pow((d2 - ((ph + i / n) % 1) * SPAN) / band, 2)));
            const dirx = (x - cxA) / Math.max(1, d2), diry = (y - cyA) / Math.max(1, d2);
            const px = x + dirx * k * amp0, py = y + diry * k * amp0;
            ctx.fillStyle = rgba(k > 0.5 ? F.pale : F.soft, (0.06 * cb + 0.16 * k) * s);
            ctx.beginPath(); ctx.arc(px, py, 1.1 + k * 1.5, 0, 6.2832); ctx.fill();
            if (k > 0.72) glow(px, py, 3 + 5 * k, F.mid, 0.08 * s * k);
            if (d2 < Math.max(W, H) * 0.07) glow(px, py, 3.2, F.mid, 0.05 * s);
          }
        }
        CG(cxA, cyA, Math.max(W, H) * 0.15 * scale, F.mid, 0.09 * s);
      },
      /* AP14 - ANNEAL TIDE (Maurits 2026-07-27: "add a variant where the
         breathing cycle goes back into the core"): a FULL breath - the
         settle front exhales outward, pauses, then INHALES back into the
         anchor, dots leaning outward on the exhale and inward on the
         inhale. */
      annealtide(tt) {
        const s = S(), F = FAM();
        const step = Math.max(56 * scale, 26) / Math.max(0.5, Math.sqrt(density));
        const cxA = AX(), cyA = AY();
        const period = 22; /* seconds per full breath at speed 1 */
        const ph = (tt % period) / period;
        /* exhale 0-0.45, hold 0.45-0.5, inhale 0.5-0.95, rest 0.95-1 */
        const outPh = Math.min(1, ph / 0.45);
        const inPh = Math.max(0, Math.min(1, (ph - 0.5) / 0.45));
        const exhaling = ph < 0.5;
        const frontR = (exhaling ? (outPh * outPh * (3 - 2 * outPh)) : (1 - inPh * inPh * (3 - 2 * inPh))) * Math.max(W, H) * 0.95;
        const band = Math.max(W, H) * 0.11;
        const dir = exhaling ? 1 : -1;
        for (let x = step / 2; x < W; x += step) {
          for (let y = step / 2; y < H; y += step) {
            const d2 = Math.hypot(x - cxA, y - cyA);
            const k = Math.exp(-Math.pow((d2 - frontR) / band, 2));
            const ux = (x - cxA) / Math.max(1, d2), uy = (y - cyA) / Math.max(1, d2);
            const amp = step * 0.26 * k * dir;
            const px = x + ux * amp, py = y + uy * amp;
            /* one breath must stay ONE front (trains would break the in/out
               story) - cover raises the resting field instead, so the grid
               stays visibly populated through hold + rest */
            ctx.fillStyle = rgba(k > 0.5 ? F.pale : F.soft, (0.05 * covB() + 0.17 * k) * s);
            ctx.beginPath(); ctx.arc(px, py, 1.1 + cover * 0.5 + k * 1.6, 0, 6.2832); ctx.fill();
            if (k > 0.7) glow(px, py, 3 + 4 * k, exhaling ? F.mid : F.pale, 0.08 * s * k);
            if (d2 < Math.max(W, H) * 0.06) glow(px, py, 3, F.mid, 0.05 * s);
          }
        }
        /* the core brightens as the breath returns home */
        CG(cxA, cyA, Math.max(W, H) * (0.1 + 0.08 * (1 - frontR / (Math.max(W, H) * 0.95))) * scale, F.mid, (0.08 + 0.1 * (exhaling ? 0 : inPh)) * s);
      },
      /* DU3 - SUNBEAM DUST: motes drift; they LIGHT UP only inside the
         tilted beam - the warm morning-window read. */
      sunbeam(tt) {
        const s = S(), F = FAM();
        const n = Math.min(160, N(52));
        if (!motes || motes.length !== n) {
          motes = Array.from({ length: n }, (_, i) => ({
            x: (i * 0.618) % 1, y: (i * 0.412) % 1, ph: i * 1.7, r: 1.4 + (i % 5) * 0.8 }));
        }
        const bx = AX();
        const ang = -0.5 + (posy - 0.5) * 0.7 + 0.03 * Math.sin(tt * 0.03);
        const bw = Math.min(W, H) * 0.16 * scale;
        /* the beam wash itself: two soft CG strokes along the axis */
        const tan = Math.tan(ang);
        CG(bx, H * 0.1, bw * 2.4, F.mid, 0.10 * s);
        CG(bx + tan * H * 0.6 * -1, H * 0.7, bw * 3.0, F.soft, 0.07 * s);
        for (const m of motes) {
          const y = ((m.y + tt * 0.008 * (0.6 + 0.4 * Math.sin(m.ph))) % 1) * H;
          const x = ((m.x + tt * 0.0012 * Math.cos(m.ph)) % 1) * W;
          const axisX = bx - (y - H * 0.1) * tan;
          const inBeam = Math.exp(-Math.pow((x - axisX) / bw, 2));
          const tw = 0.7 + 0.3 * Math.sin(tt * 0.4 + m.ph);
          glow(x, y, m.r * scale * (0.75 + inBeam), inBeam > 0.4 ? F.pale : F.soft,
            (0.085 + 0.30 * inBeam) * s * tw);
        }
      },
      /* R6 prune (Maurits): CB7 roomgrid deleted */
      /* HY7 - HYPERBOLIC STARFIELD in the hyperboloid model: radial density
         grows ~sinh(r) (horizon-crowded; an APPROXIMATION of the true H3
         volume law sinh^2), camera under a continuous boost; passed stars
         respawn ahead. Real H3 parallax: nearby stars sweep past, the
         horizon barely moves. */
      hstars(tt) {
        const s = S(), F = FAM();
        const RMAX = 4.2;
        const NS = Math.min(260, Math.max(40, Math.round(120 * density)));
        if (!motes || motes.length !== NS || !motes.hy) {
          const mk = (forward) => {
            /* radius by hyperbolic volume (~cosh r growth approximation) */
            const u = Math.random();
            const r = Math.acosh(1 + u * (Math.cosh(RMAX) - 1));
            const cz = forward ? (0.25 + 0.75 * Math.random()) : (2 * Math.random() - 1);
            const th = Math.random() * 6.2832;
            const rho = Math.sqrt(1 - cz * cz);
            const sh = Math.sinh(r), chn = Math.cosh(r);
            return { x: [chn, sh * rho * Math.cos(th), sh * rho * Math.sin(th), sh * cz], tw: Math.random() * 6.2832 };
          };
          motes = Array.from({ length: NS }, () => mk(false));
          motes.hy = true; motes.mk = mk; motes.lastT = tt;
        }
        /* below crawl the field HOLDS - drift AND twinkle: perspective blows
           sub-pixel drift up to whole-pixel jitter near the silhouette, so
           "almost still" is rendered as genuinely still */
        const dtt = tt - motes.lastT;
        motes.lastT = tt;
        const live = speed >= 0.12;
        if (live) motes.anim = (motes.anim || 0) + dtt;
        const ds = live ? Math.max(0, Math.min(0.2, dtt * 0.3)) : 0; /* liveness: 0.16 read as frozen */
        const csh = Math.cosh(ds), snh = Math.sinh(ds);
        const Fov = Math.min(W, H) * 0.6 * scale;
        const cx = W * 0.5 + DX() * 0.4, cy = H * 0.5 + DY() * 0.4;
        for (let i = 0; i < motes.length; i += 1) {
          const st = motes[i];
          const x = st.x;
          const x0 = csh * x[0] - snh * x[3];
          const x3 = -snh * x[0] + csh * x[3];
          st.x = [x0, x[1], x[2], x3];
          const kz = x3 / x0;
          if (kz < 0.03 || x0 > Math.cosh(RMAX)) { motes[i] = motes.mk(true); continue; }
          /* rounded so sub-pixel crawl stays STILL between frames (dial-audit
             signal: speed low must not flip the whole star field) */
          const px2 = Math.round(cx + (x[1] / x0 / kz) * Fov), py2 = Math.round(cy + (x[2] / x0 / kz) * Fov);
          if (px2 < -40 || px2 > W + 40 || py2 < -40 || py2 > H + 40) continue;
          const fade = 1 / x0;
          /* liveness final calibration: the field measured 2.4k moved px -
             the BRIGHT cohort twinkles deep (near-stars carry the life) and
             every 30th star is a beacon with a drift-blur tail drawn along
             its true radial motion */
          const bright = fade > 0.45;
          const twk = bright ? 0.15 + 0.85 * Math.sin((motes.anim || 0) * 1.1 + st.tw) : 0.4 + 0.6 * Math.sin((motes.anim || 0) * 0.9 + st.tw);
          const beacon = i % 14 === 0 && fade > 0.2;
          glow(px2, py2, (1.5 + 6.5 * fade) * (beacon ? 1.6 : 1), bright ? F.pale : F.soft, 0.3 * s * Math.min(1, fade * 1.6) * Math.max(0.05, twk));
          if (beacon) {
            const rx = px2 - cx, ry = py2 - cy;
            for (let g2 = 1; g2 <= 2; g2 += 1) {
              glow(Math.round(px2 + rx * 0.018 * g2), Math.round(py2 + ry * 0.018 * g2), (1.2 + 4 * fade), F.mid, 0.14 * s * fade / g2);
            }
          }
        }
        CG(cx, cy, Math.min(W, H) * 0.14 * scale, F.mid, 0.05 * s);
      },

      /* AP6 - ANNEAL BLOOM: nodes RING outward once the front passes -
         each lattice point blooms a small expanding circle that fades */
      annealbloom(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const step = Math.max(64 * scale, 30) / Math.max(0.5, Math.sqrt(density));
        const speed2 = 0.07;
        const ph = ((tt * speed2) % 1.35) / 1.35;
        const n = NF(), cb = covB();
        const SPAN = 1.35 * Math.max(W, H) * 1.15;
        const WIN = 6 * (1 + cover); /* bloom rings persist longer with cover */
        const band = Math.max(W, H) * 0.1;
        ctx.lineWidth = 1;
        for (let x = step / 2; x < W; x += step) {
          for (let y = step / 2; y < H; y += step) {
            const d = Math.hypot(x - cx, y - cy);
            let k = 0, sinceD = -1;
            for (let i = 0; i < n; i += 1) {
              const w = ((ph + i / n) % 1) * SPAN;
              k = Math.max(k, Math.exp(-Math.pow((d - w) / band, 2)));
              const s2 = w - d;
              if (s2 > 0 && (sinceD < 0 || s2 < sinceD)) sinceD = s2;
            }
            const since = sinceD / (Math.max(W, H) * speed2 * 1.15); /* seconds since front */
            ctx.fillStyle = rgba(F.soft, (0.04 * cb + 0.18 * k) * s);
            ctx.beginPath(); ctx.arc(x, y, 1.2 + k * 1.8, 0, 6.2832); ctx.fill();
            if (d < Math.max(W, H) * 0.07) glow(x, y, 3.2, F.mid, 0.05 * s);
            if (since > 0 && since < WIN) {
              const br = since * step * 0.14;
              const fadeR = Math.max(0, 1 - since / WIN);
              ctx.strokeStyle = rgba(F.mid, 0.12 * s * fadeR);
              ctx.beginPath(); ctx.arc(x, y, br, 0, 6.2832); ctx.stroke();
            }
          }
        }
        CG(cx, cy, Math.max(W, H) * 0.1 * scale, F.mid, 0.12 * s);
      },
      /* AP7 - ANNEAL WEAVE: a horizontal AND a vertical front cross the
         lattice; cells fully settle only where BOTH have passed */
      annealweave(tt) {
        const s = S(), F = FAM();
        CG(AX(), AY(), Math.max(W, H) * 0.14 * scale, F.mid, 0.07 * s);
        const step = Math.max(48 * scale, 22) / Math.max(0.5, Math.sqrt(density));
        /* per-axis front trains (capped at 3 so the weave stays legible) */
        const nA = 1 + Math.round(cover * 2), cb = covB();
        const phX = ((tt * 0.05 + 0.15) % 1.3) / 1.3;
        const phY = ((tt * 0.038 + 0.3) % 1.3) / 1.3;
        const fxA = (i) => ((((phX + i / nA) % 1) * 1.3) - 0.15) * W * 1.15 + DX() * 0.3;
        const fyA = (i) => ((((phY + i / nA) % 1) * 1.3) - 0.15) * H * 1.15 + DY() * 0.3;
        const fx = fxA(0), fy = fyA(0);
        let fxM = -1e9, fyM = -1e9;
        for (let i = 0; i < nA; i += 1) { fxM = Math.max(fxM, fxA(i)); fyM = Math.max(fyM, fyA(i)); }
        const bx2 = W * 0.08, by2 = H * 0.08;
        for (let x = step / 2; x < W; x += step) {
          let kx = 0;
          for (let i = 0; i < nA; i += 1) kx = Math.max(kx, Math.exp(-Math.pow((x - fxA(i)) / bx2, 2)));
          for (let y = step / 2; y < H; y += step) {
            let ky = 0;
            for (let i = 0; i < nA; i += 1) ky = Math.max(ky, Math.exp(-Math.pow((y - fyA(i)) / by2, 2)));
            const settledBoth = (x < fxM && y < fyM) ? 1 : 0;
            const k = Math.max(kx, ky);
            const a = (0.03 * cb + 0.1 * settledBoth + 0.2 * k) * s;
            ctx.fillStyle = rgba(k > 0.5 ? F.pale : settledBoth ? F.mid : F.soft, a);
            ctx.beginPath(); ctx.arc(x, y, 1.1 + (k + settledBoth * 0.4) * 1.6, 0, 6.2832); ctx.fill();
          }
        }
        glow(fx, AY(), Math.max(W, H) * 0.07 * scale, F.mid, 0.1 * s);
        glow(AX(), fy, Math.max(W, H) * 0.07 * scale, F.soft, 0.08 * s);
      },
      /* AP8 - CRYSTAL GROWTH: BONDS crystallize behind the front - short
         connecting struts grow between neighbours, hold, then dissolve */
      crystalgrow(tt) {
        const s = S(), F = FAM();
        glow(AX(), AY(), 8, F.mid, 0.12 * s);
        const cx = AX(), cy = AY();
        const step = Math.max(58 * scale, 26) / Math.max(0.5, Math.sqrt(density));
        const speed2 = 0.06;
        const period = 1.6;
        const ph = ((tt * speed2) % period) / period;
        const n = NF(), cb = covB();
        const SPAN = Math.max(W, H) * 1.25;
        const holdL = Math.max(W, H) * 0.7 * (0.8 + 0.7 * cover); /* bonds hold longer */
        const band = Math.max(W, H) * 0.09;
        ctx.lineWidth = 1;
        for (let x = step / 2; x < W; x += step) {
          for (let y = step / 2; y < H; y += step) {
            const d = Math.hypot(x - cx, y - cy);
            let k = 0, since = -1;
            for (let i = 0; i < n; i += 1) {
              const w = ((ph + i / n) % 1) * SPAN;
              k = Math.max(k, Math.exp(-Math.pow((d - w) / band, 2)));
              const s2 = w - d;
              if (s2 > 0 && (since < 0 || s2 < since)) since = s2;
            }
            const grown = since > 0 ? Math.min(1, since / (step * 1.4)) : 0;
            const hold = since > 0 ? Math.max(0, 1 - since / holdL) : 0;
            ctx.fillStyle = rgba(k > 0.5 ? F.pale : F.soft, (0.04 * cb + 0.16 * k + 0.08 * hold) * s);
            ctx.beginPath(); ctx.arc(x, y, 1.2 + k * 1.7, 0, 6.2832); ctx.fill();
            if (grown > 0 && hold > 0.05) {
              /* bonds toward right + down neighbours, growing outward */
              ctx.strokeStyle = rgba(F.mid, 0.11 * s * hold);
              ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + step * 0.5 * grown, y); ctx.stroke();
              ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + step * 0.5 * grown); ctx.stroke();
              ctx.beginPath(); ctx.moveTo(x + step, y); ctx.lineTo(x + step - step * 0.5 * grown, y); ctx.stroke();
              ctx.beginPath(); ctx.moveTo(x, y + step); ctx.lineTo(x, y + step - step * 0.5 * grown); ctx.stroke();
            }
          }
        }
        CG(cx, cy, Math.max(W, H) * 0.1 * scale, F.mid, 0.11 * s);
      },

      /* CB5 - LATTICE PULSE: the anneal wave travelling THROUGH the 3D cube
         lattice - the two favourite families in one object */
      latticepulse(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const df = Math.cbrt(Math.max(0.3, density));
        const NC = Math.max(3, Math.min(7, Math.round(4 * df)));
        const SP2 = Math.min(W, H) * 0.4 * scale * (4 / NC);
        const ry = tt * 0.012, rx = 0.46;
        const ZSPAN = NC * 1.8; /* the pulse's loop length along lattice z */
        const phZ = ((tt * 0.12) % ZSPAN) / ZSPAN;
        const nT = NF();
        const proj = (ix, iy, iz) => {
          let x = ix - (NC - 1) / 2, y = iy - (NC - 1) / 2, z = iz - (NC - 1) / 2;
          const x1 = x * Math.cos(ry) - z * Math.sin(ry);
          const z1 = x * Math.sin(ry) + z * Math.cos(ry);
          const y1 = y * Math.cos(rx) - z1 * Math.sin(rx);
          const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
          const k = 5.4 / (5.4 + z2);
          return [cx + x1 * SP2 * k, cy + y1 * SP2 * k, k, z];
        };
        ctx.lineWidth = 1;
        for (let ix = 0; ix < NC; ix += 1) for (let iy = 0; iy < NC; iy += 1) for (let iz = 0; iz < NC; iz += 1) {
          const a0 = proj(ix, iy, iz);
          let pulse = 0;
          /* cover widens the travelling slab too - a hairline pulse through
             a dense cage reads as nothing at any front count */
          const slab = 0.55 * (1 + cover * 0.9);
          for (let i = 0; i < nT; i += 1) pulse = Math.max(pulse, Math.exp(-Math.pow((a0[3] - (((phZ + i / nT) % 1) * ZSPAN - NC * 0.4)) / slab, 2)));
          const al = (0.075 * (1 + cover * 0.55) + 0.1 * pulse) * s * a0[2] * a0[2];
          if (ix + 1 < NC) { const b = proj(ix + 1, iy, iz); ctx.strokeStyle = rgba(pulse > 0.4 ? F.mid : F.soft, al); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          if (iy + 1 < NC) { const b = proj(ix, iy + 1, iz); ctx.strokeStyle = rgba(F.soft, al * 0.8); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          if (iz + 1 < NC) { const b = proj(ix, iy, iz + 1); ctx.strokeStyle = rgba(F.mid, al * 0.9); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          const nodeA = 0.1 * s * a0[2] * a0[2] * (1 + 2.2 * pulse);
          ctx.fillStyle = rgba(pulse > 0.4 ? F.pale : F.soft, Math.min(0.5, nodeA));
          ctx.beginPath(); ctx.arc(a0[0], a0[1], (1.2 + pulse * 1.6) * a0[2] * Math.min(2, scale + 0.5), 0, 6.2832); ctx.fill();
          /* every node wears a glo-sized halo (the wave phase can park the
             pulse off-lattice under reduced motion, so the dial must not
             depend on it) */
          glow(a0[0], a0[1], 6 * a0[2], F.mid, 0.05 * s * (0.5 + pulse));
          if (ix === 0 && iy === 0 && iz === 0) CG(cx, cy, SP2 * 1.5, F.mid, 0.05 * s);
          if (pulse > 0.4) glow(a0[0], a0[1], 12 * a0[2], F.mid, Math.min(0.5, (0.08 + 0.12 * Math.min(1.5, glo)) * s * pulse));
        }
      },
      /* CB6 - LATTICE FLIGHT: flying through an endless Euclidean cube
         lattice - nodes and struts stream past with perspective */
      latticeflight(tt) {
        const s = S(), F = FAM();
        const cx = W * 0.5 + DX() * 0.5, cy = H * 0.5 + DY() * 0.5;
        const GRID = Math.max(2, Math.min(4, Math.round(2 + density * 0.6))); /* lateral half-extent */
        const DEPTHN = 9;
        /* below crawl the flight HOLDS (hstars rule): perspective blows
           sub-pixel stream drift up to whole-pixel flicker on the hairline
           struts, so "almost still" must render as genuinely still */
        const zoff = speed >= 0.12 ? (tt * 0.14) % 1 : 0.5;
        const Fv = Math.min(W, H) * 0.5 * scale;
        ctx.lineWidth = 1;
        for (let gz = 0; gz < DEPTHN; gz += 1) {
          const z = gz + (1 - zoff);
          const k = 1 / z;
          if (k > 2.4) continue;
          const alpha = Math.min(0.14, 0.22 * k) * s;
          for (let gx = -GRID; gx <= GRID; gx += 1) {
            for (let gy = -GRID; gy <= GRID; gy += 1) {
              const px2 = Math.round(cx + gx * Fv * k), py2 = Math.round(cy + gy * Fv * k);
              /* strut to the next depth rank */
              const k2 = 1 / (z + 1);
              ctx.strokeStyle = rgba(F.soft, alpha * 0.7);
              ctx.beginPath(); ctx.moveTo(px2, py2); ctx.lineTo(cx + gx * Fv * k2, cy + gy * Fv * k2); ctx.stroke();
              /* lateral struts */
              if (gx < GRID) { ctx.strokeStyle = rgba(F.mid, alpha * 0.8); ctx.beginPath(); ctx.moveTo(px2, py2); ctx.lineTo(cx + (gx + 1) * Fv * k, py2); ctx.stroke(); }
              if (gy < GRID) { ctx.strokeStyle = rgba(F.soft, alpha * 0.8); ctx.beginPath(); ctx.moveTo(px2, py2); ctx.lineTo(px2, cy + (gy + 1) * Fv * k); ctx.stroke(); }
              const nd = Math.min(1, k * 1.4);
              ctx.fillStyle = rgba(F.pale, 0.2 * s * nd);
              ctx.beginPath(); ctx.arc(px2, py2, 1.1 + 2.2 * k * Math.min(2, scale + 0.5), 0, 6.2832); ctx.fill();
              if (k > 0.75) glow(px2, py2, 4.5 * k, F.mid, 0.06 * s);
            }
          }
        }
        CG(cx, cy, Math.min(W, H) * 0.15 * scale, F.mid, 0.08 * s);
      },

      /* DU2 - DUST HORIZON: a lit measured baseline breathing dust upward */
      dusthorizon(tt) {
        const s = S(), F = FAM();
        const y0 = AY() * 0.6 + H * 0.32;
        CG(AX(), y0 - H * 0.1, Math.max(W, H) * 0.2 * scale, F.soft, 0.06 * s);
        ctx.strokeStyle = rgba(F.soft, 0.16 * s);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(W, y0); ctx.stroke();
        const pitch = Math.max(64 * scale, 30);
        for (let x = (DX() % pitch); x < W; x += pitch) {
          ctx.strokeStyle = rgba(F.soft, 0.09 * s);
          ctx.beginPath(); ctx.moveTo(x, y0 - 4); ctx.lineTo(x, y0 + 4); ctx.stroke();
        }
        glow(AX(), y0, Math.max(W, H) * 0.2 * scale, F.mid, 0.12 * s);
        const n = Math.min(180, N(70));
        if (!motes || motes.length !== n) motes = Array.from({ length: n }, (_, i) => ({
          x: (i * 0.618) % 1, u: (i * 0.412) % 1, ph: i * 2.3, r: 1.6 + (i % 5) }));
        for (const m of motes) {
          const rise = ((m.u + tt * 0.032 * (0.6 + 0.4 * Math.sin(m.ph))) % 1);
          const y = y0 - rise * H * 0.55;
          const x = (m.x + 0.015 * Math.sin(tt * 0.03 + m.ph + rise * 4)) * W;
          const fadeD = Math.sin(Math.PI * Math.min(1, rise * 1.15)) * (0.45 + 0.55 * Math.sin(tt * 0.2 + m.ph));
          glow(x, y, m.r * scale, rise < 0.2 ? F.mid : F.pale, 0.2 * s * Math.max(0, fadeD));
        }
      },

      /* FR3 - BREATH HALO: one central halo inhaling and exhaling with a
         held pause - the annealing breath, meditative */
      breathhalo(tt) {
        const s = S(), F = FAM();
        CG(AX(), AY(), Math.max(W, H) * 0.3 * scale, F.soft, 0.045 * s);
        const cx = AX(), cy = AY();
        /* breath curve: 4s in, 2s hold, 5s out, 2s rest (13s cycle) */
        const c2 = tt % 13;
        let b;
        if (c2 < 4) b = c2 / 4;
        else if (c2 < 6) b = 1;
        else if (c2 < 11) b = 1 - (c2 - 6) / 5;
        else b = 0;
        const ease = b * b * (3 - 2 * b);
        const Rr = Math.min(W, H) * (0.16 + 0.1 * ease) * scale;
        const NR = Math.max(2, Math.min(9, N(3) + Math.round(cover * 3)));
        /* cover raises the rest-phase visibility floor: the halo never
           fades to near-nothing between breaths */
        const floor2 = 0.5 + 0.35 * cover;
        ctx.lineWidth = 1;
        for (let i = 0; i < NR; i += 1) {
          const rr2 = Rr * (1 + i * 0.34);
          ctx.strokeStyle = rgba(i % 2 ? F.soft : F.mid, (0.13 - i * 0.015) * s * (floor2 + (1 - floor2) * ease));
          ctx.beginPath(); ctx.arc(cx, cy, rr2, 0, 6.2832); ctx.stroke();
        }
        /* the central glows carry most of this draw's light - they must
           ride the coverage floor too, or the dial reads as dead here */
        glow(cx, cy, Rr * (1.7 + 0.5 * cover), F.mid, (0.07 + 0.06 * cover + 0.09 * ease) * s);
        glow(cx, cy, Rr * 0.5, F.pale, (0.1 + 0.08 * cover + 0.14 * ease) * s);
      },

      /* ============ 2026-07-27 R6d: 8 new draws (Maurits R6 order) ======== */

      /* AP15 - ANNEAL SWEEP: the settle front is ANGULAR - a slow arm
         sweeps around the anchor like a lighthouse, and the lattice stays
         annealed-bright for a while behind it. Rides cover (extra arms). */
      annealsweep(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const step = Math.max(50 * scale, 24) / Math.max(0.5, Math.sqrt(density));
        const arm = tt * 0.012; /* <=0.2 rad/s at speed 16 - motion gate */
        const nA = 1 + Math.round(cover * 2);
        const cb = covB();
        const R0 = Math.max(W, H) * (0.62 + 0.35 * cover); /* cover reaches the corners */
        for (let x = step / 2; x < W; x += step) {
          for (let y = step / 2; y < H; y += step) {
            const dx = x - cx, dy = y - cy;
            const d = Math.hypot(dx, dy);
            const fall = Math.max(0, 1 - d / R0);
            if (fall <= 0.02) continue;
            const th = Math.atan2(dy, dx);
            let k = 0, behind = 9;
            for (let i = 0; i < nA; i += 1) {
              /* angular distance BEHIND the sweeping arm (0 = on the arm) */
              const rel = (((arm + (i * 6.2832) / nA - th) % 6.2832) + 6.2832) % 6.2832;
              k = Math.max(k, Math.exp(-Math.pow(rel / 0.2, 2)));
              behind = Math.min(behind, rel);
            }
            const after = Math.exp(-behind / 1.9); /* settle memory */
            const a = (0.028 * cb + 0.1 * fall * after + 0.26 * k * fall) * s;
            ctx.fillStyle = rgba(k > 0.5 ? F.pale : after > 0.4 ? F.mid : F.soft, a);
            ctx.beginPath(); ctx.arc(x, y, 1.1 + (k + after * 0.4) * 1.8, 0, 6.2832); ctx.fill();
            if (k > 0.6 && fall > 0.3) glow(x, y, 5, F.mid, 0.08 * s * k);
          }
        }
        CG(cx, cy, Math.max(W, H) * 0.12 * scale, F.mid, 0.1 * s);
      },
      /* AP16 - KILN PATCHES: no single front at all - warm REGIONS anneal
         and cool like glass in a kiln, via drifting interference patches */
      kilnpatch(tt) {
        const s = S(), F = FAM();
        /* v8 M-04: cover drives the dot COUNT too - occupied area is the
           one signal that reads at a glance */
        const step = (Math.max(48 * scale, 22) / Math.max(0.5, Math.sqrt(density))) / (0.85 + cover * 0.45);
        const cb = covB();
        const t1 = tt * 0.05;
        const M = Math.max(W, H);
        for (let x = step / 2; x < W; x += step) {
          for (let y = step / 2; y < H; y += step) {
            const u = x / M, v2 = y / M;
            const n1 = Math.sin(u * 5.1 + t1) * Math.sin(v2 * 4.3 - t1 * 0.8);
            const n2 = Math.sin(u * 8.7 - t1 * 0.6 + 1.7) * Math.sin(v2 * 7.9 + t1 * 0.5);
            /* v8 M-04: cover must be identifiable AT A GLANCE - it now
               shifts the heat threshold, so the hot patch AREA visibly
               grows/shrinks (not just the brightness floor) */
            const heat = Math.max(0, n1 * 0.6 + n2 * 0.4 + cover * 0.42 - 0.16);
            const fall = Math.max(0, 1 - Math.hypot(x - AX(), y - AY()) / (M * 0.9));
            const a = (0.03 * cb + (0.05 + 0.2 * heat * heat) * (0.4 + 0.3 * cover + (0.6 - 0.3 * cover) * fall)) * s;
            ctx.fillStyle = rgba(heat > 0.55 ? F.pale : heat > 0.3 ? F.mid : F.soft, a);
            ctx.beginPath(); ctx.arc(x, y, 1.1 + heat * 2.2 + cover * 1.1, 0, 6.2832); ctx.fill();
            if (heat > 0.72) glow(x, y, 4 + 5 * heat, F.mid, 0.07 * s * heat);
          }
        }
        CG(AX(), AY(), M * 0.14 * scale, F.mid, 0.08 * s);
      },
      /* LT1 - KAGOME LATTICE: the trihexagonal weave (triangles + hexagon
         voids) - a lattice that is neither cubes nor spheres. Up-triangles
         of corner-node midpoints tile the plane into the kagome pattern. */
      kagome(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const a0 = Math.max(56 * scale, 30) / Math.max(0.6, Math.cbrt(density));
        const rowH = a0 * 0.866;
        const R0 = Math.max(W, H) * 0.9;
        ctx.lineWidth = 1;
        for (let ry = -1, y = -rowH; y < H + rowH; y += rowH, ry += 1) {
          for (let x = (((ry % 2) + 2) % 2) * (a0 / 2) - a0; x < W + a0; x += a0) {
            const d = Math.hypot(x + a0 / 2 - cx, y + rowH / 2 - cy);
            const fall = Math.max(0, 1 - d / R0);
            if (fall <= 0.02) continue;
            const br = 0.5 + 0.5 * Math.sin(tt * 0.045 + (x * 0.7 + y) * 0.013);
            const p = [[x + a0 / 2, y], [x + a0 * 0.75, y + rowH / 2], [x + a0 * 0.25, y + rowH / 2]];
            ctx.strokeStyle = rgba(F.soft, (0.05 + 0.13 * fall) * s);
            ctx.beginPath();
            ctx.moveTo(p[0][0], p[0][1]); ctx.lineTo(p[1][0], p[1][1]); ctx.lineTo(p[2][0], p[2][1]);
            ctx.closePath(); ctx.stroke();
            for (const [px, py] of p) {
              ctx.fillStyle = rgba(fall > 0.55 ? F.pale : F.soft, (0.06 + 0.16 * fall * br) * s);
              ctx.beginPath(); ctx.arc(px, py, 1.1 + fall * 1.4, 0, 6.2832); ctx.fill();
            }
            if (fall > 0.6 && br > 0.75) glow(p[0][0], p[0][1], 4.5, F.mid, 0.07 * s * fall);
          }
        }
        CG(cx, cy, Math.max(W, H) * 0.13 * scale, F.mid, 0.09 * s);
      },
      /* LT2 - QUASICRYSTAL: five-fold de Bruijn interference - a lattice
         with local order and NO repeating cell (Penrose rosettes emerge).
         Dots brighten where the five plane waves agree. */
      quasicrystal(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        /* >=3.5 grid samples per wavelength or the rosettes alias away */
        const step = Math.max(24 * scale, 12) / Math.max(0.6, Math.sqrt(density));
        const lam = Math.max(W, H) * 0.09 * scale;
        const ph = tt * 0.03;
        const dirs = [];
        for (let i = 0; i < 5; i += 1) dirs.push([Math.cos((i * 6.2832) / 5), Math.sin((i * 6.2832) / 5)]);
        /* fixed per-wave offsets: WITHOUT them all five waves agree only at
           the anchor and the "lattice" collapses to one central blob */
        const PHI = [0, 1.7, 3.1, 4.2, 5.9];
        const R0 = Math.max(W, H);
        for (let x = step / 2; x < W; x += step) {
          for (let y = step / 2; y < H; y += step) {
            let sum = 0;
            for (let i = 0; i < 5; i += 1) {
              sum += Math.cos((((x - cx) * dirs[i][0] + (y - cy) * dirs[i][1]) / lam) + PHI[i] + ph * (i % 2 ? 1 : -1));
            }
            const q = Math.max(0, (Math.abs(sum) - 1.1) / 3.9); /* alignment peaks */
            if (q < 0.04) continue;
            const fall = Math.max(0, 1 - Math.hypot(x - cx, y - cy) / R0);
            ctx.fillStyle = rgba(q > 0.55 ? F.pale : q > 0.25 ? F.mid : F.soft, (0.06 + 0.34 * q) * s * (0.7 + 0.3 * fall));
            ctx.beginPath(); ctx.arc(x, y, 1 + q * 2.6 * Math.min(2, scale + 0.5), 0, 6.2832); ctx.fill();
            if (q > 0.7) glow(x, y, 4 + 6 * q, F.mid, 0.09 * s * q);
          }
        }
        CG(cx, cy, Math.max(W, H) * 0.12 * scale, F.mid, 0.08 * s);
      },
      /* S7 - EMBER HORIZON: the slow sun sits ON a horizon - atmosphere
         bands breathe above it, a soft mirror shimmer answers below */
      emberhorizon(tt) {
        const s = S(), F = FAM();
        const hy2 = H * (0.55 + (posy - 0.5) * 0.5);
        const sx = AX();
        const breathe2 = 1 + 0.05 * Math.sin(tt * 0.02);
        const R = Math.min(W, H) * 0.2 * scale * breathe2;
        CG(sx, hy2 - R * 0.15, R * 2.6, F.soft, 0.1 * s);
        glow(sx, hy2 - R * 0.2, R, F.mid, 0.5 * s);
        glow(sx, hy2 - R * 0.22, R * 0.45, F.pale, 0.6 * s);
        const NB = Math.max(3, Math.min(9, N(5)));
        for (let i = 0; i < NB; i += 1) {
          const by = hy2 - (i + 1) * H * 0.055 * scale;
          const w2 = 0.5 + 0.5 * Math.sin(tt * 0.03 + i * 1.9);
          ctx.fillStyle = rgba(i % 2 ? F.soft : F.mid, (0.05 - i * 0.004) * s * (0.5 + 0.5 * w2));
          ctx.fillRect(0, by, W, Math.max(2, H * 0.016));
        }
        ctx.strokeStyle = rgba(F.soft, 0.2 * s);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, hy2); ctx.lineTo(W, hy2); ctx.stroke();
        glow(sx, hy2, R * 1.4, F.mid, 0.16 * s);
        glow(sx, hy2 + R * 0.5, R * 0.9, F.soft, 0.1 * s);
      },
      /* S8 - SUN THROUGH BLINDS: the wall wash of a low sun crossed by
         soft slat shadows - the architectural morning-window read */
      sunblinds(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const R = Math.max(W, H) * 0.55 * scale;
        CG(cx, cy, R, F.mid, 0.12 * s);
        glow(cx, cy, R * 0.4, F.pale, 0.2 * s);
        const pitch = Math.max(44 * scale, 26) / Math.max(0.6, Math.sqrt(density));
        const tilt = (posx - 0.5) * 0.35;
        const sway = Math.sin(tt * 0.02) * pitch * 0.18;
        for (let y = -H * 0.5; y < H * 1.5; y += pitch) {
          const yy = y + sway;
          /* slats live only INSIDE the wash and die off fast - the read is
             shadows crossing a pool of sun, not striped wallpaper */
          const lit = Math.pow(Math.max(0, 1 - Math.abs(yy - cy) / (R * 0.72)), 1.6);
          if (lit <= 0.03) continue;
          ctx.save();
          ctx.translate(0, yy); ctx.rotate(tilt);
          const g2 = ctx.createLinearGradient(cx - R * 0.8, 0, cx + R * 0.8, 0);
          g2.addColorStop(0, rgba(F.soft, 0));
          g2.addColorStop(0.5, rgba(lit > 0.7 ? F.pale : F.mid, 0.11 * s * lit));
          g2.addColorStop(1, rgba(F.soft, 0));
          ctx.fillStyle = g2;
          ctx.fillRect(-W * 0.2, 0, W * 1.4, pitch * 0.42);
          ctx.restore();
        }
      },
      /* FR4 - CAUSTIC POOL: light off water thrown onto a ceiling - a
         slowly drifting luminous web where three wave sets cancel */
      causticpool(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const step = Math.max(20 * scale, 10) / Math.max(0.6, Math.sqrt(density));
        const t1 = tt * 0.04;
        const lam = Math.max(W, H) * 0.16 * scale;
        const R0 = Math.max(W, H) * 0.75;
        for (let x = step / 2; x < W; x += step) {
          for (let y = step / 2; y < H; y += step) {
            const w1 = Math.sin(((x * 0.71 + y * 0.71) / lam) * 6.28 + t1);
            const w2 = Math.sin(((x * -0.45 + y * 0.89) / lam) * 5.1 - t1 * 0.8 + 1.3);
            const w3 = Math.sin(((x * 0.95 - y * 0.31) / lam) * 4.3 + t1 * 0.6 + 2.6);
            const c2 = Math.pow(Math.max(0, 1 - Math.abs(w1 + w2 + w3) / 1.35), 2.4);
            if (c2 < 0.05) continue;
            const fall = Math.max(0.2, 1 - Math.hypot(x - cx, y - cy) / R0);
            ctx.fillStyle = rgba(c2 > 0.6 ? F.pale : F.soft, (0.05 + 0.34 * c2) * s * fall);
            ctx.beginPath(); ctx.arc(x, y, 1.1 + c2 * 3, 0, 6.2832); ctx.fill();
            if (c2 > 0.75) glow(x, y, 4.5, F.mid, 0.07 * s * c2);
          }
        }
        CG(cx, cy, Math.max(W, H) * 0.18 * scale, F.mid, 0.07 * s);
      },
      /* FR5 - PHYLLOTAXIS BLOOM: the sunflower spiral (golden angle) -
         organic order that is neither grid nor sphere; the whole bloom
         turns imperceptibly while seeds twinkle */
      phyllotaxis(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const NP = Math.min(700, N(480));
        const rot = tt * 0.008; /* whole-field turn - motion-safe at 16x */
        const GA = 2.39996;
        const sp2 = Math.max(W, H) * 0.02 * scale;
        for (let i = 0; i < NP; i += 1) {
          const r = sp2 * Math.sqrt(i);
          const th = i * GA + rot;
          const x = cx + r * Math.cos(th), y = cy + r * Math.sin(th);
          if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
          const fade = Math.max(0, 1 - r / (Math.max(W, H) * 0.8));
          if (fade <= 0.02) continue;
          /* shallow twinkle: a deep one hides most seeds and the bloom
             reads as one sparse parastichy ring instead of a spiral */
          const tw = 0.82 + 0.18 * Math.sin(tt * 0.07 + i * 0.618);
          const big = i % 13 === 0;
          if (big) {
            glow(x, y, 7 * (0.6 + fade), F.mid, 0.2 * s * fade * tw);
          } else {
            /* SOLID warm dots: day-lumen glows run white-hot and vanish
               on the pale ground - fills keep the spiral readable */
            ctx.fillStyle = rgba(fade > 0.55 ? F.mid : F.soft, (0.12 + 0.14 * fade) * s * tw);
            ctx.beginPath(); ctx.arc(x, y, 1.5 + fade * 1.7, 0, 6.2832); ctx.fill();
          }
        }
        CG(cx, cy, Math.max(W, H) * 0.1 * scale, F.mid, 0.1 * s);
      },

      /* ============ 2026-07-31: 10 new draws off Maurits's keepers ======= */

      /* S9 - CORONAL SUN: the slow sun grows a breathing corona of
         hairline streamers; the whole crown turns imperceptibly */
      coronalsun(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const R = Math.min(W, H) * 0.16 * scale * (1 + 0.04 * Math.sin(tt * 0.02));
        CG(cx, cy, R * 3.2, F.soft, 0.08 * s);
        glow(cx, cy, R, F.mid, 0.5 * s);
        glow(cx, cy, R * 0.45, F.pale, 0.6 * s);
        const NS = Math.max(8, Math.min(42, N(22)));
        const rot = tt * 0.009; /* 0.144 rad/s at dial 16 - motion-safe */
        ctx.lineWidth = 1;
        for (let i = 0; i < NS; i += 1) {
          const th = rot + (i * 6.2832) / NS + 0.35 * Math.sin(i * 2.1);
          const breathe = 0.72 + 0.28 * Math.sin(tt * 0.045 + i * 1.7);
          const r1 = R * 1.15;
          const r2 = R * (1.5 + 1.3 * breathe) * (i % 3 === 0 ? 1.25 : 1);
          const g2 = ctx.createLinearGradient(cx + Math.cos(th) * r1, cy + Math.sin(th) * r1, cx + Math.cos(th) * r2, cy + Math.sin(th) * r2);
          g2.addColorStop(0, rgba(F.pale, 0.34 * s * breathe));
          g2.addColorStop(1, rgba(F.mid, 0));
          ctx.strokeStyle = g2;
          ctx.beginPath(); ctx.moveTo(cx + Math.cos(th) * r1, cy + Math.sin(th) * r1); ctx.lineTo(cx + Math.cos(th) * r2, cy + Math.sin(th) * r2); ctx.stroke();
          if (i % 3 === 0) glow(cx + Math.cos(th) * r2, cy + Math.sin(th) * r2, 2.6, F.pale, 0.14 * s * breathe);
        }
      },
      /* AP17 - ANNEAL RAIN: sites take their lattice place by FALLING in
         and locking with a landing flash - order arriving from motion.
         (PULSE clock; cover raises the active fraction + settled floor.) */
      annealrain(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const step = Math.max(52 * scale, 24) / Math.max(0.5, Math.sqrt(density));
        const cb = covB();
        const cyc = 14; /* > the audit's speed-8 sample window, anti-alias */
        const R0 = Math.max(W, H) * 0.95;
        for (let x = step / 2; x < W; x += step) {
          for (let y = step / 2; y < H; y += step) {
            const seed = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
            const ph0 = seed - Math.floor(seed);
            /* the ACTIVE gate needs its own hash - sharing ph0 made the
               falling window and the active set disjoint at some frames
               (no landing flashes existed at all: dead glo dial) */
            const seed2 = (seed * 1.7) - Math.floor(seed * 1.7);
            const fall = Math.max(0.2, 1 - Math.hypot(x - cx, y - cy) / R0);
            const active = seed2 < 0.25 + 0.6 * cover;
            const p = (tt / cyc + ph0) % 1;
            const falling = active && p < 0.22;
            const fk = falling ? p / 0.22 : 1;
            /* whole-pixel drop (hstars rule): sub-pixel fall drift must
               not flicker at crawl speeds */
            const drop = Math.round((1 - fk) * (1 - fk) * H * 0.14);
            const a = (falling ? 0.24 : (active ? 0.1 * cb : 0.03 * cb) + 0.04) * s * (0.5 + 0.5 * fall);
            ctx.fillStyle = rgba(falling ? F.pale : F.soft, a);
            ctx.beginPath(); ctx.arc(x, y - drop, falling ? 1.7 : 1.2 + 0.5 * cover, 0, 6.2832); ctx.fill();
            if (falling && fk > 0.85) glow(x, y, 4.5, F.mid, 0.1 * s);
          }
        }
        CG(cx, cy, Math.max(W, H) * 0.13 * scale, F.mid, 0.08 * s);
      },
      /* AP18 - KINTSUGI SEAMS: hairline cracks radiate from the anchor;
         a healing front travels each one and leaves a bright settled
         seam - the annealing story told on fracture lines */
      kintsugi(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const cb = covB(), nT = NF();
        /* cover grows the CRACK COUNT - occupied area at a glance */
        const NC2 = Math.max(3, Math.min(12, Math.round(N(5) * (0.75 + cover * 0.8))));
        const SEG = 7;
        const cyc = 11;
        for (let c2 = 0; c2 < NC2; c2 += 1) {
          let px = cx, py = cy;
          const baseTh = (c2 * 6.2832) / NC2 + 0.7 * Math.sin(c2 * 3.7);
          const pts = [[px, py]];
          for (let k = 1; k <= SEG; k += 1) {
            const th = baseTh + 0.5 * Math.sin(c2 * 5.1 + k * 2.3);
            const len = Math.max(W, H) * (0.09 + 0.02 * ((k * 7 + c2 * 3) % 4)) * scale;
            px += Math.cos(th) * len; py += Math.sin(th) * len;
            pts.push([px, py]);
          }
          /* ONE leading front per crack (a max over the train collapsed
             the whole animation to a near-static sawtooth); the train
             shows as extra healing sparks trailing the lead */
          const lead = (tt / cyc + c2 * 0.13) % 1;
          const fseg = lead * SEG;
          for (let i = 1; i < nT; i += 1) {
            const q = Math.max(0, fseg - (i * SEG) / (nT * 2.5));
            const k2 = Math.min(SEG - 1, Math.floor(q));
            const fr2 = q - k2;
            const tx = pts[k2][0] + (pts[k2 + 1][0] - pts[k2][0]) * fr2;
            const ty2 = pts[k2][1] + (pts[k2 + 1][1] - pts[k2][1]) * fr2;
            glow(tx, ty2, 3.4, F.mid, 0.1 * s);
          }
          for (let k = 0; k < SEG; k += 1) {
            const done = Math.min(1, Math.max(0, fseg - k));
            ctx.lineWidth = 1.4;
            if (done <= 0) {
              ctx.strokeStyle = rgba(F.soft, 0.05 * cb * s);
              ctx.beginPath(); ctx.moveTo(pts[k][0], pts[k][1]); ctx.lineTo(pts[k + 1][0], pts[k + 1][1]); ctx.stroke();
              continue;
            }
            const ex = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * done;
            const ey = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * done;
            ctx.strokeStyle = rgba(F.mid, 0.22 * s);
            ctx.beginPath(); ctx.moveTo(pts[k][0], pts[k][1]); ctx.lineTo(ex, ey); ctx.stroke();
            if (done < 1) glow(ex, ey, 5, F.pale, 0.16 * s);
            else glow((pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2, 2.2, F.mid, 0.05 * s);
          }
        }
        CG(cx, cy, Math.max(W, H) * 0.12 * scale, F.mid, 0.09 * s);
      },
      /* HY11 - POINCARE DISK: the flat hyperbolic disk itself - rings at
         tanh distances crowd toward the rim, straight geodesic diameters
         turn imperceptibly, vertices spark near the horizon */
      poincare(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const R = Math.min(W, H) * 0.42 * scale;
        const rot = tt * 0.008;
        const breathe = 1 + 0.1 * Math.sin(tt * 0.03);
        const NR2 = Math.max(5, Math.min(16, N(9)));
        const NSp = Math.max(6, Math.min(18, N(6) * 2));
        ctx.lineWidth = 1;
        ctx.strokeStyle = rgba(F.mid, 0.22 * s);
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.stroke();
        for (let k = 1; k <= NR2; k += 1) {
          const r = R * Math.tanh((k * 0.5 * breathe) / 2);
          const fade = 1 - (r / R) * 0.55;
          ctx.strokeStyle = rgba(k % 3 === 0 ? F.mid : F.soft, 0.13 * s * fade);
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832); ctx.stroke();
        }
        for (let i = 0; i < NSp; i += 1) {
          const th = rot + (i * 3.1416) / NSp;
          ctx.strokeStyle = rgba(F.soft, 0.1 * s);
          ctx.beginPath(); ctx.moveTo(cx - Math.cos(th) * R, cy - Math.sin(th) * R); ctx.lineTo(cx + Math.cos(th) * R, cy + Math.sin(th) * R); ctx.stroke();
        }
        const rEdge = R * Math.tanh((NR2 * 0.5 * breathe) / 2);
        for (let i = 0; i < NSp * 2; i += 1) {
          const th = rot + (i * 3.1416) / NSp;
          const tw = 0.6 + 0.4 * Math.sin(tt * 0.06 + i);
          glow(cx + Math.cos(th) * rEdge, cy + Math.sin(th) * rEdge, 2.8, F.pale, 0.16 * s * tw);
        }
        CG(cx, cy, R * 0.8, F.mid, 0.07 * s);
      },
      /* LT3 - WOVEN LATTICE: threads pass OVER and UNDER - a textile
         weave, neither cubes nor spheres; gentle thread wobble */
      weavelattice(tt) {
        const s = S(), F = FAM();
        const pitch = Math.max(64 * scale, 30) / Math.max(0.6, Math.sqrt(density));
        const drift = tt * 0.01;
        const cx = AX(), cy = AY(), R0 = Math.max(W, H) * 0.95;
        ctx.lineWidth = Math.max(1.5, 2.2 * Math.min(scale, 1.6));
        for (let y = pitch / 2, ry = 0; y < H; y += pitch, ry += 1) {
          const wob = Math.sin(drift + ry) * 2;
          for (let x = -pitch; x < W + pitch; x += pitch) {
            const over = ((ry + Math.round(x / pitch)) % 2) === 0;
            const fall = Math.max(0.12, 1 - Math.hypot(x - cx, y - cy) / R0);
            ctx.strokeStyle = rgba(over ? F.mid : F.soft, (over ? 0.16 : 0.1) * s * fall);
            const gap = over ? 0.06 : 0.2;
            ctx.beginPath(); ctx.moveTo(x + pitch * gap, y + wob); ctx.lineTo(x + pitch * (1 - gap), y + wob); ctx.stroke();
          }
        }
        for (let x = pitch / 2, rx2 = 0; x < W; x += pitch, rx2 += 1) {
          const wob = Math.cos(drift + rx2) * 2;
          for (let y = -pitch; y < H + pitch; y += pitch) {
            const over = ((rx2 + Math.round(y / pitch)) % 2) === 1;
            const fall = Math.max(0.12, 1 - Math.hypot(x - cx, y - cy) / R0);
            ctx.strokeStyle = rgba(over ? F.mid : F.soft, (over ? 0.16 : 0.1) * s * fall);
            const gap = over ? 0.06 : 0.2;
            ctx.beginPath(); ctx.moveTo(x + wob, y + pitch * gap); ctx.lineTo(x + wob, y + pitch * (1 - gap)); ctx.stroke();
          }
        }
        const NG = Math.min(36, N(14));
        for (let i = 0; i < NG; i += 1) {
          const gx = (Math.floor(i * 2.618) % Math.max(2, Math.floor(W / pitch))) * pitch + pitch / 2;
          const gy = (Math.floor(i * 1.618) % Math.max(2, Math.floor(H / pitch))) * pitch + pitch / 2;
          const tw = 0.5 + 0.5 * Math.sin(tt * 0.07 + i * 1.3);
          glow(gx, gy, 3, F.pale, 0.12 * s * tw);
        }
        CG(cx, cy, Math.max(W, H) * 0.14 * scale, F.mid, 0.08 * s);
      },
      /* LT4 - VORONOI GLASS: luminous cell boundaries around slowly
         drifting seeds - organic cells, no repeating unit */
      voronoiglass(tt) {
        const s = S(), F = FAM();
        const NS2 = Math.max(6, Math.min(22, N(12)));
        if (!motes || motes.length !== NS2 || !motes.vg) {
          motes = Array.from({ length: NS2 }, (_, i) => ({ x: (i * 0.618 + 0.13) % 1, y: (i * 0.383 + 0.29) % 1, ph: i * 1.9 }));
          motes.vg = true;
        }
        const step = Math.max(16 * scale, 10);
        const pts = motes.map((m) => [(m.x + 0.03 * Math.sin(tt * 0.02 + m.ph)) * W, (m.y + 0.03 * Math.cos(tt * 0.017 + m.ph)) * H]);
        const cx = AX(), cy = AY(), R0 = Math.max(W, H);
        for (let x = step / 2; x < W; x += step) {
          for (let y = step / 2; y < H; y += step) {
            let d1 = 1e18, d2 = 1e18;
            for (let i = 0; i < pts.length; i += 1) {
              const dx = x - pts[i][0], dy = y - pts[i][1];
              const d = dx * dx + dy * dy;
              if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
            }
            const edge = Math.sqrt(d2) - Math.sqrt(d1);
            const k = Math.exp(-edge / (12 + 10 * scale));
            if (k < 0.08) continue;
            const fall = Math.max(0.25, 1 - Math.hypot(x - cx, y - cy) / R0);
            ctx.fillStyle = rgba(k > 0.5 ? F.pale : F.soft, (0.05 + 0.22 * k) * s * fall);
            ctx.beginPath(); ctx.arc(x, y, 0.9 + k * 2, 0, 6.2832); ctx.fill();
          }
        }
        for (let i = 0; i < pts.length; i += 1) glow(pts[i][0], pts[i][1], 3.4, F.mid, 0.12 * s);
        CG(cx, cy, Math.max(W, H) * 0.16 * scale, F.soft, 0.06 * s);
      },
      /* CB8 - LATTICE TIDE: the Q1 cage breathing on AP14's full tide -
         spacing exhales from the centre, holds, returns. (PULSE clock.) */
      latticetide(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const df = Math.cbrt(Math.max(0.3, density));
        const NC = Math.max(3, Math.min(7, Math.round(4 * df)));
        const ph = (tt % 22) / 22;
        const outPh = Math.min(1, ph / 0.45);
        const inPh = Math.max(0, Math.min(1, (ph - 0.5) / 0.45));
        const breath = ph < 0.5 ? outPh * outPh * (3 - 2 * outPh) : 1 - inPh * inPh * (3 - 2 * inPh);
        const SP2 = Math.min(W, H) * (0.3 + 0.12 * breath) * scale * (4 / NC);
        const ry = tt * 0.011, rx = 0.44;
        const cb = covB();
        const proj = (ix, iy, iz) => {
          let x = ix - (NC - 1) / 2, y = iy - (NC - 1) / 2, z = iz - (NC - 1) / 2;
          const x1 = x * Math.cos(ry) - z * Math.sin(ry);
          const z1 = x * Math.sin(ry) + z * Math.cos(ry);
          const y1 = y * Math.cos(rx) - z1 * Math.sin(rx);
          const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
          const k = 5.4 / (5.4 + z2);
          return [cx + x1 * SP2 * k, cy + y1 * SP2 * k, k];
        };
        ctx.lineWidth = 1;
        for (let ix = 0; ix < NC; ix += 1) for (let iy = 0; iy < NC; iy += 1) for (let iz = 0; iz < NC; iz += 1) {
          const a0 = proj(ix, iy, iz);
          const al = (0.07 * cb + 0.07 * breath) * s * a0[2] * a0[2];
          if (ix + 1 < NC) { const b = proj(ix + 1, iy, iz); ctx.strokeStyle = rgba(F.soft, al); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          if (iy + 1 < NC) { const b = proj(ix, iy + 1, iz); ctx.strokeStyle = rgba(F.soft, al * 0.85); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          if (iz + 1 < NC) { const b = proj(ix, iy, iz + 1); ctx.strokeStyle = rgba(F.mid, al * 0.9); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          ctx.fillStyle = rgba(breath > 0.6 ? F.pale : F.soft, Math.min(0.5, (0.1 + 0.12 * breath) * s * a0[2] * a0[2]));
          ctx.beginPath(); ctx.arc(a0[0], a0[1], (1.2 + breath) * a0[2] * Math.min(2, scale + 0.5), 0, 6.2832); ctx.fill();
          glow(a0[0], a0[1], 5.5 * a0[2], F.mid, 0.05 * s * (0.4 + breath));
        }
        CG(cx, cy, SP2 * 1.4, F.mid, (0.05 + 0.06 * (1 - breath)) * s);
      },
      /* DU4 - EMBER DRIFT: embers rise off a lit baseline with short
         cooling trails - the dust family, warmer */
      emberdrift(tt) {
        const s = S(), F = FAM();
        const y0 = H * (0.68 + (posy - 0.5) * 0.4);
        CG(AX(), y0, Math.max(W, H) * 0.22 * scale, F.mid, 0.09 * s);
        ctx.strokeStyle = rgba(F.soft, 0.14 * s); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(W, y0); ctx.stroke();
        const n = Math.min(140, N(48));
        if (!motes || motes.length !== n) {
          motes = Array.from({ length: n }, (_, i) => ({ x: (i * 0.618) % 1, u: (i * 0.412) % 1, ph: i * 2.3, r: 1.3 + (i % 4) * 0.7 }));
        }
        for (const m of motes) {
          const rise = (m.u + tt * 0.011 * (0.5 + 0.5 * Math.sin(m.ph))) % 1;
          const y = y0 - rise * H * 0.6;
          const x = (m.x + 0.02 * Math.sin(tt * 0.025 + m.ph + rise * 5)) * W + DX() * 0.3;
          const heat = Math.max(0, 1 - rise * 1.25);
          const col = heat > 0.55 ? F.pale : heat > 0.25 ? F.mid : F.soft;
          const ty = y + 6 + 8 * (1 - heat);
          const g2 = ctx.createLinearGradient(x, y, x, ty);
          g2.addColorStop(0, rgba(col, 0.3 * s * (0.3 + 0.7 * heat)));
          g2.addColorStop(1, rgba(col, 0));
          ctx.strokeStyle = g2; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, ty); ctx.stroke();
          glow(x, y, m.r * scale * (0.7 + heat * 0.7), col, (0.1 + 0.22 * heat) * s);
        }
      },
      /* FR6 - MOIRE RINGS: two ring sets on slowly counter-orbiting
         centres - the interference lobe wanders, hypnotic and lawful */
      moirerings(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const NR2 = Math.max(8, Math.min(30, N(16)));
        const pitch = Math.max(24 * scale, 12);
        const off = Math.min(W, H) * 0.06 * scale;
        const a1 = tt * 0.006, a2 = -tt * 0.0075;
        const c1x = cx + Math.cos(a1) * off, c1y = cy + Math.sin(a1) * off;
        const c2x = cx + Math.cos(a2 + 3.1416) * off, c2y = cy + Math.sin(a2 + 3.1416) * off;
        ctx.lineWidth = 1;
        for (let k = 1; k <= NR2; k += 1) {
          const r = k * pitch * 1.9;
          ctx.strokeStyle = rgba(F.soft, 0.09 * s);
          ctx.beginPath(); ctx.arc(c1x, c1y, r, 0, 6.2832); ctx.stroke();
          ctx.strokeStyle = rgba(F.mid, 0.08 * s);
          ctx.beginPath(); ctx.arc(c2x, c2y, r, 0, 6.2832); ctx.stroke();
        }
        glow((c1x + c2x) / 2, (c1y + c2y) / 2, Math.min(W, H) * 0.09 * scale, F.pale, 0.14 * s);
        CG(cx, cy, Math.min(W, H) * 0.3 * scale, F.mid, 0.06 * s);
      },
      /* FR7 - HEX BLOOM: hexagonal wavefronts ripple out over a faint
         settled hex lattice - the halo family gone crystalline.
         (PULSE clock; cover adds fronts + raises the settled floor.) */
      hexbloom(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const n = NF(), cb = covB();
        const SPAN2 = Math.max(W, H) * 1.05 * Math.min(1.5, Math.max(0.5, scale));
        /* below crawl the bloom HOLDS (hstars rule): huge hexagons turn
           sub-pixel drift into thousands of AA flips otherwise */
        const ph = speed >= 0.12 ? (tt * 0.05) % 1 : 0.35;
        const hex = (r, rot2, alpha, col) => {
          ctx.strokeStyle = rgba(col, alpha);
          ctx.beginPath();
          for (let k = 0; k <= 6; k += 1) {
            const th = rot2 + (k * 6.2832) / 6;
            /* integer px (R3 saturation class): a 1px front shift on a
               1500px hexagon flips thousands of AA pixels at crawl */
            const px = Math.round(cx + Math.cos(th) * r), py = Math.round(cy + Math.sin(th) * r);
            if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        };
        ctx.lineWidth = 1.3;
        const NR3 = Math.max(3, Math.min(9, N(5)));
        for (let k = 1; k <= NR3; k += 1) hex(k * SPAN2 * 0.09, 0.26, 0.045 * cb * s, F.soft);
        for (let i = 0; i < n; i += 1) {
          const p = (ph + i / n) % 1;
          const fade = Math.sin(3.1416 * Math.min(1, p * 1.15));
          const r = Math.round(Math.max(2, p * SPAN2));
          hex(r, 0.26, 0.16 * s * fade, F.mid);
          for (let k = 0; k < 6; k += 1) {
            const th = 0.26 + (k * 6.2832) / 6;
            glow(Math.round(cx + Math.cos(th) * r), Math.round(cy + Math.sin(th) * r), 3.2, F.pale, 0.12 * s * fade);
          }
        }
        CG(cx, cy, Math.max(W, H) * 0.11 * scale, F.mid, 0.1 * s);
      },

      /* ============ 2026-08-01: 5 new draws off the recorded keepers ======
         (favorites on file: Q1+Q8 lattices, slow suns S1 top, halos, W8
         anneal; standing asks: dust, breath-to-core, hyperbolic) */

      /* S10 - SUN LADDER (slow-sun DNA): horizontal light rungs stacked
         from the horizon; the sun climbs through them and each rung it
         passes ignites, then settles - the day's climb as an instrument.
         Drift only, no rotation. */
      sunladder(tt) {
        const s = S(), F = FAM();
        const cx = AX(), dy = DY(); /* posy rides the whole ladder band */
        const NR = Math.max(4, Math.min(12, N(7)));
        const climb = 0.5 + 0.5 * Math.sin(tt * 0.011); /* full climb ~9.5min at dial 1 */
        const sunY = H * (0.86 - 0.62 * climb) + dy;
        const cb = covB();
        ctx.lineWidth = 1;
        for (let k = 0; k < NR; k += 1) {
          const y = Math.round(H * (0.86 - (k * 0.62) / Math.max(1, NR - 1)) + dy);
          const passed = sunY < y;
          const near = Math.max(0, 1 - Math.abs(sunY - y) / (H * 0.06));
          const a = (passed ? 0.1 * cb : 0.04 * cb) + 0.3 * near;
          const g2 = ctx.createLinearGradient(cx - W * 0.42, y, cx + W * 0.42, y);
          g2.addColorStop(0, rgba(F.soft, 0));
          g2.addColorStop(0.5, rgba(near > 0.2 ? F.pale : F.soft, a * s));
          g2.addColorStop(1, rgba(F.soft, 0));
          ctx.strokeStyle = g2;
          ctx.beginPath(); ctx.moveTo(cx - W * 0.42, y); ctx.lineTo(cx + W * 0.42, y); ctx.stroke();
          if (near > 0.2) glow(cx, y, 5 + 9 * near, F.pale, 0.12 * s * near);
        }
        glow(cx, sunY, Math.min(W, H) * 0.055 * scale, F.mid, 0.55 * s);
        glow(cx, sunY, Math.min(W, H) * 0.024 * scale, F.pale, 0.7 * s);
        CG(cx, H * 0.62 + dy, Math.max(W, H) * 0.16 * scale, F.soft, 0.07 * s);
      },

      /* H7 - RING RIPPLE (halo DNA + anneal settle): rings emit from the
         anchor, decelerate, and LOCK into a standing halo set - order
         arriving as a ripple. PULSE clock; cover = concurrent rings via
         NF + settled-set floor via covB. Emission at dial 16 = 8/cyc13
         = 0.62 Hz, x4 fronts still < 3 Hz. */
      ringripple(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const Rmax = Math.max(W, H) * 0.52 * scale;
        const cb = covB(), nT = NF();
        const cyc = 13;
        const NSET = Math.max(3, Math.min(9, N(5)));
        ctx.lineWidth = 1.2;
        /* the settled standing set: tanh spacing (rings crowd outward) */
        for (let k = 1; k <= NSET; k += 1) {
          const r = Math.round(Rmax * Math.tanh(k / (NSET * 0.62)));
          ctx.strokeStyle = rgba(k % 2 ? F.soft : F.mid, 0.055 * cb * s);
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832); ctx.stroke();
        }
        /* travelling rings: decelerating radius (ease-out = settling) */
        for (let i = 0; i < nT; i += 1) {
          const p = ((tt / cyc + i / nT) % 1);
          const ease = 1 - (1 - p) * (1 - p);
          const r = Math.round(Rmax * ease);
          const fade = Math.sin(3.1416 * Math.min(1, p * 1.1));
          ctx.strokeStyle = rgba(F.mid, 0.2 * s * fade);
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832); ctx.stroke();
          glow(cx + r, cy, 3, F.pale, 0.13 * s * fade);
          glow(cx - r, cy, 3, F.pale, 0.13 * s * fade);
        }
        CG(cx, cy, Rmax * 0.3, F.mid, 0.09 * s);
      },

      /* AP19 - ANNEAL BASIN (anneal DNA): the energy landscape itself -
         scattered hot sites roll DOWN into concentric shells around the
         basin and lock; entropy cooling into order. PULSE clock. */
      annealbasin(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const cb = covB();
        const cyc = 12;
        const NS2 = Math.max(20, Math.min(72, N(42))); /* v11 M-02: activity read as localized */
        const Rout = Math.max(W, H) * 0.5 * scale;
        for (let i = 0; i < NS2; i += 1) {
          const seed = Math.sin(i * 127.1) * 43758.5453;
          const h1 = seed - Math.floor(seed);
          const h2 = (seed * 1.7) - Math.floor(seed * 1.7);
          const th = h1 * 6.2832;
          const shell = Rout * (0.12 + 0.3 * (i % 3) * 0.5);
          /* below crawl the basin HOLDS (hexbloom/du5 precedent): an honest
             static baseline makes the speed dial's ratio measurable */
          const p = speed >= 0.12 ? ((tt / cyc) + h2) % 1 : h2;
          /* roll phase: first 30% of the cycle travels in, rest = locked */
          const roll = Math.min(1, p / 0.3);
          const ease = 1 - (1 - roll) * (1 - roll);
          const r = Rout * (1 - 0.02 * h2) - (Rout - shell) * ease;
          const x = cx + Math.cos(th) * r, y = cy + Math.sin(th) * r;
          const hot = roll < 1;
          ctx.fillStyle = rgba(hot ? F.pale : F.soft, (hot ? 0.34 : 0.09 * cb) * s);
          ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), hot ? 2.4 : 1.7, 0, 6.2832); ctx.fill();
          /* liveness: rolling sites tow a 2-ghost trail so the descent READS */
          if (hot) {
            for (let g2 = 1; g2 <= 2; g2 += 1) {
              const eg = Math.max(0, ease - g2 * 0.07);
              const rg = Rout * (1 - 0.02 * h2) - (Rout - shell) * eg;
              glow(cx + Math.cos(th) * rg, cy + Math.sin(th) * rg, 2.6, F.mid, (0.12 - g2 * 0.045) * s);
            }
          }
          if (hot && roll > 0.86) glow(x, y, 7, F.mid, 0.14 * s);
          /* every LOCKED site keeps a faint halo - the glo dial must have a
             visible handle on this draw at any frame (dial-audit law; the
             landing flash alone is a ~4% phase window) */
          if (!hot) glow(x, y, 2.6, F.soft, 0.05 * cb * s);
        }
        /* the basin shells the sites land on */
        ctx.lineWidth = 1;
        for (let k = 0; k < 3; k += 1) {
          /* v11 M-02: shells BREATHE (radial, lawful) so the basin itself is
             visibly alive between landings */
          const r = Rout * (0.12 + 0.15 * k) * (1 + 0.05 * Math.sin(tt * 0.14 + k * 2.1));
          ctx.strokeStyle = rgba(F.soft, (0.05 + 0.045 * Math.sin(tt * 0.18 + k)) * cb * s + 0.05 * cb * s);
          ctx.beginPath(); ctx.arc(cx, cy, Math.round(r), 0, 6.2832); ctx.stroke();
        }
        CG(cx, cy, Rout * 0.24, F.mid, 0.1 * s);
      },

      /* CB9 - LATTICE GYRE (Q1+Q8 DNA, the two favorites): the cube
         lattice seen while drifting in a slow internal orbit; depth fog.
         ROT clock (cap 6.6): 0.03 x 6.6 = 0.198 rad/s worst case. */
      latticegyre(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const ry = tt * 0.03, rx = 0.32 + 0.1 * Math.sin(tt * 0.007);
        const st = Math.max(90 * scale, 60) / Math.max(0.6, Math.sqrt(density));
        const RANGE = 2;
        const cosy = Math.cos(ry), siny = Math.sin(ry), cosx = Math.cos(rx), sinx = Math.sin(rx);
        const orbR = st * 0.5;
        const ox = Math.cos(tt * 0.011) * orbR, oz = Math.sin(tt * 0.011) * orbR;
        const P3 = (x, y, z) => {
          let X = x * cosy - z * siny, Z = x * siny + z * cosy;
          let Y = y * cosx - Z * sinx; Z = y * sinx + Z * cosx;
          const d = 3.6 * st;
          const k = d / (d + Z + RANGE * st);
          return [cx + X * k, cy + Y * k, k, Z];
        };
        ctx.lineWidth = 1;
        for (let ix = -RANGE; ix <= RANGE; ix += 1) {
          for (let iy = -RANGE; iy <= RANGE; iy += 1) {
            for (let iz = -RANGE; iz <= RANGE; iz += 1) {
              const [x1, y1, k1, z1] = P3(ix * st - ox, iy * st, iz * st - oz);
              if (k1 <= 0.28) continue;
              const fog = Math.max(0, Math.min(1, 1.15 - (z1 + RANGE * st) / (2.6 * RANGE * st)));
              if (fog <= 0.02) continue;
              for (const [jx, jy, jz] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) {
                if (ix + jx > RANGE || iy + jy > RANGE || iz + jz > RANGE) continue;
                const [x2, y2, k2] = P3((ix + jx) * st - ox, (iy + jy) * st, (iz + jz) * st - oz);
                if (k2 <= 0.28) continue;
                ctx.strokeStyle = rgba(F.soft, 0.11 * s * fog);
                ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
              }
              /* v11 M-02/M-03: rotation is legally capped and reads static at
                 the sparse-grid level - the lattice carries motion in LIGHT
                 instead: a luminance wave travels through the cells by radius
                 (non-angular), and nodes twinkle harder */
              const rad = Math.hypot(ix, iy, iz);
              const wave = Math.max(0, Math.sin(tt * 0.24 - rad * 1.4));
              const nodeGlow = 0.12 + 0.55 * Math.max(0, Math.sin(tt * 0.13 + ix * 1.3 + iy * 2.1 + iz * 3.2)) + 0.9 * wave * wave;
              glow(x1, y1, (2.4 + 1.6 * wave) * k1, wave > 0.6 ? F.pale : F.mid, 0.17 * s * fog * nodeGlow);
            }
          }
        }
        CG(cx, cy, Math.max(W, H) * 0.13 * scale, F.mid, 0.08 * s);
      },

      /* DU5 - DUST MERIDIAN (M2 keeper + dust DNA): motes ride ONE great
         arc from the sunrise side to the sunset side, brightening at the
         apex - the day arc made of dust. Drift only, no rotation. */
      dustmeridian(tt) {
        const s = S(), F = FAM();
        const cy = AY(), dx = DX(); /* posx slides the whole arc */
        const NP = Math.max(10, Math.min(60, N(26)));
        const apexY = cy - H * 0.28, baseY = cy + H * 0.24;
        const cb = covB();
        const arcX = (p) => W * (0.08 + 0.84 * p) + dx;
        /* the arc itself, faint */
        ctx.lineWidth = 1;
        ctx.strokeStyle = rgba(F.soft, 0.07 * cb * s);
        ctx.beginPath();
        for (let k = 0; k <= 40; k += 1) {
          const p = k / 40;
          const y = baseY - (baseY - apexY) * Math.sin(3.1416 * p);
          if (k === 0) ctx.moveTo(arcX(p), y); else ctx.lineTo(arcX(p), y);
        }
        ctx.stroke();
        for (let i = 0; i < NP; i += 1) {
          const seed = Math.sin(i * 311.7) * 43758.5453;
          const h1 = seed - Math.floor(seed);
          const h2 = (seed * 2.3) - Math.floor(seed * 2.3);
          /* below crawl the field HOLDS (hexbloom precedent) - an honest
             static baseline is what makes the speed dial's ratio measurable */
          const p = speed >= 0.12 ? ((tt * 0.03) + h1) % 1 : h1;
          const x = arcX(p);
          const wob = (h2 - 0.5) * H * 0.05;
          const y = baseY - (baseY - apexY) * Math.sin(3.1416 * p) + wob;
          const apex = Math.sin(3.1416 * p);
          const tw = speed >= 0.12 ? 0.45 + 0.55 * Math.sin(tt * 0.18 + h2 * 9) : 0.75;
          glow(x, y, 2.2 + 3 * apex, apex > 0.75 ? F.pale : F.mid, (0.12 + 0.26 * apex) * s * tw);
        }
        glow(arcX(0), baseY, 3.4, F.mid, 0.18 * s);
        glow(arcX(1), baseY, 3.4, F.mid, 0.18 * s);
        CG(arcX(0.5), apexY, Math.max(W, H) * 0.12 * scale, F.soft, 0.08 * s);
      },

      /* ============ 2026-08-01b: FIVE REAL HYPERBOLIC PIECES ==============
         (Maurits: HY11's rotation is lazy; the geometry hints at the
         potential - do real hyperbolic work where the ANIMATION is the
         piece, fused with the anneal language. These animate by ISOMETRIES
         and METRIC dynamics, never by spinning the picture.)
         Shared machinery: geodesics as ideal-endpoint pairs (complex
         boundary points), exact Mobius maps, Lorentz cells for {4,3,5}. */

      /* geodesic arc between boundary angles al/be inside the unit disk,
         mapped to screen (cx,cy,Rd). Orthocircle: C=(a+b)/(1+cos(al-be)),
         R=|tan((al-be)/2)|; near-diameter degenerates to a chord. */
      hyGeo(cx, cy, Rd, al, be, col, alpha) {
        const c = Math.cos(al - be);
        const ax = Math.cos(al), ay = Math.sin(al), bx = Math.cos(be), by = Math.sin(be);
        ctx.strokeStyle = rgba(col, alpha);
        ctx.beginPath();
        if (c < -0.9995) { /* diameter */
          ctx.moveTo(cx + ax * Rd, cy + ay * Rd); ctx.lineTo(cx + bx * Rd, cy + by * Rd);
        } else {
          const Cx = (ax + bx) / (1 + c), Cy = (ay + by) / (1 + c);
          const R = Math.abs(Math.tan((al - be) / 2));
          let t0 = Math.atan2(ay - Cy, ax - Cx), t1 = Math.atan2(by - Cy, bx - Cx);
          let d = t1 - t0;
          while (d > Math.PI) d -= 6.2832;
          while (d < -Math.PI) d += 6.2832;
          ctx.arc(cx + Cx * Rd, cy + Cy * Rd, R * Rd, t0, t0 + d, d < 0);
        }
        ctx.stroke();
      },
      /* Mobius translation by real t along the x-axis applied to a boundary
         angle: e^{iphi} -> (e^{iphi}-t)/(1-t e^{iphi}); returns the new angle */
      hyMob(phi, t2) {
        const ex = Math.cos(phi), ey = Math.sin(phi);
        const nx = ex - t2, ny = ey;
        const dx2 = 1 - t2 * ex, dy2 = -t2 * ey;
        return Math.atan2(ny * dx2 - nx * dy2, nx * dx2 + ny * dy2);
      },

      /* HY12 - GEODESIC SWAY: the {7,3}-flavoured geodesic web breathing
         along one hyperbolic AXIS (oscillating Mobius translation) - tiles
         pour toward one ideal point, slow, and pour back. Distance rings
         about the flow center make the metric readable. No rotation.
         Rate: s = 0.9 sin(2pi tt/90), max |ds/dt| at dial 16 = 1.0/s -
         the cubicflight boost precedent (0.96/s) sets the ceiling. */
      geosway(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const Rd = Math.min(W, H) * 0.46 * scale;
        const axA = 0; /* axis fixed; posx/posy move the whole disk */
        /* dial-audit round: the continuous flow left sub-pixel AA churn on
           every arc every frame (a 24%-churn floor that drowned dial ratios)
           - the flow position QUANTIZES to steps; at crawl the web parks,
           at speed the steps blur into motion (hexbloom precedent) */
        const sRaw = 0.9 * Math.sin((tt * 6.2832) / 90);
        const sHyp = Math.round(sRaw / 0.008) * 0.008;
        const t2 = Math.tanh(sHyp / 2);
        const cb = covB();
        /* boundary lattice: M spokes, three arc classes like a {7,3} web */
        const M = Math.max(10, Math.min(30, N(16)));
        ctx.lineWidth = 1;
        ctx.strokeStyle = rgba(F.mid, 0.22 * s);
        ctx.beginPath(); ctx.arc(cx, cy, Rd, 0, 6.2832); ctx.stroke();
        for (let i = 0; i < M; i += 1) {
          const base = axA + (i * 6.2832) / M;
          for (const [gap, aC] of [[Math.PI * 0.92, 0.16], [2.6 / 1, 0.12], [1.1, 0.09]]) {
            const al = DRAW.hyMob(base, t2), be = DRAW.hyMob(base + gap, t2);
            DRAW.hyGeo(cx, cy, Rd, al, be, i % 3 === 0 ? F.mid : F.soft, aC * s);
          }
        }
        /* hyperbolic distance rings about the translated origin q=-t2 */
        const q = -t2;
        const NR2 = Math.max(3, Math.min(8, Math.round(3 + cover * 5)));
        for (let k = 1; k <= NR2; k += 1) {
          const rho = Math.tanh((k * 0.55) / 2);
          const den = 1 - rho * rho * q * q;
          const ceX = (q * (1 - rho * rho)) / den;
          const rE = (rho * (1 - q * q)) / den;
          ctx.strokeStyle = rgba(F.soft, 0.1 * cb * s * (1 - k / (NR2 + 2)));
          ctx.beginPath(); ctx.arc(cx + ceX * Rd, cy, rE * Rd, 0, 6.2832); ctx.stroke();
        }
        glow(cx + q * Rd, cy, 4, F.pale, 0.3 * s);
        /* glo dial: ideal-point glints where the geodesic lattice meets the
           horizon (2 per spoke) - the flow-center marker alone gave the glo
           dial a 0.5% footprint (dial-audit catch) */
        for (let i = 0; i < M; i += 1) {
          const base = axA + (i * 6.2832) / M;
          const alq = DRAW.hyMob(base, t2);
          const tw2 = 0.5 + 0.5 * Math.sin(tt * 0.07 + i * 1.9);
          glow(cx + Math.cos(alq) * Rd, cy + Math.sin(alq) * Rd, 2.6, F.pale, 0.14 * s * tw2);
        }
        CG(cx + q * Rd * 0.6, cy, Rd * 0.5, F.mid, 0.08 * s);
      },

      /* HY13 - HOROCYCLE RAIN: the upper-half-plane metric made visceral -
         motes fall along vertical geodesics at constant HYPERBOLIC speed
         (dy/dt = -v y: exponential glide, never landing), shrinking as the
         metric contracts, and LOCK into a glowing boundary row (anneal).
         Horocycle rows + semicircle geodesics carry the model. PULSE clock. */
      hororain(tt) {
        const s = S(), F = FAM();
        const floorY = AY() + H * 0.32;
        const dx = DX();
        const cb = covB();
        const NP = Math.max(12, Math.min(56, N(28)));
        const cyc = 12;
        ctx.lineWidth = 1;
        /* horocycles: y = const rows, spacing halving toward the floor */
        for (let k = 0; k < 4; k += 1) {
          const y = floorY - H * 0.42 * Math.pow(0.5, k);
          ctx.strokeStyle = rgba(F.soft, (0.05 + 0.03 * k) * cb * s);
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }
        /* geodesics: semicircles centered ON the boundary line */
        const NG2 = Math.max(3, Math.min(9, N(5)));
        for (let g = 0; g < NG2; g += 1) {
          const seed = Math.sin(g * 91.7) * 43758.5453;
          const h1 = seed - Math.floor(seed);
          const gcx = W * (0.08 + 0.84 * h1) + dx;
          const gr = W * (0.06 + 0.2 * ((g * 13) % 7) / 7);
          ctx.strokeStyle = rgba(F.soft, 0.055 * cb * s); /* furniture quieter so the movers carry (speed-ratio catch) */
          ctx.beginPath(); ctx.arc(gcx, floorY, gr, Math.PI, 6.2832); ctx.stroke();
        }
        ctx.strokeStyle = rgba(F.mid, 0.2 * s);
        ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(W, floorY); ctx.stroke();
        for (let i = 0; i < NP; i += 1) {
          const seed = Math.sin(i * 217.3) * 43758.5453;
          const h1 = seed - Math.floor(seed);
          const h2 = (seed * 3.1) - Math.floor(seed * 3.1);
          const x = W * ((h1 + 0.13 * Math.floor(i / 7)) % 1) + dx;
          const p = ((tt / cyc) + h2) % 1;
          /* y descends exponentially: the metric's constant-speed fall */
          const yTop = floorY - H * 0.52;
          const y = floorY - (floorY - yTop) * Math.exp(-3.1 * p);
          const sz = Math.max(0.8, 3.2 * (floorY - y) / (floorY - yTop));
          const locking = p > 0.88;
          glow(x, y, sz + 1.6, locking ? F.pale : F.mid, (0.2 + 0.14 * (1 - p)) * s);
          if (locking) glow(x, floorY - 3, 6.5, F.pale, 0.24 * s * ((p - 0.88) / 0.12));
        }
        /* the settled boundary row - order accumulated (cover = occupancy) */
        const NL = Math.max(6, Math.round(N(20) * (0.4 + cover * 0.8)));
        for (let k = 0; k < NL; k += 1) {
          const seed = Math.sin(k * 57.3) * 43758.5453;
          const h1 = seed - Math.floor(seed);
          glow(W * h1 + dx, floorY - 2, 2.2, F.mid, 0.12 * cb * s);
        }
        CG(W * 0.5 + dx, floorY - H * 0.2, Math.max(W, H) * 0.14 * scale, F.soft, 0.07 * s);
      },

      /* HY14 - HONEYCOMB ANNEAL: crystallization THROUGH curved space -
         the {4,3,5} honeycomb with a STATIC camera (breathing sway only),
         cells igniting as an expanding hyperbolic-distance shell passes
         (Lorentz x0 = cosh(dist) IS the distance), then settling into the
         lattice. The anneal story told in real H3. PULSE clock, cyc 13. */
      honeyanneal(tt) {
        const s = S(), F = FAM();
        if (!hyc || hyc.kind !== 'cubicA') {
          const a = Math.asinh(Math.sqrt(Math.cos(Math.PI * 2 / 5)));
          const sa = Math.sinh(a), ca = Math.cosh(a);
          const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
          const N4 = dirs.map((u) => [sa, ca * u[0], ca * u[1], ca * u[2]]);
          const ldot = (x, y) => -x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3];
          const reflect4 = (x, n) => { const k = 2 * ldot(x, n); return [x[0] - k * n[0], x[1] - k * n[1], x[2] - k * n[2], x[3] - k * n[3]]; };
          const cells = [[1, 0, 0, 0]];
          const seen = new Set(['0,0,0']);
          let frontier = [[1, 0, 0, 0]];
          for (let depth = 0; depth < 4; depth += 1) {
            const next = [];
            for (const c of frontier) {
              for (const n of N4) {
                const r = reflect4(c, n);
                if (r[0] > Math.cosh(7 * a)) continue;
                const key = r.slice(1).map((v) => Math.round(v * 4000)).join(',');
                if (!seen.has(key)) { seen.add(key); cells.push(r); next.push(r); }
              }
            }
            frontier = next;
            if (cells.length > 420) break;
          }
          const target = -Math.cosh(2 * a);
          const edges = [];
          for (let i = 0; i < cells.length; i += 1) {
            for (let j = i + 1; j < cells.length; j += 1) {
              if (Math.abs(ldot(cells[i], cells[j]) - target) < 0.02) edges.push([i, j]);
            }
          }
          const maxD = Math.max(...cells.map((c) => Math.acosh(Math.max(1, c[0]))));
          hyc = { kind: 'cubicA', cells, edges, maxD };
        }
        const Fov = Math.min(W, H) * 0.6 * scale;
        const cx = W * 0.5 + DX() * 0.4, cy = H * 0.5 + DY() * 0.4;
        const sway = 0.05 * Math.sin(tt * 0.04); /* +-0.05 rad, 0.013 rad/s at pulse cap - static camera, breathing */
        const cw = Math.cos(sway), sw = Math.sin(sway);
        const cyc = 13;
        const nT = NF();
        const cb = covB();
        const pts = new Array(hyc.cells.length);
        const dist = new Array(hyc.cells.length);
        const maxX0 = Math.min(lite ? 6 : 99, 1.5 + 10 / Math.max(0.35, density));
        for (let i = 0; i < hyc.cells.length; i += 1) {
          const c = hyc.cells[i];
          const x1 = cw * c[1] + sw * c[3];
          const x3 = -sw * c[1] + cw * c[3];
          const off = c[0] + 1.9; /* sit just outside the ball, looking in */
          const kz = (x3 + 1.55) / off, kx = x1 / off, ky = c[2] / off;
          if (kz < 0.05 || c[0] > maxX0) { pts[i] = null; continue; }
          pts[i] = [cx + (kx / kz) * Fov, cy + (ky / kz) * Fov, c[0]];
          dist[i] = Math.acosh(Math.max(1, c[0]));
        }
        ctx.lineWidth = 1;
        for (const [i, j] of hyc.edges) {
          const A = pts[i], B2 = pts[j];
          if (!A || !B2) continue;
          const fade = 1.6 / Math.max(A[2], B2[2]);
          if (fade < 0.07) continue;
          ctx.strokeStyle = rgba(F.soft, Math.min(0.13, 0.15 * fade) * s * (0.4 + 0.6 * cb * 0.5));
          ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B2[0], B2[1]); ctx.stroke();
        }
        /* concurrent shells (NF), evenly phase-offset; shell width in
           hyperbolic units so the front is metrically honest */
        for (let i = 0; i < hyc.cells.length; i += 1) {
          const P2 = pts[i];
          if (!P2) continue;
          const fade = 1.6 / P2[2];
          let lit = 0, flash = 0;
          for (let f = 0; f < nT; f += 1) {
            const rho = (((tt / cyc) + f / nT) % 1) * (hyc.maxD + 0.6);
            if (dist[i] < rho - 0.3) lit = Math.max(lit, 1);
            else if (Math.abs(dist[i] - rho) <= 0.3) flash = Math.max(flash, 1 - Math.abs(dist[i] - rho) / 0.3);
          }
          if (flash > 0) glow(P2[0], P2[1], (2.5 + 6 * fade) * (1 + flash), F.pale, 0.3 * s * fade * flash);
          else if (lit) glow(P2[0], P2[1], 2 + 5 * fade, F.mid, 0.12 * cb * s * fade);
          else glow(P2[0], P2[1], 1.6 + 3 * fade, F.soft, 0.05 * s * fade);
        }
        CG(cx, cy, Math.min(W, H) * 0.15 * scale, F.mid, 0.07 * s);
      },

      /* HY15 - HOROLATION: the disk web wheeling around ONE ideal point
         (parabolic isometry - the fixed point is ON the horizon), tiles
         cascading past like a slow drain at infinity. Not rotation: the
         center of the wheel is not in the space at all. Same oscillation
         discipline as HY12. */
      horolation(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY();
        const Rd = Math.min(W, H) * 0.46 * scale;
        const thP = -1.5708; /* the drain sits at the top of the disk */
        const cP = Math.cos(thP), sP = Math.sin(thP);
        const ampRaw = 2.2 * Math.sin((tt * 6.2832) / 96);
        const amp = Math.round(ampRaw / 0.02) * 0.02; /* quantized flow - kills the AA churn floor (hy12 rationale) */
        const cb = covB();
        /* boundary angle -> half-plane (p -> inf), shift by amp, back */
        const para = (phi) => {
          const zx = Math.cos(phi), zy = Math.sin(phi);
          /* w = i(p+z)/(p-z) */
          const nx = cP + zx, ny = sP + zy;
          const dx2 = cP - zx, dy2 = sP - zy;
          const dd = dx2 * dx2 + dy2 * dy2;
          if (dd < 1e-9) return phi;
          let wx = (nx * dx2 + ny * dy2) / dd, wy = (ny * dx2 - nx * dy2) / dd;
          const tmp = wx; wx = -wy; wy = tmp; /* times i */
          wx += amp; /* the horolation */
          /* z = p(w-i)/(w+i) */
          const ax2 = wx, ay2 = wy - 1, bx2 = wx, by2 = wy + 1;
          const bb = bx2 * bx2 + by2 * by2;
          let qx = (ax2 * bx2 + ay2 * by2) / bb, qy = (ay2 * bx2 - ax2 * by2) / bb;
          const rx = cP * qx - sP * qy, ry = cP * qy + sP * qx;
          return Math.atan2(ry, rx);
        };
        ctx.lineWidth = 1;
        ctx.strokeStyle = rgba(F.mid, 0.22 * s);
        ctx.beginPath(); ctx.arc(cx, cy, Rd, 0, 6.2832); ctx.stroke();
        const M = Math.max(9, Math.min(24, N(14)));
        for (let i = 0; i < M; i += 1) {
          const base = (i * 6.2832) / M;
          for (const [gap, aC] of [[2.7, 0.14], [1.15, 0.1]]) {
            DRAW.hyGeo(cx, cy, Rd, para(base), para(base + gap), i % 3 === 0 ? F.mid : F.soft, aC * s);
          }
        }
        /* horocycles about the drain: circles tangent AT the ideal point -
           Euclidean circles through p, shrinking toward it */
        const NH = Math.max(3, Math.min(8, Math.round(3 + cover * 5)));
        for (let k = 1; k <= NH; k += 1) {
          const rE = 0.5 * Math.pow(0.72, k - 1);
          ctx.strokeStyle = rgba(F.soft, 0.11 * cb * s * (1 - k / (NH + 3)));
          ctx.beginPath(); ctx.arc(cx + cP * (1 - rE) * Rd, cy + sP * (1 - rE) * Rd, rE * Rd, 0, 6.2832); ctx.stroke();
        }
        glow(cx + cP * Rd, cy + sP * Rd, 5, F.pale, 0.32 * s);
        CG(cx, cy, Rd * 0.5, F.mid, 0.07 * s);
      },

      /* HY16 - PSEUDOSPHERE LAMP: constant negative curvature as a physical
         instrument - a tractricoid wireframe, still but for a whisper of
         sway (0.006 -> 0.096 rad/s at dial 16), with a warm light band
         SWEEPING its surface and leaving annealed afterglow rings.
         The light moves; the object does not spin. PULSE clock, cyc 12. */
      pseudolamp(tt) {
        const s = S(), F = FAM();
        const cx = AX(), cy = AY() + H * 0.04;
        const Sc = Math.min(W, H) * 0.34 * scale;
        const rot = 0.35 + 0.05 * Math.sin(tt * 0.006);
        const cR = Math.cos(rot), sR = Math.sin(rot);
        const cyc = 12;
        const cb = covB();
        const U0 = 0.12, U1 = 3.1;
        const proj = (u, th) => {
          const r = 1 / Math.cosh(u);
          const z = (u - Math.tanh(u)) - 1.15;
          const x = r * Math.cos(th), y = r * Math.sin(th);
          const y2 = y * cR - z * sR, z2 = y * sR + z * cR;
          const k = 2.6 / (2.6 + z2);
          return [cx + x * k * Sc, cy - y2 * k * Sc, k];
        };
        const NM = Math.max(8, Math.min(26, N(16)));
        ctx.lineWidth = 1;
        /* meridians */
        for (let m = 0; m < NM; m += 1) {
          const th = (m * 6.2832) / NM;
          ctx.strokeStyle = rgba(F.soft, 0.1 * cb * s);
          ctx.beginPath();
          for (let k = 0; k <= 26; k += 1) {
            const [px, py] = proj(U0 + ((U1 - U0) * k) / 26, th);
            if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        /* parallels + the sweeping anneal band with afterglow */
        const NPar = 11;
        const bandU = (p) => U0 + (U1 - U0) * (p < 0.5 ? p * 2 : 2 - p * 2); /* up then down: seamless */
        const p0 = (tt / cyc) % 1;
        for (let k = 0; k <= NPar; k += 1) {
          const u = U0 + ((U1 - U0) * k) / NPar;
          let heat = 0;
          for (let trail = 0; trail < 3; trail += 1) {
            const bp = bandU(((p0 - trail * 0.05) % 1 + 1) % 1);
            heat = Math.max(heat, Math.max(0, 1 - Math.abs(u - bp) / 0.24) * (1 - trail * 0.34));
          }
          ctx.strokeStyle = rgba(heat > 0.5 ? F.pale : heat > 0.12 ? F.mid : F.soft, (0.07 * cb + 0.3 * heat) * s);
          ctx.lineWidth = 1 + heat * 1.2;
          ctx.beginPath();
          for (let m = 0; m <= 40; m += 1) {
            const [px, py] = proj(u, (m * 6.2832) / 40);
            if (m === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
          if (heat > 0.4) {
            const [gx, gy] = proj(u, 1.1);
            glow(gx, gy, 6 + 8 * heat, F.pale, 0.2 * s * heat);
          }
        }
        ctx.lineWidth = 1;
        const [tx, ty] = proj(U1, 0);
        glow(tx, ty, 5, F.mid, 0.18 * s);
        CG(cx, cy, Sc * 0.7, F.mid, 0.08 * s);
      },

      /* M6 - STAR LATTICE: quiet dots on a subtle grid, a few accented */
      starlattice(tt) {
        const P = PAL(), s = S();
        /* GPT-5.5 catch: unclamped, scale 0.3 on a 4K viewport meant ~10k
           radial gradients per frame - floor the step against the viewport */
        const step = Math.max(comp.step * scale, Math.max(W, H) / 28);
        for (let gx = step / 2; gx < W; gx += step) {
          for (let gy = step / 2; gy < H; gy += step) {
            const ph = gx * 0.013 + gy * 0.017;
            const tw = 0.4 + 0.6 * Math.sin(tt * 0.06 + ph);
            const accent = Math.sin(ph * 7.3) > 0.93;
            glow(gx + 6 * Math.sin(tt * 0.01 + ph), gy + 6 * Math.cos(tt * 0.012 + ph),
              (accent ? 7 : 3.5) * glo, accent ? P.a : P.b, (accent ? 0.3 : 0.16) * s * tw);
          }
        }
      },
    };

    /* LUMEN self-bloom: re-composite the freshly painted frame onto itself,
       blurred + additive, so every stroke and dot gains a soft luminous
       halo - hairline draws finally read as LIGHT in day. One GPU-filtered
       drawImage per frame; skipped in lite, at lumen 0, and at night. */
    function bloom() {
      if (night || lumen <= 0.01 || lite || quality === 'off') return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.6, 0.55 * lumen);
      ctx.filter = 'blur(5px) saturate(1.35) brightness(1.12)';
      ctx.drawImage(cv, 0, 0, W, H);
      ctx.restore();
    }
    let warned = false;
    /* R6c full-tier perf: the shade gradient only changes with size/anchor/
       lumen - cache it instead of rebuilding it every frame */
    let shadeG = null, shadeKey = '';
    function draw(tt) {
      if (quality === 'off') return;
      /* the day shade field: a soft warm dimming, strongest around the
         anchor, that lets the luminous pattern be brighter than its
         surround (photography's sunbeam-in-shade trick) */
      if (!night && lumen > 0.01) {
        const key = `${W}x${H}|${posx}|${posy}|${lumen}`;
        if (key !== shadeKey) {
          shadeKey = key;
          const R = Math.max(W, H) * 0.85;
          shadeG = ctx.createRadialGradient(AX(), AY(), 0, AX(), AY(), R);
          shadeG.addColorStop(0, `rgba(64,26,10,${(0.34 * lumen).toFixed(3)})`);
          shadeG.addColorStop(0.65, `rgba(64,26,10,${(0.2 * lumen).toFixed(3)})`);
          shadeG.addColorStop(1, `rgba(64,26,10,${(0.09 * lumen).toFixed(3)})`);
        }
        ctx.fillStyle = shadeG;
        ctx.fillRect(0, 0, W, H);
      }
      try {
        (DRAW[drawKey] || DRAW.slowsun)(PULSE_T.has(drawKey) ? tPulse : ROT_T.has(drawKey) ? tRot : tt);
      } catch (e) {
        if (!warned) { warned = true; console.warn('[bglab] draw failed, falling back:', e); }
        try { DRAW.slowsun(tt); } catch (_) { /* give up quietly this frame */ }
      }
    }
    /* R6c full-tier perf governor: measure OUR render cost per frame (an
       EMA of draw+bloom milliseconds). If it sustains above ~14ms the full
       tier drops to half frame rate exactly like lite (with hysteresis so
       it doesn't flap); capable machines never engage it. */
    let costEma = 6, autoSkip = false, skipSince = 0;
    /* v9 M-03: the draw-cost EMA was BLIND to system-wide pressure (the
       draw stays cheap while the rAF cadence collapses) - the governor
       now also watches the raw rAF gap, measured before any skip */
    let gapEma = 16, lastRaf = 0;
    /* auto-fallback runtime backstop: hardware the boot heuristic cannot
       see (no deviceMemory on FF/Safari) reveals itself here - if the
       governor stays engaged 10s, demote the background to lite for the
       session. Explicit tier choices are never overridden. */
    const maybeDemote = (now) => {
      if (!autoSkip) { skipSince = 0; return; }
      if (!skipSince) { skipSince = now; return; }
      if (now - skipSince < 10000 || quality !== 'full') return;
      try {
        if (sessionStorage.getItem('cyto-autodemote-v1') || userChoseTier('bgq')) return;
        sessionStorage.setItem('cyto-autodemote-v1', '1');
      } catch (_) { return; }
      console.info('[cyto] sustained render load - background demoted to lite for this session.');
      writeLab({ bgq: 'lite' });
    };
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (hidden) { last = now; lastRaf = 0; return; }
      /* raw cadence, sampled on EVERY rAF including skipped ones */
      if (lastRaf) gapEma += (Math.min(now - lastRaf, 250) - gapEma) * 0.05;
      lastRaf = now;
      if ((lite || autoSkip) && (fskip = !fskip)) return; /* half rate; dt accumulates */
      const dt = Math.min((now - last) / 1000, lite || autoSkip ? 0.09 : 0.05); last = now;
      t += dt * speed;
      tPulse += dt * Math.min(speed, 8);
      tRot += dt * Math.min(speed, 6.6);
      /* hue-link easing: ~0.5s toward the hovered family, ~0.9s back.
         Runs on WALL time (dt, not dt*speed) so the interaction feel is
         constant regardless of the background's own speed dial. */
      const hueTgt = (huelink === 'on' && window.__cytoHueTarget) ? 1 : 0;
      if (poll === 1) { /* the HUE LINK speed dial, read cheaply */
        const hr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--lab-huelink-speed'));
        hueRate = Number.isNaN(hr) ? 1 : hr;
      }
      hueMix += (hueTgt - hueMix) * Math.min(1, dt * (hueTgt ? 4.5 : 2.4) * hueRate);
      if (hueMix < 0.004) hueMix = 0;
      if ((poll = (poll + 1) % 40) === 0) readEnv();
      const t0 = performance.now();
      ctx.clearRect(0, 0, W, H);
      draw(t);
      bloom();
      if (!lite) {
        const cost = performance.now() - t0;
        costEma += (cost - costEma) * 0.06;
        /* engage on EITHER our draw cost or a collapsed rAF cadence
           (system pressure); hysteresis on both */
        /* Sol v9: thresholds must sit ABOVE a native 30Hz cadence
           (~33.3ms) or 30Hz displays get deterministically demoted */
        autoSkip = autoSkip ? (costEma > 8 || gapEma > 38) : (costEma > 14 || gapEma > 45);
        /* governor OBSERVABILITY (v9 M-03 / v10 standing debt): live state
           for probes + a disable pin so measurement harnesses (whose own
           getImageData readbacks stall rAF) cannot recursively throttle
           the thing they are measuring */
        if (window.__cytoGovernor && window.__cytoGovernor.disable) autoSkip = false;
        window.__cytoGovState = { costEma: +costEma.toFixed(1), gapEma: +gapEma.toFixed(1), engaged: autoSkip, since: skipSince };
        maybeDemote(now);
      }
    }
    /* MIN tier renders the same static single frame as reduced motion */
    const isStatic = reduce || mini;
    const repaint = () => { ctx.clearRect(0, 0, W, H); draw(t); bloom(); };
    const onResize = () => {
      size();
      /* static modes have no next frame - a buffer resize blanks the
         canvas, so repaint immediately */
      if (isStatic) repaint();
    };
    readEnv(); size(); addEventListener('resize', onResize);
    const onVis = () => { hidden = document.hidden; if (!hidden) last = performance.now(); };
    document.addEventListener('visibilitychange', onVis);
    /* GPT-5.6 sanity: the reduced-motion single draw went stale on a
       day/night flip - repaint on the theme attribute */
    let mo = null;
    let onHueRM = null;
    if (isStatic) {
      t = 60; tPulse = 60; tRot = 60; repaint();
      mo = new MutationObserver(() => { readEnv(); size(); repaint(); });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-carbon-theme'] });
      /* reduced motion / min: the hue link snaps in one repaint */
      onHueRM = () => {
        if (huelink !== 'on') return;
        hueMix = window.__cytoHueTarget ? 1 : 0;
        repaint();
      };
      window.addEventListener('cyto-bghue', onHueRM);
    } else { last = performance.now(); raf = requestAnimationFrame(frame); }
    return () => {
      cancelAnimationFrame(raf); removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('cyto-bghue', onHue);
      if (onHueRM) window.removeEventListener('cyto-bghue', onHueRM);
      if (mo) mo.disconnect();
    };
  }, [drawKey, comp, intensity, speed, densityIn, scale, glo, cglow, lumen, cover, posx, posy, huelink, quality, rmLive]);
  /* HUE lives ON the canvas: a filter on any ANCESTOR becomes the containing
     block for this fixed-position canvas and collapses it (the old blank-bg
     bug) */
  return <canvas className="hyperfield" ref={ref} aria-hidden="true" style={hue ? { filter: `hue-rotate(${hue}deg)` } : undefined} />;
}

/* temporary variant dropdowns (Comment 5 pattern), one per open design item */
/* 2026-07-24 evening: every menu = Maurits's keepers + the new round.
   Rejected skins' CSS stays in the sheet (dead until final hard-wiring)
   but is no longer reachable from here. */
const VARIANT_MENUS = [
  /* Maurits 2026-07-26: interactions pull the bg hue toward important
     elements (orbs first) - this is the master switch */
  ['huelink', 'HUE LINK', [['on', 'On (orb hover shifts bg)'], ['off', 'Off']]],
  /* R4 fallback tier: every heavy element offers its light version here */
  /* R6c: MIN = the third, even lighter BG tier (BG only, per Maurits) -
     one static frame, no animation loop */
  ['bgq', 'BG QUALITY', [['full', 'Full'], ['lite', 'Lite (light fallback)'], ['min', 'Minimal (static frame)'], ['off', 'Off (no canvas)']]],
  ['orbeng', 'ORB ENGINE', [['gl', 'Full 3D (WebGL)'], ['dom', 'Compat (no WebGL; NOT lighter on CPU)']]],
  ['glass', 'GLASS', [['full', 'Full (real blur)'], ['lite', 'Lite (solid surfaces)']]],
  ['video', 'VIDEO', [['motion', 'Motion'], ['still', 'Stills (paused)']]],
  ['graph', 'GRAPH', [['g9', 'G9 Floating'], ['g14', 'G14 Void float'], ['g16', 'G16 Under-halo float'], ['g17', 'G17 Hairline float'], ['g18', 'G18 Trace glow'], ['g19', 'G19 Shadow shelf'], ['g20', 'G20 Blueprint float'], ['g21', 'G21 Baseline dots'], ['g22', 'G22 Mono grid card'], ['g23', 'G23 Meridian float'], ['g24', 'G24 Tick float'], ['g25', 'G25 Pool float']]],
  /* 2026-07-24 DECIDED + removed: LED (flipped ceil-diagonal hard-wired in ledpattern.js) */
  ['mela', 'MELA', [['m2', 'M2 Transparent'], ['m10', 'M10 Baseline rule'], ['m11', 'M11 Side scale'], ['m12', 'M12 Ghost plate'], ['m13', 'M13 Peak glow'], ['m14', 'M14 Night rail'], ['m15', 'M15 Measured rule'], ['m16', 'M16 Glow anchor']]],
  /* 2026-07-23 DECIDED + removed: VID (chf3 t-minus set) and DIAL (W2 wide sky) */
  /* Maurits 2026-07-25 prune: o8 out (o9 water = favorite); hero h3 ONLY;
     depth d14 only; buy b1/b2; cards k2/k9; cart c2/c6 */
  ['orbs', 'ORBS', [['o1', 'O1 Polished glass'], ['o3', 'O3 Frosted glass'], ['o6', 'O6 Crystal ball'], ['o7', 'O7 Tinted lens'], ['o9', 'O9 Water sphere'], ['o10', 'O10 Lead crystal'], ['o11', 'O11 Text in crystal'], ['o12', 'O12 Text in water'], ['o13', 'O13 Text in tinted lens'], ['o14', 'O14 Museum vitrine'], ['o15', 'O15 Deep water'], ['o16', 'O16 Polished water'], ['o17', 'O17 Heavy crystal'], ['o18', 'O18 Iridescent shell'], ['o19', 'O19 Molten core'], ['o20', 'O20 Mercury'], ['o21', 'O21 Ice'], ['o22', 'O22 Plasma shell'], ['o23', 'O23 Amber inclusion'], ['o24', 'O24 Sunstone'], ['o25', 'O25 Obsidian']]],
  ['hero', 'HERO', [['h3', 'H3 Instrument only'], ['h6', 'H6 Time above'], ['h7', 'H7 Title above, time below'], ['h8', 'H8 Stacked brand'], ['h9', 'H9 Time chip below'], ['h10', 'H10 Split top bar'], ['h11', 'H11 Brand footer'], ['h12', 'H12 Time halo'], ['h13', 'H13 Ledger left']]],
  /* Maurits 2026-07-26: d19-d24 discarded ("peach translucent still the only
     viable one") - six NEW attempts around the d14 quality bar */
  ['depth', 'DEPTH', [['d14', 'D14 Peach translucent'], ['d31', 'D31 Amber specimen'], ['d32', 'D32 Lightbox film'], ['d33', 'D33 Living flush'], ['d34', 'D34 Frosted laminae'], ['d35', 'D35 Ink section'], ['d36', 'D36 Living skin'], ['d37', 'D37 Specimen slide'], ['d38', 'D38 Open window'], ['d39', 'D39 Sculpted light'], ['d40', 'D40 Dark field'], ['d41', 'D41 Ember section'], ['d42', 'D42 Etched plate'], ['d43', 'D43 Amber stack']]],
  /* Maurits 2026-07-26: "Two lights, one rhythm" 5 variants */
  ['dial', 'DAY DIAL', [['w2', 'W2 Current (wide sky)'], ['w3', 'W3 Panorama wash'], ['w8', 'W8 Horizon line'], ['w9', 'W9 Light ledger'], ['w10', 'W10 Golden cards'], ['w11', 'W11 Meridian rail'], ['w12', 'W12 Kiln glow'], ['w13', 'W13 Ledger dots']]],
  /* R6 (Maurits): f7-f11 ALL CUT; five new, >=3 transparent/floating */
  ['fam', 'ONE HEAD', [['f1', 'F1 Current'], ['f2', 'F2 Molten glow'], ['f3', 'F3 Blueprint'], ['f4', 'F4 Night luminous'], ['f5', 'F5 Paper spec'], ['f6', 'F6 Glass display'], ['f12', 'F12 Free float'], ['f13', 'F13 Halo dock'], ['f14', 'F14 Glass sliver'], ['f15', 'F15 Ink hairline'], ['f16', 'F16 Contact shadow'], ['f17', 'F17 Basin seat'], ['f18', 'F18 Sun ledge'], ['f19', 'F19 Woven frame']]],
  ['buy', 'BUY', [['b1', 'B1 Current'], ['b2', 'B2 Glass gel'], ['b17', 'B17 Ink frame'], ['b18', 'B18 Dark-line gel'], ['b19', 'B19 Charcoal plate'], ['b20', 'B20 Framed capsule'], ['b21', 'B21 Solid ink'], ['b22', 'B22 Under-plate'], ['b23', 'B23 Day-solid night-gel'], ['b24', 'B24 Split polished'], ['b25', 'B25 Glass cap'], ['b26', 'B26 Lantern'], ['b27', 'B27 Split pill'], ['b29', 'B29 Split aurora'], ['b30', 'B30 Dawn press'], ['b31', 'B31 Day lantern'], ['b32', 'B32 Deep cap'], ['b33', 'B33 Aperture iris'], ['b34', 'B34 Sunrise fill'], ['b35', 'B35 Spectrum edge'], ['b36', 'B36 Anneal breath'], ['b37', 'B37 Ember edge'], ['b38', 'B38 Tick press'], ['b39', 'B39 Halo ring']]],
  ['cards', 'CARDS', [['k2', 'K2 Heavy glass'], ['k9', 'K9 Aperture'], ['k11', 'K11 Glass aperture'], ['k12', 'K12 Etched frame'], ['k13', 'K13 Soft float'], ['k14', 'K14 Accent spine'], ['k15', 'K15 Deep glass'], ['k16', 'K16 Print plate'], ['k17', 'K17 Lumen frame'], ['k18', 'K18 Aperture ticks'], ['k19', 'K19 Ledger'], ['k20', 'K20 Sun ledge'], ['k21', 'K21 Woven hairline'], ['k22', 'K22 Basin shadow']]],
  ['cart', 'CART', [['c2', 'C2 Glass light'], ['c6', 'C6 Glass warm'], ['c11', 'C11 Warm glass deep'], ['c12', 'C12 Framed instrument'], ['c13', 'C13 Day ink'], ['c14', 'C14 Violet dusk'], ['c15', 'C15 Soft handle sheet'], ['c16', 'C16 Night pane'], ['c17', 'C17 Paper slip'], ['c18', 'C18 Ember hearth'], ['c19', 'C19 Instrument rail'], ['c20', 'C20 Dusk glass']]],
];

/* liveness/dial-live round: COVER only drives the pulse family, yet the
   slider rendered enabled on every variant - a dead control (the truth law
   applies to dials too). Derive the pulse IDS from the registry. */
const PULSE_DRAWS = new Set(['pulsegrid', 'annealrings', 'anneallattice', 'annealfront', 'emberanneal',
  'annealbloom', 'annealweave', 'crystalgrow', 'latticepulse', 'annealbreath', 'annealtide', 'annealsweep',
  'annealrain', 'kintsugi', 'latticetide', 'hexbloom', 'ringripple', 'annealbasin', 'hororain', 'honeyanneal', 'pseudolamp']);
const PULSE_IDS = new Set(VARIANTS.filter(([, , dk]) => PULSE_DRAWS.has(dk)).map(([id]) => id));

const SLIDERS = [
  ['intensity', 'int', 0.1, 20, 0.1],
  ['speed', 'spd', 0.02, 16, 0.02],
  ['density', 'den', 0.1, 12, 0.1],
  ['scale', 'scl', 0.05, 8, 0.01],
  ['hue', 'hue', -180, 180, 1],
  ['glo', 'glo', 0.1, 6, 0.05],
  ['cglow', 'center', 0, 6, 0.05],
  ['lumen', 'lumen', 0, 1, 0.01],
  ['cover', 'coverage', 0, 1, 0.01],
  ['posx', 'posX', 0, 1, 0.01],
  ['posy', 'posY', 0, 1, 0.01],
];

/* Maurits 2026-07-24: per-page background assignment. The page map lives
   beside the global cfg; a route with an entry paints ITS background, every
   other route paints the global one. */
const PAGE_KEY = 'cyto-bgpages-v1';

function loadPages() {
  try {
    const o = JSON.parse(localStorage.getItem(PAGE_KEY));
    if (o && typeof o === 'object') {
      const out = {};
      for (const [route, c] of Object.entries(o)) out[route] = sane(c);
      return out;
    }
  } catch (_) { /* fall through */ }
  return {};
}

export default function BgField() {
  const [cfg, setCfg] = useState(load);
  const [pages, setPages] = useState(loadPages);
  /* scope of the dials/selector: edit the global bg or THIS page's override */
  const [scope, setScope] = useState('global');
  /* COLLAPSED by default (deliberately not persisted): audits see a clean site */
  const [open, setOpen] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [dialCat, setDialCat] = useState('');
  const lab = useLab();
  const { pathname } = useLocation();
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (_) { /* noop */ } }, [cfg]);
  useEffect(() => { try { localStorage.setItem(PAGE_KEY, JSON.stringify(pages)); } catch (_) { /* noop */ } }, [pages]);
  /* the saved-to-file state wins on boot (set on desktop, open on phone) */
  useEffect(() => {
    const apply = (payload) => {
      if (!payload) return;
      if (payload.global) setCfg(sane(payload.global));
      if (payload.perPage && typeof payload.perPage === 'object') {
        const out = {};
        for (const [route, c] of Object.entries(payload.perPage)) out[route] = sane(c);
        setPages(out);
      }
    };
    apply(window.__cytoBgFile);
    const on = (e) => apply(e.detail);
    window.addEventListener('cyto-bgfile', on);
    return () => window.removeEventListener('cyto-bgfile', on);
  }, []);
  useEffect(() => { document.documentElement.setAttribute('data-graphskin', lab.graph); }, [lab.graph]);
  useEffect(() => { document.documentElement.setAttribute('data-mela', lab.mela); }, [lab.mela]);
  useEffect(() => { document.documentElement.setAttribute('data-orbs', lab.orbs); }, [lab.orbs]);
  useEffect(() => { document.documentElement.setAttribute('data-hero', lab.hero); }, [lab.hero]);
  useEffect(() => { document.documentElement.setAttribute('data-buy', lab.buy); }, [lab.buy]);
  useEffect(() => { document.documentElement.setAttribute('data-cart', lab.cart); }, [lab.cart]);
  useEffect(() => { document.documentElement.setAttribute('data-cards', lab.cards); }, [lab.cards]);
  useEffect(() => { document.documentElement.setAttribute('data-dial', lab.dial); }, [lab.dial]);
  useEffect(() => { document.documentElement.setAttribute('data-fam', lab.fam); }, [lab.fam]);
  useEffect(() => { document.documentElement.setAttribute('data-glass', lab.glass); }, [lab.glass]);
  /* R6a: the DOM orb engine styles its ball per selected MATERIAL */
  useEffect(() => { document.documentElement.setAttribute('data-orbmat', lab.orbs); }, [lab.orbs]);
  /* VIDEO stills = every <video> pauses on its current frame (decode stops;
     the honest light fallback). Re-runs per route so new mounts obey too. */
  useEffect(() => {
    document.documentElement.setAttribute('data-video', lab.video);
    /* pause everything on entry; the components own their resume logic and
       re-check the attribute on the tier event (Sol #1: a one-shot pause is
       not authoritative against IO / ready-event / visibility restarts) */
    if (lab.video === 'still') document.querySelectorAll('video').forEach((v) => { try { v.pause(); } catch (_) { /* noop */ } });
    else document.querySelectorAll('video[autoplay]').forEach((v) => { const pr = v.play(); if (pr && pr.catch) pr.catch(() => { /* noop */ }); });
    window.dispatchEvent(new CustomEvent('cyto-videotier', { detail: lab.video }));
  }, [lab.video, pathname]);
  /* dial values -> CSS custom properties the skins consume */
  useEffect(() => {
    const root = document.documentElement;
    for (const [cat, defs] of Object.entries(DIAL_DEFS)) {
      const vals = (lab.dials && lab.dials[cat]) || {};
      for (const [k, , , , , unit] of defs) {
        const prop = `--lab-${cat}-${k}`;
        if (vals[k] == null) root.style.removeProperty(prop);
        else root.style.setProperty(prop, vals[k] + (unit || ''));
      }
    }
  }, [lab.dials]);

  /* the EFFECTIVE background on this route */
  const pageCfg = pages[pathname];
  const eff = pageCfg || cfg;
  /* which cfg the dials edit right now */
  const editing = scope === 'page' ? (pageCfg || { ...cfg }) : cfg;
  const set = (patch) => {
    if (scope === 'page') setPages((p) => ({ ...p, [pathname]: sane({ ...(p[pathname] || cfg), ...patch }) }));
    else setCfg((c) => sane({ ...c, ...patch }));
  };
  const flash = (m) => { setSaveMsg(m); setTimeout(() => setSaveMsg(''), 2400); };
  const saveBg = async () => {
    const r = await saveVariantFile('bg', { global: cfg, perPage: pages });
    flash(r.ok ? 'bg saved' : 'bg save FAILED: ' + r.error);
  };
  /* self-audit F1: tier categories whose value may have been set by
     AUTO-tier for THIS device, not by the owner */
  const TIER_CATS = ['bgq', 'glass', 'video', 'orbeng'];
  const saveCat = async (k) => {
    /* an explicit per-category save IS a choice - pin it as one */
    markTierChoice(k);
    const r = await saveVariantFile(k, { pick: lab[k], dials: (lab.dials && lab.dials[k]) || {} });
    flash(r.ok ? k + ' saved' : k + ' save FAILED: ' + r.error);
  };
  const saveAll = async () => {
    /* self-audit F1: SAVE ALL must not launder an auto-tier decision
       into the authoritative files - tier categories are only included
       when the owner explicitly chose them; otherwise their files stay
       untouched */
    const skipped = TIER_CATS.filter((k) => !userChoseTier(k));
    const results = await Promise.all([
      saveVariantFile('bg', { global: cfg, perPage: pages }),
      ...VARIANT_MENUS.filter(([k]) => !skipped.includes(k))
        .map(([k]) => saveVariantFile(k, { pick: lab[k], dials: (lab.dials && lab.dials[k]) || {} })),
    ]);
    const bad = results.filter((r) => !r.ok).length;
    flash(bad ? `${bad} saves FAILED` : skipped.length ? `saved (auto-managed kept: ${skipped.join(' ')})` : 'all saved');
  };
  const setDial = (cat, key, val) => {
    const cur = (lab.dials && lab.dials[cat]) || {};
    writeLab({ dials: { ...(lab.dials || {}), [cat]: { ...cur, [key]: val } } });
  };
  const clearDials = (cat) => {
    const next = { ...(lab.dials || {}) };
    delete next[cat];
    writeLab({ dials: next });
  };
  const active = VARIANTS.find(([v]) => v === eff.style) || VARIANTS[0];
  return (
    <>
      {active[2] !== 'off' && (
        <ConceptCanvas draw={active[2]} comp={active[3]} intensity={eff.intensity} speed={eff.speed} density={eff.density} scale={eff.scale} glo={eff.glo} cglow={eff.cglow} lumen={eff.lumen} cover={eff.cover} hue={eff.hue} posx={eff.posx} posy={eff.posy} huelink={lab.huelink} quality={lab.bgq} />
      )}
      {/* 2026-07-24 prune: the legacy hairlines variant is gone with the rest
          of Maurits's cut list - "Off" stays truly off (AmbientGlow breathes) */}
      {!open && (
        <button type="button" className="bglab-open" onClick={() => setOpen(true)}>
          Variant Control ›
        </button>
      )}
      {open && (
        <div className="bglab" role="group" aria-label="Background + variant lab (temporary)">
          <span className="bglab-l">BG</span>
          <select value={scope} onChange={(e) => setScope(e.target.value)} aria-label="Background scope">
            <option value="global">all pages</option>
            <option value="page">{'this page' + (pageCfg ? ' ●' : '')}</option>
          </select>
          <select value={editing.style} onChange={(e) => set({ style: e.target.value })} aria-label="Background variant">
            {VARIANTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <button type="button" className="bglab-reset" onClick={() => set({ ...DEF_CFG, style: editing.style })} aria-label="Reset background dials">reset</button>
          {scope === 'page' && pageCfg && (
            <button type="button" className="bglab-reset" onClick={() => setPages((p) => { const n = { ...p }; delete n[pathname]; return n; })} aria-label="Remove this page's background override">un-page</button>
          )}
          <button type="button" className="bglab-reset bglab-save" onClick={saveBg}>save bg</button>
          {SLIDERS.map(([k, label, min, max, step]) => {
            /* cover greys out where it does nothing (pulse-family dial) */
            const inert = k === 'cover' && !PULSE_IDS.has(editing.style);
            return (
              <label key={k} style={inert ? { opacity: 0.35 } : undefined} title={inert ? 'coverage drives the pulse-family backgrounds only' : undefined}>{label}
                <input type="range" min={min} max={max} step={step} value={editing[k]} disabled={inert}
                  onChange={(e) => set({ [k]: +e.target.value })} aria-label={'Background ' + k} />
                <b className="tnum">{inert ? 'n/a' : Number(editing[k]).toFixed(step >= 1 ? 0 : 1)}</b>
              </label>
            );
          })}
          {VARIANT_MENUS.map(([k, label, opts]) => (
            <span key={k} className="bglab-row">
              <label>{label}
                <select value={lab[k]} onChange={(e) => { markTierChoice(k); writeLab({ [k]: e.target.value }); }} aria-label={label + ' variant'}>
                  {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </label>
              {DIAL_DEFS[k] && (
                <button type="button" className="bglab-reset" onClick={() => setDialCat(dialCat === k ? '' : k)} aria-label={'Toggle ' + label + ' dials'}>{dialCat === k ? '×' : '≡'}</button>
              )}
              <button type="button" className="bglab-reset bglab-save" onClick={() => saveCat(k)} aria-label={'Save ' + label + ' to file'}>save</button>
              {dialCat === k && DIAL_DEFS[k] && DIAL_DEFS[k].map(([dk, dl, min, max, step]) => {
                const cur = (lab.dials && lab.dials[k] && lab.dials[k][dk]);
                return (
                  <label key={dk} className="bglab-dial">{dl}
                    <input type="range" min={min} max={max} step={step} value={cur == null ? (min + max) / 2 : cur}
                      onChange={(e) => setDial(k, dk, +e.target.value)} aria-label={label + ' ' + dl} />
                    <b className="tnum">{cur == null ? 'auto' : cur}</b>
                  </label>
                );
              })}
              {dialCat === k && DIAL_DEFS[k] && (
                <button type="button" className="bglab-reset" onClick={() => clearDials(k)} aria-label={'Reset ' + label + ' dials to the skin defaults'}>auto</button>
              )}
            </span>
          ))}
          <button type="button" className="bglab-reset bglab-save" onClick={saveAll}>SAVE ALL</button>
          {saveMsg && <b className="bglab-msg">{saveMsg}</b>}
          <button type="button" className="bglab-reset" onClick={() => setOpen(false)} aria-label="Collapse the variant panel">‹ hide</button>
        </div>
      )}
    </>
  );
}
