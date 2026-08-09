import React from 'react';
import './CoherenceMoireLock.scss';

/* LAB CONTRACT (src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1); no internal clocks, no rAF, no CSS animation.

   CoherenceMoireLock: two overlaid 1px emitter gratings beat as moire
   fringes; progress anneals them into registration and the field resolves
   to ONE coherent grating (the beat period runs to infinity). Both gratings
   share a phase origin at the centre line, so registration grows outward
   from the middle as the detune closes: consonance arriving as geometry.

   Deliberate deviation from the source demo (scroll-anim-gallery-2026-07-08/
   coherence-moire-lock.html): the demo misregistered the gratings by ANGLE
   and rotated one into lock; the lab motion law forbids rotation sweeps, so
   the misregistration here is PITCH DETUNE (grating B starts 12% coarser and
   scales into match). Same 1D beat physics, beat period S_A*S_B/|S_B-S_A|,
   moving by scale/translate only. The demo's per-pixel canvas envelope and
   0.1 Hz breath are dropped; the beat pattern emerges from the real drawn
   lines, and computed beat-maxima ticks mark where the fringes sit.

   Every number shown (detune %, beat period, beats in frame) is the true
   geometry of the lines drawn in this SVG; nothing claims to be a
   measurement, and the render says so. */

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => t * t * (3 - 2 * t);

const W = 1000;
const H = 420;
const CXm = 500;
const Y0 = 70;
const Y1 = 330;
const HALF = 492; // grating half-width from the centre line
const SA = 12; // reference grating pitch, viewBox units
const DETUNE0 = 0.12; // grating B starts 12% coarser

/* reference grating A is static: one path, 1px, built once */
const N_A = Math.floor(HALF / SA);
let dA = '';
for (let k = -N_A; k <= N_A; k += 1) {
  dA += `M${CXm + k * SA} ${Y0}V${Y1}`;
}

const monoS = (size, extra) => ({ fontFamily: 'var(--mono)', fontSize: size, ...extra });

export const meta = {
  name: 'CoherenceMoireLock',
  referent:
    'Two overlaid 1px emitter gratings at mismatched spatial frequency beating as moire fringes; progress closes the detune and the beat period S_A*S_B/|S_B-S_A| runs to infinity, the field resolving into one coherent grating. Dissonance-to-consonance (the QRI one-master-rhythm law) as literal interference geometry. Illustrative geometry, not a measurement, and labeled so in-render; the readout numbers are the true math of the drawn lines.',
  selfAssessment:
    'Faithful to the demo idea but deliberately converted from angular to pitch misregistration to obey the no-rotation motion law (same beat physics, scale/translate only), pure in progress, and honest that no data is claimed. Unrendered doubts: the visible fringe quality depends on browser line antialiasing at the stage scale (the demo carried a computed envelope layer I dropped), so on some displays the beats may read subtler than intended, and 170-odd 1px lines may shimmer slightly while scrubbing even though no frame flashes.',
};

export default function CoherenceMoireLock({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const coh = ease(p);
  const delta = DETUNE0 * (1 - coh); // remaining fractional detune
  const SB = SA * (1 + delta);

  /* grating B: rebuilt each render from the current pitch (scale-only motion) */
  const nB = Math.floor(HALF / SB);
  let dB = '';
  for (let k = -nB; k <= nB; k += 1) {
    dB += `M${(CXm + k * SB).toFixed(2)} ${Y0}V${Y1}`;
  }

  /* true beat geometry of the drawn pair */
  const beat = delta > 1e-6 ? (SA * SB) / (SB - SA) : Infinity;
  const beatsInFrame = Number.isFinite(beat) ? (2 * HALF) / beat : 0;
  const nTicks = Number.isFinite(beat) ? Math.floor(HALF / beat) : 0;
  const ticks = [0];
  for (let m = 1; m <= nTicks; m += 1) {
    ticks.push(m * beat, -m * beat);
  }

  const state = coh > 0.92 ? 'REGISTERED · COHERENT' : coh > 0.45 ? 'ANNEALING' : 'DISSONANT';
  const stateCol = coh > 0.92 ? '#ff6a2c' : coh > 0.45 ? '#ff8a3c' : 'var(--txt-dim)';

  return (
    <div className="cmlock">
      <svg
        className="cmlock-svg"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`Two line gratings at ${(delta * 100).toFixed(1)} percent pitch detune: ${Number.isFinite(beat) ? `beat fringes every ${beat.toFixed(0)} units` : 'fully registered into one grating'}.`}
      >
        {/* reference grating A (fades slightly as B registers onto it) */}
        <path d={dA} className="cmlock-a" opacity={(0.55 * (1 - 0.5 * coh)).toFixed(3)} vectorEffect="non-scaling-stroke" />
        {/* detuned grating B, annealing into registration */}
        <path d={dB} className="cmlock-b" opacity="0.8" vectorEffect="non-scaling-stroke" />

        {/* centre reticle: the registration anchor, confirmed by opacity only */}
        <rect x={CXm - 60} y="140" width="120" height="120" fill="none" stroke="#ff6a2c" strokeWidth="1" opacity={(0.15 + 0.6 * coh).toFixed(3)} vectorEffect="non-scaling-stroke" />

        {/* computed beat-maxima rail */}
        <line x1={CXm - HALF} y1="341" x2={CXm + HALF} y2="341" stroke="var(--frame)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        {ticks.map((tx) => (
          <line
            key={tx.toFixed(2)}
            x1={(CXm + tx).toFixed(2)}
            y1="336"
            x2={(CXm + tx).toFixed(2)}
            y2="346"
            stroke="#7a52ff"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <text x={CXm - HALF} y="368" fill="var(--txt-dim)" style={monoS(13)}>
          beat maxima (computed): every {Number.isFinite(beat) ? `${beat.toFixed(0)} u` : '∞ (one grating)'}
        </text>

        {/* readouts: the true geometry of the drawn lines */}
        <text x="960" y="44" textAnchor="end" fill="var(--txt-dim)" style={monoS(15)}>pitch detune {(delta * 100).toFixed(2)} %</text>
        <text x="960" y="368" textAnchor="end" fill="var(--txt-dim)" style={monoS(15)}>beats in frame {beatsInFrame.toFixed(2)}</text>
        <text x={CXm - HALF} y="44" fill={stateCol} style={monoS(15, { letterSpacing: '0.14em' })}>{state}</text>

        <text x={CXm - HALF} y="400" fill="var(--txt-dim)" opacity="0.75" style={monoS(12)}>
          Geometric demonstration, no measured data. Demo&apos;s angular misregistration converted to pitch detune (no-rotation law).
        </text>
      </svg>
    </div>
  );
}
