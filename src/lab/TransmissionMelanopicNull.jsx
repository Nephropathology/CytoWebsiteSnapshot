import React from 'react';
import { SPECTRA, GLASSES } from '../realdata.js';

/* LAB MECHANIC (2026-07-08): TRANSMISSION · MELANOPIC NULL.
   Reimplemented from scroll-anim-gallery-2026-07-08/transmission-melanopic-null.html.
   The original swept a fabricated smoothstep "gate edge" across a fabricated
   gaussian melanopsin curve. Here the two fabricated curves are replaced with
   REAL/STANDARD ones and the scroll is replaced by `progress`:

     - melanopsin sensitivity  = Govardovskii A1 nomogram, lambda-max 480 nm
       (the same template MelanopsinGate and the site cytocharts use; the standard
       fit for the Bailes & Lucas human melanopsin action spectrum). Standard, not
       fabricated.
     - lens transmission       = the MEASURED CytoSleep transmission fraction,
       SPECTRA.cytosleep / SPECTRA.baseline (Hopoocolor OHSP-350F), using the same
       baseline>0.4 noise guard as SpectrumEater / cytocharts.
     - leak = the PRODUCT curve M(λ)·T(λ); its integral is the readout.

   PROGRESS = how much of the real lens is applied. The transmitted fraction morphs
   T_p(λ) = lerp(1, T_measured(λ), p): at p=0 the lens is off (flat 1.0, full
   melanopic exposure), at p=1 it is the full measured CytoSleep lens. The leak
   (product) fill collapses and the leak readout falls from 100% to the real
   residual. Equivalently the transmitted spectrum runs lerp(baseline, cytosleep, p),
   a continuum of real intermediate states, so every static frame is physical.

   The leak metric is the EQUAL-ENERGY melanopic transmittance sum(M·T_p)/sum(M)
   over the measured grid (identical normalisation to the source demo; labelled as
   such in-render). Distinct from MelanopsinGate (a shutter over one curve, keeps a
   reading notch) and SpectrumEater (a moving edge eating one band): this station's
   payload is the PRODUCT integral closing to null.

   Contract: pure function of `progress`. No clocks, no rAF, no CSS animation (the
   original's performance.now() "breath" glow is removed). Coherent at any static p.
   Motion = draw-on / vertical scale / opacity only; no rotation, nothing that flashes. */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/* Govardovskii A1 nomogram, human melanopsin, lambda-max 480 nm */
const LMAX = 480;
function nom(lam) {
  const x = LMAX / lam, A = 0.8795, B = 0.922, C = 1.104;
  const d = Math.exp(69.7 * (A - x)) + Math.exp(28 * (B - x)) + Math.exp(-14.9 * (C - x)) + 0.674;
  return Math.max(0, Math.min(1, 1 / d));
}

/* measured CytoSleep transmission fraction at grid index i (same guard as cytocharts) */
const trAt = (i) =>
  SPECTRA.baseline[i] > 0.4 ? clamp01(SPECTRA.cytosleep[i] / SPECTRA.baseline[i]) : 0;

const WMIN = 400, WMAX = 700;
const BLOCK = GLASSES.block_nm;               // 580 nm, measured flat-block edge
const [PASS_LO, PASS_HI] = GLASSES.passband;  // 610..630 nm reading window

/* measured-grid indices inside the display band, and the equal-energy melanopic norm */
const GI = [];
for (let i = 0; i < SPECTRA.grid.length; i += 1) {
  const w = SPECTRA.grid[i];
  if (w >= WMIN && w <= WMAX) GI.push(i);
}
let MSUM = 0;
for (const i of GI) MSUM += nom(SPECTRA.grid[i]);

/* plot geometry (viewBox units) */
const VB_W = 900, VB_H = 348;
const X0 = 64, X1 = 864, PT = 66, PB = 250;
const X = (w) => X0 + ((w - WMIN) / (WMAX - WMIN)) * (X1 - X0);
const Y = (v) => PB - clamp01(v) * (PB - PT);

const SENS = '#8f6bff';   // melanopsin sensitivity (cool / circadian identity)
const LEAK = '#6e3cff';   // leak product fill (night / purple)
const PASSED = '#ff6a2c'; // lens transmission = the warm light that passes (day / orange)

