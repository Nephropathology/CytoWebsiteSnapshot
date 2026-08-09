import React from 'react';
import { GLASSES, SPECTRA } from '../realdata.js';

/* LAB CONTRACT (see src/pages/Lab.jsx): default export takes { progress } (0..1)
   and is a PURE function of progress (no clocks, no rAF, no CSS animation); the
   Lab owns time. Named `meta` = { name, referent, selfAssessment }.

   MECHANIC (reimplemented from scroll-anim-gallery-2026-07-08/
   transmission-cutoff-carve.html). A cutoff blade sweeps up the wavelength axis,
   carving a transmission curve on a T-vs-lambda chart: it blocks the short
   wavelengths (transmission collapses to a floor) and opens the warm band. This
   is a DIFFERENT mechanic/form from SpectrumEater (which collapses a spectral
   BAND to a residue line) even though both speak to the same CytoSleep truth.

   HONESTY. The real CytoSleep lens has ONE fixed cutoff (~580 nm); it is not
   tunable. So the swept curve here is an IDEALISED sharp-cutoff filter model and
   is LABELLED as such. It is anchored to reality two ways: (1) the blade ends on
   the MEASURED 580 nm block edge (GLASSES.block_nm) and the 610-630 passband
   (GLASSES.passband); (2) the MEASURED CytoSleep transmission (SPECTRA.cytosleep
   / SPECTRA.baseline, Hopoocolor OHSP-350F) is plotted as a fixed reference curve
   the idealised carve settles onto. The @480 nm melanopic readout shows the
   idealised value AND the measured one, so nothing is fabricated or unlabelled.
   The demo's performance.now breath and time-driven "streaming" are removed; the
   amber-through-passband ticks are a pure translate in progress.

   MOTION: translate (blade + amber ticks), draw-on/opacity (curve, fill, gate).
   No rotation, nothing that flashes. */

const LO = 380;
const HI = 780;
const BLOCK = GLASSES.block_nm; // 580, the measured block edge (sweep destination)
const PB = GLASSES.passband; // [610, 630]
const MEL = 480; // melanopsin peak (real)
const SWEEP_END = 0.6; // p at which the blade reaches 580
const FLOOR = 0.02; // idealised residual transmission of the blocked band

const VB_W = 760;
const VB_H = 300;
const PX0 = 64;
const PX1 = 712;
const PT = 58;
const PBt = 220;
const CW = PX1 - PX0;
const CH = PBt - PT;
const X = (wl) => PX0 + ((wl - LO) / (HI - LO)) * CW;
const Y = (v) => PBt - clamp01(v) * CH;

function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

function wl2rgb(wl) {
  let r = 0;
  let g = 0;
  let b = 0;
  if (wl >= 380 && wl < 440) { r = -(wl - 440) / 60; b = 1; }
  else if (wl < 490) { g = (wl - 440) / 50; b = 1; }
  else if (wl < 510) { g = 1; b = -(wl - 510) / 20; }
  else if (wl < 580) { r = (wl - 510) / 70; g = 1; }
  else if (wl < 645) { r = 1; g = -(wl - 645) / 65; }
  else if (wl <= 780) { r = 1; }
  return `rgb(${(r * 255) | 0},${(g * 255) | 0},${(b * 255) | 0})`;
}

/* idealised sharp-cutoff filter model (LABELLED illustrative) */
const edgeAt = (p) => lerp(LO, BLOCK, clamp01(p / SWEEP_END));
const Tideal = (wl, edge) => FLOOR + (1 - FLOOR) * smooth(edge - 9, edge + 9, wl);

/* MEASURED CytoSleep transmission fraction (real anchor) */
const trAt = (i) =>
  SPECTRA.baseline[i] > 0.4 ? clamp01(SPECTRA.cytosleep[i] / SPECTRA.baseline[i]) : 0;
function trInterp(nm) {
  const f = (nm - LO) / 5;
  const i = Math.max(0, Math.min(SPECTRA.grid.length - 2, Math.floor(f)));
  const u = clamp01(f - i);
  return trAt(i) * (1 - u) + trAt(i + 1) * u;
}
const MEAS_480 = trInterp(MEL); // measured melanopic transmittance at 480 nm (~0)

