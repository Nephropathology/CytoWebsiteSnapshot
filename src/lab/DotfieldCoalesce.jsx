import React from 'react';
import './DotfieldCoalesce.scss';

/* DotfieldCoalesce - a field of 120 scattered dots that converge onto the real
   cyto-mark geometry as progress runs 0 to 1. Every coordinate below is read
   from the on-disk logo (cyto-mark.svg, viewBox 0 0 1000 956.52), not invented:
   the 3 satellite dot centers, the outer left arc (r 478.26 about 478.26,478.26)
   and the inner circle (r 269.57) sampled as points. Motion is pure translate
   interpolation per dot (position lerp, staggered by index) plus an opacity
   lift as each dot settles; at progress 1 every dot sits exactly on the mark.
   Pure function of progress: no clocks, no rAF, no CSS animation, and any
   progress value renders a coherent still frame. */

// --- real mark geometry (measured numbers from cyto-mark.svg) ---
const CX = 478.26;
const CY = 478.26;
const R_OUTER = 478.26; // outer left arc radius
const R_INNER = 269.57; // inner circle radius
const SATELLITES = [
  { x: 913.04, y: 478.26 },
  { x: 747.83, y: 158.52 },
  { x: 747.83, y: 798.0 },
]; // each drawn r 86.96 in the real mark

/* --- 120 target points ---
   3 satellites x 7 dots (center + 6-dot ring, evoking the solid r 86.96 discs)
   + 46 dots on the outer left arc (bottom, through left, to top)
   + 53 dots on the full inner circle
   = 120. Arc spacing works out to roughly 33 viewBox units on both arcs, so
   dot density is uniform along the drawn geometry. */
const ROSETTE_RING = 6;
const ROSETTE_R = 50;
const N_OUTER = 46;
const N_INNER = 53;

const targets = [];
// Satellites first: under the index stagger the three nodes lock in first,
// then the outer arc sweeps bottom-to-top, then the inner circle closes.
for (const s of SATELLITES) {
  targets.push({ x: s.x, y: s.y });
  for (let k = 0; k < ROSETTE_RING; k += 1) {
    const a = (2 * Math.PI * k) / ROSETTE_RING - Math.PI / 2;
    targets.push({ x: s.x + ROSETTE_R * Math.cos(a), y: s.y + ROSETTE_R * Math.sin(a) });
  }
}
// Outer left arc: (478.26, 956.52) through (0, 478.26) to (478.26, 0).
for (let k = 0; k < N_OUTER; k += 1) {
  const a = Math.PI / 2 + (Math.PI * k) / (N_OUTER - 1);
  targets.push({ x: CX + R_OUTER * Math.cos(a), y: CY + R_OUTER * Math.sin(a) });
}
// Inner circle, full turn, starting at its real top node (478.26, 208.69).
for (let k = 0; k < N_INNER; k += 1) {
  const a = -Math.PI / 2 + (2 * Math.PI * k) / N_INNER;
  targets.push({ x: CX + R_INNER * Math.cos(a), y: CY + R_INNER * Math.sin(a) });
}

const N = targets.length; // 120
const STAGGER = 0.55; // index i starts at (i/(N-1))*STAGGER, all settle at 1

// Deterministic scatter (seeded hash): the same field every render, so the
// component stays a pure function of progress alone.
function hash01(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

const dots = targets.map((t, i) => ({
  tx: t.x,
  ty: t.y,
  sx: -40 + hash01(i * 2 + 1) * 1080, // scatter x in [-40, 1040]
  sy: -40 + hash01(i * 2 + 2) * 1026, // scatter y in [-40, 986]
  delay: (i / (N - 1)) * STAGGER,
}));

// Quintic smootherstep: zero velocity and zero acceleration at both ends
// (biological settle, no snaps).
function ease(t) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export const meta = {
  name: 'DotfieldCoalesce',
  referent:
    'The real cyto-mark (cyto-mark.svg on disk): its 3 satellite dots and its two arcs, sampled as 120 points. The motion is diffuse points annealing into one coherent geometry - scattered light resolving into the instrument, the site\'s coalescence story in its purest form.',
  selfAssessment:
    'Math is verified (settles exactly on the sampled mark at progress 1, pure in progress, translate plus opacity only) but I have not seen it render. Doubts: the 7-dot rosettes are visually smaller than the real r 86.96 satellite discs so the three nodes may read light, and mid-scrub the staggered field may look like noise until about progress 0.5.',
};

export default function DotfieldCoalesce({ progress = 0 }) {
  const p = Math.min(1, Math.max(0, progress));
  return (
    <div className="dotfield-coalesce">
      <svg
        className="dotfield-coalesce-svg"
        viewBox="-70 -70 1140 1096.52"
        role="img"
        aria-label="120 scattered dots converging onto the CytoLED mark"
      >
        {dots.map((d, i) => {
          const local = Math.min(1, Math.max(0, (p - d.delay) / (1 - STAGGER)));
          const e = ease(local);
          const x = d.sx + (d.tx - d.sx) * e;
          const y = d.sy + (d.ty - d.sy) * e;
          return (
            <circle
              key={i}
              className="dotfield-coalesce-dot"
              cx={x.toFixed(2)}
              cy={y.toFixed(2)}
              r="10"
              opacity={(0.4 + 0.6 * e).toFixed(3)}
            />
          );
        })}
      </svg>
    </div>
  );
}
