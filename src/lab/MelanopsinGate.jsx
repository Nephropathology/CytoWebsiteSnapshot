import React from 'react';
import { GLASSES, SPECTRA } from '../realdata.js';

/* LAB CONTRACT (see src/pages/Lab.jsx): default export takes { progress } (0..1) and
   is a PURE function of progress (no clocks, no rAF, no CSS animation); the Lab owns
   time. Named `meta` = { name, referent, selfAssessment }.

   MECHANIC. The melanopsin action spectrum stands as the gate. A shutter closes from
   780 nm DOWN to CytoSleep's real 580 nm block edge; the curve area ABOVE the moving
   cutoff is removed (its filled area drops out, its outline goes to a dim ghost, and
   the spectrum strip greys). The 610 to 630 nm warm reading window is kept lit as a
   notch in the shutter (the band CytoSleep passes so you can still read a screen).

   REAL DATA. block edge, pass band and the 780 nm sweep-start are read from realdata.js
   (GLASSES.block_nm, GLASSES.passband, SPECTRA.grid). The curve is the Govardovskii A1
   visual-pigment nomogram at lambda-max 480 nm, the same template the site's cytocharts
   melanopsin() panel draws; it is the standard fit for the Bailes and Lucas human
   melanopsin action spectrum (peak ~480 nm, near-zero past ~600 nm). Nothing fabricated. */

export const meta = {
  name: 'MelanopsinGate',
  referent:
    'The human melanopsin action spectrum (Bailes and Lucas; Govardovskii A1 nomogram, peak 480 nm) as the retina’s clock sensor, gated by CytoSleep. A shutter closes from 780 nm down to the measured 580 nm block edge, clearing the long-wavelength tail where melanopsin sensitivity is essentially zero (the warm band is free), while the real 610 to 630 nm reading window is kept open.',
  selfAssessment:
    'Verified by reading the code, not by a shot: pure in progress (no clock, no rAF, no CSS animation), coherent at any static progress (cutoff stays in 580 to 780, the kept region is never empty, the fill path always closes), and the curve uses the same coefficients as the site cytocharts.melanopsin() Govardovskii A1 nomogram (lambda-max 480 nm), with the 580 nm edge and 610 to 630 window read from GLASSES, so nothing is fabricated. Honest weakness: melanopsin is near zero across the whole 580 to 780 band the shutter sweeps, so almost no curve AREA is actually removed; the visible payload rides on the greying spectrum strip and the kept warm notch, not on curve-area loss. And because the shutter stops at 580, the blue melanopsin lobe (400 to 580) stays filled and lit, which can misread as passed when CytoSleep in fact blocks that band; this station depicts the 580 gate edge and the preserved reading notch, not the blocking of the lobe. Day and night are both themed via CSS vars but I have not seen either rendered.',
};

/* physical wavelength -> approximate visible color (same ramp as cytocharts/CutoffScrolly) */
function wl2rgb(wl) {
  let r = 0, g = 0, b = 0;
  if (wl >= 380 && wl < 440) { r = -(wl - 440) / 60; b = 1; }
  else if (wl < 490) { g = (wl - 440) / 50; b = 1; }
  else if (wl < 510) { g = 1; b = -(wl - 510) / 20; }
  else if (wl < 580) { r = (wl - 510) / 70; g = 1; }
  else if (wl < 645) { r = 1; g = -(wl - 645) / 65; }
  else if (wl <= 780) { r = 1; }
  return `rgb(${(r * 255) | 0},${(g * 255) | 0},${(b * 255) | 0})`;
}

/* Govardovskii A1 nomogram, lambda-max 480 nm (human melanopsin, Bailes & Lucas shape) */
const LMAX = 480;
function nom(lam) {
  const x = LMAX / lam, A = 0.8795, B = 0.922, C = 1.104;
  const d = Math.exp(69.7 * (A - x)) + Math.exp(28 * (B - x)) + Math.exp(-14.9 * (C - x)) + 0.674;
  return Math.max(0, Math.min(1, 1 / d));
}

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t) => { const u = clamp01(t); return u * u * (3 - 2 * u); }; // organic settle, still pure