const TICKS = [400, LMAX, 520, BLOCK, PASS_LO, PASS_HI, 700];

export const meta = {
  name: 'TransmissionMelanopicNull',
  referent:
    'The melanopic leak integral closing to null. Melanopsin sensitivity (Govardovskii A1 nomogram, lambda-max 480 nm) times the MEASURED CytoSleep transmission (SPECTRA.cytosleep / baseline, Hopoocolor OHSP-350F): as progress applies the real lens the product area collapses and the equal-energy melanopic transmittance falls from 100% toward the real residual near zero. The 580 nm block edge and 610-630 nm reading window are the measured GLASSES values.',
  selfAssessment:
    'Verified by reading the code, not a shot: pure in progress (no clock, no rAF, no CSS animation; the original performance.now() breath glow is gone), and coherent at any static p because the transmitted fraction T_p = lerp(1, measured, p) stays in [0,1] so the product M·T_p is a valid closed fill at every value. Real inputs: the melanopsin curve is the same standard nomogram as MelanopsinGate, and the transmission is the measured CytoSleep fraction with the baseline>0.4 guard, so the leak endpoint (~0% at p=1) is a derived number, not drawn. Honest caveats: (1) the leak is the EQUAL-ENERGY melanopic transmittance sum(M·T_p)/sum(M), not weighted by a specific illuminant, and it is labelled that way in-render; (2) because CytoSleep blocks the entire melanopic band, the real residual is essentially null (rounds to ~0.0-0.1%), which is the honest result but can read as almost too clean; (3) I replaced the demo sweeping-edge motion with a lens-fade-in crossfade, which is the physically honest reading of a single measured lens but loses the literal moving "jaw"; (4) not yet seen rendered in either theme.',
};

