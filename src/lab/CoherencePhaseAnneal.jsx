import React from 'react';
import './CoherencePhaseAnneal.scss';

/* LAB CONTRACT (src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1); no internal clocks, no rAF, no CSS animation.

   CoherencePhaseAnneal: a lattice of oscillators drifts out of phase;
   progress raises the coupling and the population anneals into phase-lock,
   the Kuramoto order parameter r climbing to 1 as the whole field settles
   onto one line. Neural annealing toward consonance, shown as a field.

   Deliberate deviations from the source demo (scroll-anim-gallery-2026-07-08/
   coherence-phase-anneal.html):
   - the demo INTEGRATED the Kuramoto ODE over wall-clock time, which cannot
     be pure in progress. This uses the demo's own reduced-motion closed form:
     each oscillator's phase is a fixed golden-angle offset contracted toward
     the mean phase by the coupling, so every progress value is the annealed
     equilibrium at that coupling, not a live integration (stated in-render).
   - the demo's rotating 1px phase HANDS would be rotation sweeps; phase here
     is shown as vertical displacement sin(theta) instead (translate-only):
     an incoherent field ripples, a locked field lies flat on its baselines.
   - the order parameter r and the locked fraction are genuinely computed
     from the phases drawn in the frame; the coupling K is a modelled dial,
     labeled as such. No measured data is claimed anywhere. */

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => t * t * (3 - 2 * t);
const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixHex = (a, b, t) => {
  const A = hx(a);
  const B = hx(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
};

const W = 1000;
const H = 420;
const COLS = 20;
const ROWS = 8;
const N = COLS * ROWS;
const FX0 = 36;
const FX1 = 660;
const FY0 = 60;
const FY1 = 360;
const AMP = 16; // displacement amplitude, < half the row gap

/* deterministic golden-angle phase spread in (-pi, pi): the same field every
   render, so the component is a pure function of progress alone */
const TAU = Math.PI * 2;
const SPREAD = Array.from({ length: N }, (_, i) => ((i * 2.399963229728653) % TAU) - Math.PI);

const GRID = [];
{
  const dx = (FX1 - FX0) / (COLS - 1);
  const dy = (FY1 - FY0) / (ROWS - 1);
  for (let j = 0; j < ROWS; j += 1) {
    for (let i = 0; i < COLS; i += 1) {
      GRID.push({ x: FX0 + i * dx, y: FY0 + j * dy });
    }
  }
}
const ROW_YS = Array.from({ length: ROWS }, (_, j) => FY0 + (j * (FY1 - FY0)) / (ROWS - 1));

const MX = 700; // meter panel
const MW = 264;
const K_MAX = 3.2; // modelled coupling at full progress (demo's dial)

const monoS = (size, extra) => ({ fontFamily: 'var(--mono)', fontSize: size, ...extra });

export const meta = {
  name: 'CoherencePhaseAnneal',
  referent:
    'Kuramoto phase-locking as the annealing story: 160 oscillators on a lattice, phases spread golden-angle style, contracted toward the mean as progress raises the coupling; the order parameter r (genuinely computed from the phases drawn in each frame) climbs from near 0 to 1 as the rippling field settles flat onto its baselines. Illustrative model, labeled in-render: equilibria per coupling, not a live integration, and no measured data claimed.',
  selfAssessment:
    'Honest about what purity costs: the demo integrated the real Kuramoto ODE and its beating character dies when time is removed, leaving a static coupling-to-order sweep whose r(p) curve (about 0 to 0.64 to 1, the sinc of the contracted spread) follows from my golden-angle choice rather than any dynamics; r and locked % are at least computed from what is drawn, and rotating hands were deliberately replaced with translate-only displacement per the motion law. Unrendered doubt: a rippling dotfield flattening may read as a cousin of DotfieldCoalesce even though the mechanic (phase contraction vs position lerp) differs.',
};

export default function CoherencePhaseAnneal({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const coh = ease(p);
  const K = K_MAX * coh; // modelled dial, labeled in-render

  /* phases at this coupling (mean phase 0), and the true order parameter of
     exactly what gets drawn */
  const spread = 1 - coh;
  let sx = 0;
  let sy = 0;
  let locked = 0;
  const theta = new Array(N);
  for (let i = 0; i < N; i += 1) {
    const th = spread * SPREAD[i];
    theta[i] = th;
    sx += Math.cos(th);
    sy += Math.sin(th);
    if (Math.cos(th) > 0.85) locked += 1;
  }
  sx /= N;
  sy /= N;
  const r = Math.hypot(sx, sy);
  const lockPct = (locked / N) * 100;

  const state = r > 0.9 ? 'PHASE-LOCKED · CONSONANT' : r > 0.4 ? 'ANNEALING' : 'INCOHERENT';
  const stateCol = r > 0.9 ? '#ff6a2c' : r > 0.4 ? '#ff8a3c' : 'var(--txt-dim)';

  return (
    <div className="cpanneal">
      <svg
        className="cpanneal-svg"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`Oscillator field at coupling ${K.toFixed(2)}: order parameter ${r.toFixed(2)}, ${lockPct.toFixed(0)} percent phase-locked.`}
      >
        {/* row baselines: the consonant rest state the field anneals onto */}
        {ROW_YS.map((y) => (
          <line key={y} x1={FX0} y1={y.toFixed(1)} x2={FX1} y2={y.toFixed(1)} stroke="var(--frame)" strokeWidth="1" strokeOpacity="0.6" vectorEffect="non-scaling-stroke" />
        ))}

        {/* oscillators: phase = vertical displacement (translate-only), colour
            saturates lavender-grey to orange as each aligns with the mean */}
        {GRID.map((g, i) => {
          const th = theta[i];
          const dyv = Math.sin(th) * AMP;
          const align = Math.max(0, Math.cos(th));
          const sat = align * coh;
          const col = mixHex('#9a8fb8', '#ff6a2c', sat);
          const yDot = g.y + dyv;
          return (
            <g key={i}>
              <line x1={g.x.toFixed(1)} y1={g.y.toFixed(1)} x2={g.x.toFixed(1)} y2={yDot.toFixed(2)} stroke={col} strokeWidth="1" strokeOpacity="0.5" vectorEffect="non-scaling-stroke" />
              <rect x={(g.x - 2.5).toFixed(1)} y={(yDot - 2.5).toFixed(2)} width="5" height="5" fill={col} opacity={(0.6 + 0.4 * sat).toFixed(3)} />
            </g>
          );
        })}

        {/* order-parameter instrument */}
        <rect x={MX} y="60" width={MW} height="300" fill="none" stroke="var(--frame)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <text x={MX + 24} y="98" fill="var(--txt-dim)" style={monoS(13, { letterSpacing: '0.14em' })}>ORDER PARAMETER r</text>
        <text x={MX + 24} y="142" fill="var(--txt)" style={monoS(36)}>{r.toFixed(3)}</text>
        <rect x={MX + 24} y="160" width={MW - 48} height="16" fill="none" stroke="var(--frame)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <rect x={MX + 24} y="160" width={((MW - 48) * clamp01(r)).toFixed(1)} height="16" fill="#ff6a2c" opacity="0.9" />
        {[0, 0.5, 1].map((tk) => (
          <line key={tk} x1={(MX + 24 + (MW - 48) * tk).toFixed(1)} y1="176" x2={(MX + 24 + (MW - 48) * tk).toFixed(1)} y2="182" stroke="var(--txt-dim)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        ))}
        <text x={MX + 24} y="226" fill="var(--txt-dim)" style={monoS(15)}>coupling K {K.toFixed(2)} (modelled)</text>
        <text x={MX + 24} y="254" fill="var(--txt-dim)" style={monoS(15)}>locked {lockPct.toFixed(0)} % (cos &gt; .85)</text>
        <text x={MX + 24} y="316" fill={stateCol} style={monoS(15, { letterSpacing: '0.1em' })}>{state}</text>

        <text x={FX0} y="400" fill="var(--txt-dim)" opacity="0.75" style={monoS(12)}>
          Kuramoto-style equilibria per coupling (no time integration); r and locked % are computed from the drawn phases. No measured data.
        </text>
      </svg>
    </div>
  );
}