/* measured reference polyline (fixed, static) */
const MPTS = SPECTRA.grid
  .map((w, i) => ({ w, tr: trAt(i) }))
  .filter((q) => q.w >= LO && q.w <= HI)
  .map((q) => `${X(q.w).toFixed(1)},${Y(q.tr).toFixed(1)}`)
  .join(' ');

/* spectral fill columns (static geometry; transmission applied per render) */
const NCOL = 120;
const COLS = [];
for (let i = 0; i < NCOL; i += 1) {
  const wl = lerp(LO, HI, i / (NCOL - 1));
  COLS.push({ wl, x: X(wl), w: CW / (NCOL - 1) + 1, color: wl2rgb(wl) });
}

const TICKS = [LO, MEL, BLOCK, PB[0], PB[1], 700, HI];
const GATE_ROWS = 12;

export const meta = {
  name: 'TransmissionCutoffCarve',
  referent:
    'CytoSleep lens transmission as a T-vs-wavelength chart: a cutoff blade carves the short wavelengths down and keeps the warm band, ending on the MEASURED 580 nm block edge (GLASSES.block_nm) with the 610-630 passband (GLASSES.passband) open. The measured CytoSleep transmission (SPECTRA, Hopoocolor OHSP-350F) is the fixed reference curve the idealised carve settles onto; @480 nm melanopic transmittance is read out both idealised and measured.',
  selfAssessment:
    'Not shot by me (verifier will): pure in progress (removed the demo\'s performance.now breath and time-driven streaming), coherent at any static p, motion is translate + draw-on + opacity only, no rotation, nothing that flashes (the amber ticks are a slow one-way translate). Honesty is the crux: the real lens is NOT tunable, so the swept curve is an idealised sharp-cutoff model and is labelled "idealised" in-render, anchored by the measured curve plotted underneath and by the @480 readout showing both values. Doubts: shares the CytoSleep-transmission referent with SpectrumEater (I judge the chart form + carve mechanic distinct, but a reviewer may still find it thematically close); the idealised curve and measured curve do not perfectly coincide near the edge (measured rolls off more gradually), which is visible and intended but must not be read as the idealised model being the measurement.',
};

const ARIA =
  'A transmission chart where a cutoff blade sweeps to the measured 580 nanometre block edge, collapsing the short-wavelength transmission and keeping the 610 to 630 nanometre passband open; a measured CytoSleep reference curve is plotted underneath.';

