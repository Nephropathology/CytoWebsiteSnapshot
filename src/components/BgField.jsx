import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useLab, writeLab, PICKS, DIALS, DIAL_UNITS } from '../variantlab.js';

/* SNAPSHOT LOCK 2026-08-09: the variant lab is gone. Only the five chosen
   background draws survive (plus their shared helpers); the per-page
   assignments live in BG_PAGES below, baked from the saved variant-state.
   The main build keeps the full lab; this snapshot is a hosting artifact. */

/* the surviving variant list: [id, label, draw, comp] */
const VARIANTS = [
  ['s1', 'S1 Slow sun · two lights', 'slowsun', { kind: 'meeting' }],
  ['h5', 'H5 Halo · reverse arc', 'halo', { cx: 0.16, cy: 0.85, n: 4, arc: 0.42, dir: -1 }],
  ['q1', 'Q1 3D cube lattice', 'cubelattice', {}],
  ['ap6', 'AP6 Anneal bloom', 'annealbloom', {}],
  ['cb6', 'CB6 Lattice flight', 'latticeflight', {}],
  ['off', 'Off (ambient only)', 'off', {}],
];

/* Maurits's saved backgrounds, baked verbatim from variant-state at lock time.
   A route with an entry paints ITS background; every other route (About, FAQ,
   404s, anything unmatched) paints BG_GLOBAL - his ruling: same as terms. */
const BG_GLOBAL = { style: 'h5', intensity: 0.5, speed: 1, density: 7.7, scale: 0.56, hue: 0, glo: 3.2, cglow: 3.25, lumen: 0.7, cover: 0.55, posx: 0.5, posy: 0.5 };
const Q1_ARTICLE = { style: 'q1', intensity: 5.4, speed: 0.16, density: 10.5, scale: 1.87, hue: 0, glo: 3, cglow: 1.8, lumen: 0.96, cover: 0.55, posx: 0.5, posy: 0.5 };
const BG_PAGES = {
  '/': { style: 'ap6', intensity: 1.4, speed: 1.3, density: 2.9, scale: 1.12, hue: 0, glo: 5.2, cglow: 6, lumen: 1, cover: 0.57, posx: 0.47, posy: 0.47 },
  '/panels': { style: 's1', intensity: 1.5, speed: 4.6, density: 3.9, scale: 0.7, hue: 0, glo: 0.9, cglow: 1.7, lumen: 0.33, cover: 0.55, posx: 0.5, posy: 0.5 },
  '/glasses': { style: 's1', intensity: 1.5, speed: 4.6, density: 3.9, scale: 0.7, hue: 0, glo: 0.95, cglow: 1.7, lumen: 0.34, cover: 0.55, posx: 0.5, posy: 0.5 },
  '/science': { style: 'cb6', intensity: 2.7, speed: 0.82, density: 7.7, scale: 0.8, hue: 0, glo: 0.1, cglow: 6, lumen: 0.87, cover: 0.55, posx: 0.5, posy: 0.54 },
  '/science/what-is-red-light-therapy': Q1_ARTICLE,
  '/science/melatonin': Q1_ARTICLE,
  '/science/at-home-versus-research-dosing': Q1_ARTICLE,
  '/science/red-light-therapy-and-skin-health': Q1_ARTICLE,
  '/science/resistance-exercise': Q1_ARTICLE,
  '/science/ray-peat-interview': Q1_ARTICLE,
  '/science/vladimir-heiskanen-interview': Q1_ARTICLE,
  '/science/jelle-hoste-interview': Q1_ARTICLE,
  '/science/freddyfairhair-interview': Q1_ARTICLE,
  '/policy/terms-and-conditions': BG_GLOBAL,
  '/policy/privacy-policy': BG_GLOBAL,
  '/policy/returns': BG_GLOBAL,
  '/policy/shipping': BG_GLOBAL,
  '/contact': BG_GLOBAL,
  '/manuals': BG_GLOBAL,
  '/affiliates': BG_GLOBAL,
};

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
        if (sessionStorage.getItem('cyto-autodemote-v1')) return;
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

/* ============================================================================
   The baked background component. Everything the old 250-line lab panel did
   (menus, sliders, save bridge, per-page scoping UI) is gone; what remains is:
   pick the route's background, stamp the chosen skins as data attributes,
   stamp the saved dial values as CSS custom properties, and keep the two
   LIVE tier behaviors (glass + video) that progressive enhancement raises.
   ============================================================================ */
export default function BgField() {
  const lab = useLab();
  const { pathname } = useLocation();
  const eff = BG_PAGES[pathname] || BG_GLOBAL;
  /* chosen skins + saved dials: constants, stamped once */
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-graphskin', PICKS.graph);
    root.setAttribute('data-mela', PICKS.mela);
    root.setAttribute('data-orbs', PICKS.orbs);
    root.setAttribute('data-orbmat', PICKS.orbs); /* DOM orb engine material */
    root.setAttribute('data-hero', PICKS.hero);
    root.setAttribute('data-buy', PICKS.buy);
    root.setAttribute('data-cart', PICKS.cart);
    root.setAttribute('data-cards', PICKS.cards);
    root.setAttribute('data-dial', PICKS.dial);
    root.setAttribute('data-fam', PICKS.fam);
    for (const [cat, vals] of Object.entries(DIALS)) {
      for (const [k, v] of Object.entries(vals)) {
        root.style.setProperty(`--lab-${cat}-${k}`, v + ((DIAL_UNITS[cat] || {})[k] || ''));
      }
    }
  }, []);
  /* glass tier is LIVE: progressive enhancement upgrades lite -> full */
  useEffect(() => { document.documentElement.setAttribute('data-glass', lab.glass); }, [lab.glass]);
  /* VIDEO tier: stills = every <video> pauses on its frame (decode stops).
     Re-runs per route so new mounts obey; components re-check the attribute
     on the tier event (a one-shot pause is not authoritative against
     IO / ready-event / visibility restarts). */
  useEffect(() => {
    document.documentElement.setAttribute('data-video', lab.video);
    if (lab.video === 'still') document.querySelectorAll('video').forEach((v) => { try { v.pause(); } catch (_) { /* noop */ } });
    else document.querySelectorAll('video[autoplay]').forEach((v) => { const pr = v.play(); if (pr && pr.catch) pr.catch(() => { /* noop */ }); });
    window.dispatchEvent(new CustomEvent('cyto-videotier', { detail: lab.video }));
  }, [lab.video, pathname]);
  const active = VARIANTS.find(([v]) => v === eff.style) || VARIANTS[0];
  if (active[2] === 'off') return null;
  return (
    <ConceptCanvas draw={active[2]} comp={active[3]} intensity={eff.intensity} speed={eff.speed} density={eff.density} scale={eff.scale} glo={eff.glo} cglow={eff.cglow} lumen={eff.lumen} cover={eff.cover} hue={eff.hue} posx={eff.posx} posy={eff.posy} huelink={PICKS.huelink} quality={lab.bgq} />
  );
}