export default function TransmissionMelanopicNull({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);

  // partial-lens transmitted fraction at grid index i: off(1) -> measured
  const Tp = (i) => 1 + p * (trAt(i) - 1);

  // leak = equal-energy melanopic transmittance over the measured grid
  let leakSum = 0;
  for (const i of GI) leakSum += nom(SPECTRA.grid[i]) * Tp(i);
  const leak = (100 * leakSum) / MSUM;

  // melanopsin sensitivity outline (fine 2 nm analytic sampling)
  let mLine = '';
  for (let w = WMIN; w <= WMAX + 0.001; w += 2) {
    mLine += `${w === WMIN ? 'M' : 'L'}${X(w).toFixed(1)} ${Y(nom(w)).toFixed(1)} `;
  }

  // lens transmission line through the real measured grid points
  let tLine = '';
  GI.forEach((i, k) => {
    tLine += `${k ? 'L' : 'M'}${X(SPECTRA.grid[i]).toFixed(1)} ${Y(Tp(i)).toFixed(1)} `;
  });

  // leak product path (M·T_p) through the real grid points, plus a closed fill
  let leakTop = '';
  GI.forEach((i, k) => {
    leakTop += `${k ? 'L' : 'M'}${X(SPECTRA.grid[i]).toFixed(1)} ${Y(nom(SPECTRA.grid[i]) * Tp(i)).toFixed(1)} `;
  });
  const leakFill = `M${X(WMIN).toFixed(1)} ${PB} ${leakTop.replace(/^M/, 'L')} L${X(WMAX).toFixed(1)} ${PB} Z`;

  const leakTxt = `${leak.toFixed(leak < 10 ? 1 : 0)}%`;
  const uid = 'melnull';

  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '48rem', marginInline: 'auto', paddingInline: 'var(--cds-spacing-03)' }}>
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`Melanopsin sensitivity times measured CytoSleep transmission. As the lens is applied the leak product collapses; equal-energy melanopic transmittance is ${leakTxt}.`}
        style={{ display: 'block', inlineSize: '100%', blockSize: 'auto', fontFamily: 'var(--mono)' }}
      >
        <defs>
          <linearGradient id={`${uid}-fill`} x1="0" y1={PT} x2="0" y2={PB} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={LEAK} stopOpacity="0.34" />
            <stop offset="1" stopColor={LEAK} stopOpacity="0.03" />
          </linearGradient>
        </defs>

        {/* eyebrow + leak readout */}
        <text x={X0} y="24" fontSize="12.5" letterSpacing="0.06em" fill="var(--txt-dim)">MELANOPIC LEAK</text>
        <text x={X1} y="20" textAnchor="end" fontSize="26" fill={LEAK} style={{ fontVariantNumeric: 'tabular-nums' }}>{leakTxt}</text>
        <text x={X1} y="36" textAnchor="end" fontSize="10" fill="var(--txt-dim)">equal-energy melanopic transmittance</text>

        {/* plot frame + horizontal grid */}
        <rect x={X0} y={PT} width={X1 - X0} height={PB - PT} fill="none" stroke="var(--line)" strokeWidth="1" />
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <line x1={X0} y1={Y(v)} x2={X1} y2={Y(v)} stroke="var(--line)" strokeOpacity="0.7" strokeWidth="1" />
            <text x={X0 - 9} y={Y(v) + 4} textAnchor="end" fontSize="11" fill="var(--txt-dim)">{v.toFixed(1)}</text>
          </g>
        ))}

        {/* 480 nm melanopsin peak anchor */}
        <line x1={X(LMAX)} y1={Y(1)} x2={X(LMAX)} y2={PB} stroke="var(--txt-dim)" strokeOpacity="0.5" strokeWidth="1" strokeDasharray="3 4" />
        <text x={X(LMAX)} y={PT - 6} textAnchor="middle" fontSize="10.5" fill={SENS}>peak {LMAX}</text>

        {/* preserved warm reading window 610-630 nm */}
        <rect x={X(PASS_LO)} y={PT} width={X(PASS_HI) - X(PASS_LO)} height={PB - PT} fill={PASSED} fillOpacity="0.10" />
        <text x={(X(PASS_LO) + X(PASS_HI)) / 2} y={PT + 13} textAnchor="middle" fontSize="10" fill={PASSED}>{PASS_LO}-{PASS_HI} open</text>

        {/* 580 nm measured block edge */}
        <line x1={X(BLOCK)} y1={PT} x2={X(BLOCK)} y2={PB} stroke="var(--txt-dim)" strokeOpacity="0.55" strokeWidth="1" strokeDasharray="2 5" />

        {/* leak = product fill + outline (collapses toward null) */}
        <path d={leakFill} fill={`url(#${uid}-fill)`} />
        <path d={leakTop} fill="none" stroke={LEAK} strokeWidth="1.5" strokeLinejoin="round" />

        {/* melanopsin sensitivity outline (the sensor) */}
        <path d={mLine} fill="none" stroke={SENS} strokeWidth="1.75" strokeLinejoin="round" strokeOpacity="0.9" />

        {/* lens transmission (the light that passes) */}
        <path d={tLine} fill="none" stroke={PASSED} strokeWidth="2.25" strokeLinejoin="round" />

        {/* wavelength ticks */}
        {TICKS.map((w) => (
          <g key={w}>
            <line x1={X(w)} y1={PB} x2={X(w)} y2={PB + 6} stroke="var(--frame)" strokeWidth="1" />
            <text x={X(w)} y={PB + 20} textAnchor="middle" fontSize="11" fill={w === BLOCK ? 'var(--txt)' : 'var(--txt-dim)'} style={{ fontVariantNumeric: 'tabular-nums' }}>{w}</text>
          </g>
        ))}
        <text x={(X0 + X1) / 2} y={PB + 36} textAnchor="middle" fontSize="11" fill="var(--txt-dim)">Wavelength &middot; nm</text>

        {/* legend */}
        <g fontSize="10.5" fill="var(--txt-dim)">
          <line x1={X0} y1="322" x2={X0 + 20} y2="322" stroke={SENS} strokeWidth="1.75" />
          <text x={X0 + 26} y="326">melanopsin sensitivity (nomogram, 480 nm)</text>
          <line x1={X0 + 300} y1="322" x2={X0 + 320} y2="322" stroke={PASSED} strokeWidth="2.25" />
          <text x={X0 + 326} y="326">measured lens transmission</text>
          <rect x={X0 + 520} y="318" width="20" height="8" fill={LEAK} fillOpacity="0.34" />
          <text x={X0 + 546} y="326">leak = product</text>
        </g>
      </svg>
    </div>
  );
}