export default function TransmissionCutoffCarve({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const edge = edgeAt(p);
  const ex = X(edge);
  const gp = clamp01((p - SWEEP_END) / (1 - SWEEP_END));

  /* idealised carve curve path */
  let curve = '';
  for (let i = 0; i <= 120; i += 1) {
    const wl = lerp(LO, HI, i / 120);
    curve += `${i ? 'L' : 'M'}${X(wl).toFixed(1)} ${Y(Tideal(wl, edge)).toFixed(1)} `;
  }

  const melIdeal = Tideal(MEL, edge) * 100;

  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '47rem', marginInline: 'auto', paddingInline: 'var(--cds-spacing-03)' }}>
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        role="img"
        aria-label={ARIA}
        style={{ display: 'block', inlineSize: '100%', blockSize: 'auto', fontFamily: 'var(--mono)' }}
      >
        {/* eyebrow */}
        <text x={PX0} y={22} fontSize={9} fill="var(--txt-dim)" style={{ letterSpacing: '0.12em' }}>
          CYTOSLEEP TRANSMISSION
        </text>
        <text x={PX1} y={22} fontSize={9} textAnchor="end" fill="var(--accent-ink)">
          idealised cutoff carve
        </text>

        {/* spectral fill: grey base + colour scaled by idealised transmission */}
        {COLS.map((c) => {
          const tr = Tideal(c.wl, edge);
          const a = 0.16 + 0.66 * tr;
          return (
            <g key={c.wl}>
              <rect x={c.x} y={PT} width={c.w} height={CH} fill="var(--txt-dim)" opacity={0.12} />
              <rect x={c.x} y={Y(tr)} width={c.w} height={PBt - Y(tr)} fill={c.color} opacity={a} />
            </g>
          );
        })}

        {/* passband reference band 610-630 (quiet orange) */}
        <rect x={X(PB[0])} y={PT} width={X(PB[1]) - X(PB[0])} height={CH} fill="var(--accent)" opacity={0.1} />

        {/* amber light streaming through the open passband (pure translate in p) */}
        {gp > 0.001 && Array.from({ length: GATE_ROWS }).map((_, i) => {
          const s = (i * 0.618) % 1; // fixed per-row offset
          const f = clamp01(gp * 1.3 - s * 0.3);
          if (f <= 0) return null;
          const rx = lerp(X(600), PX1 + 26, f);
          const fy = PT + (CH * (i + 0.5)) / GATE_ROWS;
          const a = 0.28 * gp * (1 - f) + 0.05;
          return <rect key={i} x={rx} y={fy - 1} width={22} height={2} fill="var(--accent)" opacity={a} />;
        })}

        {/* measured CytoSleep reference curve (real anchor, fixed) */}
        <polyline points={MPTS} fill="none" stroke="var(--purple)" strokeWidth={1.25} strokeDasharray="3 3" opacity={0.75} strokeLinejoin="round" />

        {/* idealised carve curve */}
        <path d={curve} fill="none" stroke="var(--txt)" strokeWidth={2} strokeLinejoin="round" />

        {/* plot frame + gridlines */}
        <rect x={PX0} y={PT} width={CW} height={CH} fill="none" stroke="var(--frame)" strokeWidth={1} />
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <line x1={PX0} y1={Y(v)} x2={PX1} y2={Y(v)} stroke="var(--line)" strokeWidth={1} />
            <text x={PX0 - 9} y={Y(v) + 4} fontSize={10} textAnchor="end" fill="var(--txt-dim)" style={{ fontVariantNumeric: 'tabular-nums' }}>{v * 100}</text>
          </g>
        ))}

        {/* 480 nm melanopic marker */}
        <line x1={X(MEL)} y1={PT} x2={X(MEL)} y2={PBt} stroke="var(--purple)" strokeWidth={1} strokeDasharray="3 4" opacity={0.55} />

        {/* the cutoff blade (translate; square cap; no rotation) */}
        <line x1={ex} y1={PT - 8} x2={ex} y2={PBt + 8} stroke="var(--accent)" strokeWidth={2} />
        <rect x={ex - 4} y={PT - 16} width={8} height={8} fill="var(--accent)" stroke="var(--frame)" strokeWidth={1} />

        {/* wavelength ticks */}
        {TICKS.map((wl) => (
          <g key={wl}>
            <line x1={X(wl)} y1={PBt} x2={X(wl)} y2={PBt + 6} stroke="var(--frame)" strokeWidth={1} />
            <text x={X(wl)} y={PBt + 18} fontSize={10} textAnchor="middle" fill={wl === BLOCK ? 'var(--txt)' : 'var(--txt-dim)'} style={{ fontVariantNumeric: 'tabular-nums' }}>{wl}</text>
          </g>
        ))}
        <text x={(PX0 + PX1) / 2} y={PBt + 34} fontSize={10} textAnchor="middle" fill="var(--txt-dim)" style={{ letterSpacing: '0.08em' }}>
          WAVELENGTH {'·'} nm
        </text>

        {/* readout */}
        <text x={PX1} y={PT - 26} fontSize={9} textAnchor="end" fill="var(--txt-dim)">MELANOPIC @480 nm</text>
        <text x={PX1} y={PT - 10} fontSize={16} textAnchor="end" fill="var(--accent)" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {melIdeal.toFixed(melIdeal < 10 ? 1 : 0)}%
        </text>

        {/* provenance / honesty captions */}
        <text x={PX0} y={VB_H - 24} fontSize={9} fill="var(--txt-dim)">
          block edge {Math.round(edge)} nm {'→'} measured 580 nm {'·'} @480 measured {Math.round(MEAS_480 * 100)}%
        </text>
        <text x={PX0} y={VB_H - 10} fontSize={9} fill="var(--txt-dim)" opacity={0.9}>
          solid = idealised sharp-cutoff model {'·'} dashed purple = measured CytoSleep (Hopoocolor OHSP-350F)
        </text>
      </svg>
    </div>
  );
}