// real constants (no magic numbers)
const BLOCK = GLASSES.block_nm;                 // 580 nm, measured block edge
const [PASS_LO, PASS_HI] = GLASSES.passband;    // 610..630 nm reading window
const START = SPECTRA.grid[SPECTRA.grid.length - 1]; // 780 nm, top of the measured grid

// plot geometry (viewBox units) — taller aspect (~1.96:1) so the chart fills the
// PinnedMech stage instead of letterboxing, and the mono labels read larger
const VB_W = 900, VB_H = 460;
const WMIN = 400, WMAX = START;
const X0 = 64, X1 = 872, PT = 74, PB = 330;     // plot box
const SB = 356, SH = 16;                        // spectrum strip
const X = (w) => X0 + ((w - WMIN) / (WMAX - WMIN)) * (X1 - X0);
const Y = (v) => PB - clamp01(v) * (PB - PT);

export default function MelanopsinGate({ progress = 0 }) {
  // shutter cutoff sweeps 780 -> 580 as progress 0 -> 1 (eased for a biological settle)
  const cutoff = START - smooth(progress) * (START - BLOCK);
  const cx = X(cutoff);

  // curve sample points (2 nm), split at the cutoff
  const step = 2;
  const pts = [];
  for (let w = WMIN; w <= WMAX + 0.001; w += step) pts.push([Math.min(w, WMAX), nom(Math.min(w, WMAX))]);

  // full outline (ghost) of the whole action spectrum, always visible
  const ghostD = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' ');

  // kept region = wavelengths up to the cutoff: filled + solid stroke
  const keptTop = [];
  for (let w = WMIN; w <= cutoff + 0.001; w += step) keptTop.push([w, nom(w)]);
  keptTop.push([cutoff, nom(cutoff)]);
  const keptLine = keptTop.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' ');
  const keptFill = `M${X(WMIN).toFixed(1)} ${PB} ${keptLine.replace(/^M/, 'L')} L${cx.toFixed(1)} ${PB} Z`;

  // spectrum strip cells: kept cells keep their real color, removed cells (above cutoff,
  // outside the pass window) grey out to read as inert
  const cells = [];
  for (let w = WMIN; w < WMAX; w += 5) {
    const kept = w <= cutoff || (w >= PASS_LO && w < PASS_HI);
    const fade = w <= 680 ? 0.92 : Math.max(0.4, 0.92 - ((w - 680) / 100) * 0.5);
    cells.push({ w, x: X(w), wpx: X(w + 5) - X(w) + 0.5, kept, fade });
  }

  const ticks = [WMIN, LMAX, BLOCK, PASS_LO, PASS_HI, 700, WMAX];
  const fmt = (n) => Math.round(n);
  const uid = 'melgate';

  return (
    <div className="mgate-wrap" style={{ inlineSize: '100%', blockSize: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`Melanopsin sensitivity with a shutter closed to ${fmt(cutoff)} nm; the 610 to 630 nm warm band is kept open`}
        style={{ inlineSize: '100%', blockSize: 'auto', maxBlockSize: 'min(58svh, 32rem)', display: 'block' }}
      >
        <defs>
          <linearGradient id={`${uid}-fill`} x1="0" y1={PT} x2="0" y2={PB} gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: 'var(--accent)' }} stopOpacity="0.34" />
            <stop offset="1" style={{ stopColor: 'var(--accent)' }} stopOpacity="0.04" />
          </linearGradient>
        </defs>

        {/* eyebrow */}
        <text x={X0} y="34" fontFamily="var(--mono)" fontSize="14" letterSpacing="0.06em"
          style={{ fill: 'var(--accent-ink)' }}>MELANOPSIN SENSITIVITY</text>
        <text x={X1} y="34" textAnchor="end" fontFamily="var(--mono)" fontSize="14"
          style={{ fill: 'var(--txt-dim)' }}>PEAK {LMAX} nm</text>

        {/* plot frame + gridlines */}
        <rect x={X0} y={PT} width={X1 - X0} height={PB - PT} fill="none" style={{ stroke: 'var(--line)' }} strokeWidth="1" />
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <line x1={X0} y1={Y(v)} x2={X1} y2={Y(v)} style={{ stroke: 'var(--line)' }} strokeOpacity="0.7" strokeWidth="1" />
            <text x={X0 - 9} y={Y(v) + 5} textAnchor="end" fontFamily="var(--mono)" fontSize="13"
              style={{ fill: 'var(--txt-dim)' }}>{v * 100}</text>
          </g>
        ))}
        <text x="24" y={(PT + PB) / 2} textAnchor="middle" fontFamily="var(--mono)" fontSize="13"
          style={{ fill: 'var(--txt-dim)' }} transform={`rotate(-90 24 ${(PT + PB) / 2})`}>% of peak</text>

        {/* 480 nm peak anchor */}
        <line x1={X(LMAX)} y1={Y(1)} x2={X(LMAX)} y2={PB} style={{ stroke: 'var(--txt-dim)' }} strokeOpacity="0.5"
          strokeWidth="1" strokeDasharray="3 4" />

        {/* full action-spectrum outline (ghost) */}
        <path d={ghostD} fill="none" style={{ stroke: 'var(--txt-dim)' }} strokeOpacity="0.45" strokeWidth="1.25" strokeDasharray="2 4" />

        {/* kept region: fill + solid stroke */}
        <path d={keptFill} fill={`url(#${uid}-fill)`} />
        <path d={keptLine} fill="none" style={{ stroke: 'var(--accent)' }} strokeWidth="2.5" strokeLinejoin="round" />

        {/* preserved warm reading window 610 to 630 nm */}
        <rect x={X(PASS_LO)} y={PT} width={X(PASS_HI) - X(PASS_LO)} height={PB - PT}
          style={{ fill: 'var(--accent-warm)' }} fillOpacity="0.12" />
        <line x1={X(PASS_LO)} y1={PT} x2={X(PASS_LO)} y2={SB + SH} style={{ stroke: 'var(--accent-warm)' }} strokeOpacity="0.55" strokeWidth="1" />
        <line x1={X(PASS_HI)} y1={PT} x2={X(PASS_HI)} y2={SB + SH} style={{ stroke: 'var(--accent-warm)' }} strokeOpacity="0.55" strokeWidth="1" />
        <text x={(X(PASS_LO) + X(PASS_HI)) / 2} y={PT + 16} textAnchor="middle" fontFamily="var(--mono)" fontSize="12"
          style={{ fill: 'var(--accent-warm)' }}>{PASS_LO}-{PASS_HI}</text>
        <text x={(X(PASS_LO) + X(PASS_HI)) / 2} y={PT + 31} textAnchor="middle" fontFamily="var(--mono)" fontSize="12"
          style={{ fill: 'var(--accent-warm)' }}>kept</text>

        {/* the shutter blade at the moving cutoff */}
        <rect x={cx - 3.5} y={PT - 14} width="7" height="7" style={{ fill: 'var(--accent)' }} />
        <line x1={cx} y1={PT - 7} x2={cx} y2={SB + SH} style={{ stroke: 'var(--accent)' }} strokeWidth="1.5" />
        <text x={cx - 8} y={PT - 7} textAnchor="end" fontFamily="var(--mono)" fontSize="14.5"
          style={{ fill: 'var(--accent)' }}>{fmt(cutoff)} nm</text>

        {/* spectrum strip = wavelength x-axis; removed cells grey out */}
        {cells.map((c) => (
          <rect key={c.w} x={c.x} y={SB} width={c.wpx} height={SH}
            fill={c.kept ? wl2rgb(c.w) : 'var(--txt-dim)'}
            opacity={c.kept ? c.fade : 0.26} />
        ))}
        <rect x={X0} y={SB} width={X1 - X0} height={SH} fill="none" style={{ stroke: 'var(--line)' }} strokeWidth="1" />

        {/* wavelength ticks */}
        {ticks.map((w) => (
          <text key={w} x={X(w)} y={SB + SH + 20} textAnchor="middle" fontFamily="var(--mono)" fontSize="13"
            style={{ fill: 'var(--txt-dim)' }}>{w}</text>
        ))}
        <text x={(X0 + X1) / 2} y={SB + SH + 40} textAnchor="middle" fontFamily="var(--mono)" fontSize="13"
          style={{ fill: 'var(--txt-dim)' }}>Wavelength &middot; nm</text>
      </svg>
    </div>
  );
}
