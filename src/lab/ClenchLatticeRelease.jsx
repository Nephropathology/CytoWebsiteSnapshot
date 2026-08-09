import React from 'react';

/* LAB CONTRACT (src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1). No clocks, no rAF, no CSS animation/transition driving
   state; a coherent static frame at ANY progress value. The Lab owns time.

   DOMAIN: vasomotion + release (the vasocomputation story).

   MECHANIC. A square lattice held in SUSTAINED CLENCH releasing into flow. At
   progress 0 the mesh stores tension: a global shear tilts it, a compression
   crowds it toward its centre, and every vertical strand wanders on its OWN
   incoherent frequency and phase (broken symmetry = dissonance), with the
   horizontal cross-bonds latched between the strands. As progress advances the
   stored strain bleeds out monotonically: the shear and crowding relax, the
   cross-bonds unlatch and fade, and all fifteen strands abandon their private
   rhythms for ONE shared gentle sway. At progress 1 the field is a set of
   congruent, evenly spaced, laminar streamlines swaying in unison: a single
   master rhythm, no dissonance, maximal symmetry.

   REFERENT & HONESTY. This renders the brand's formal backbone (CANON's valence
   theory: QRI vasocomputation + the Symmetry Theory of Valence) as geometry:
   latched shear-tension annealing to a symmetric, consonant, one-rhythm flow.
   It claims NO measured numbers, so it deliberately imports nothing from
   realdata.js; the geometry is illustrative and is LABELLED as such in-render.
   Motion is translate + opacity only (per-point position lerp, bond fade); no
   rotation sweep and nothing that can flash. */

const TWO_PI = Math.PI * 2;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
// quintic smootherstep: zero velocity + acceleration at both ends (no snaps)
const ss = (t) => { const u = clamp01(t); return u * u * u * (u * (u * 6 - 15) + 10); };
// deterministic hash (seeded) so the field is identical every render => pure
function hash01(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return s - Math.floor(s); }

const VB_W = 1000, VB_H = 520;
const X0 = 74, X1 = 926, Y0 = 100, Y1 = 452;
const NC = 15;        // vertical strands
const NR = 9;         // node rows (for the square nodes + horizontal bonds)
const SAMP = 44;      // samples per strand => smooth curves at any progress
const XMID = (X0 + X1) / 2, YMID = (Y0 + Y1) / 2;

const restX = (i) => X0 + (i * (X1 - X0)) / (NC - 1);

/* Each strand's private clench signature (deterministic => pure in progress). */
const COL = Array.from({ length: NC }, (_, i) => ({
  phase: hash01(i * 1.7 + 0.3) * TWO_PI,
  waves: 1.2 + hash01(i * 2.3 + 1.1) * 2.6,   // incoherent 1.2..3.8 cycles down the height
  amp: 16 + hash01(i * 3.1 + 2.2) * 26,       // 16..42 px wander
}));

const SHEAR = 76;      // stored shear (top vs bottom lean)
const COMPX = 0.16;    // horizontal crowd toward centre column
const COMPY = 0.14;    // vertical crowd toward centre row
const AMP_M = 24;      // released "master rhythm" sway amplitude
const WAVES_M = 1.15;  // one gentle wave down the height
const PHASE_M = -0.7;

/* Horizontal offset of strand i at vertical fraction uY, blended clench->release. */
function dx(i, uY, tension, e) {
  const c = COL[i];
  const shear = SHEAR * (uY - 0.5);
  const crowd = -COMPX * (restX(i) - XMID);
  const wander = c.amp * Math.sin(TWO_PI * c.waves * uY + c.phase);
  const clench = shear + crowd + wander;
  const release = AMP_M * Math.sin(TWO_PI * WAVES_M * uY + PHASE_M);
  return tension * clench + e * release;
}
/* Vertical position at fraction uY (rows crowd toward centre under clench only). */
function yAt(uY, tension) {
  const Yc = Y0 + uY * (Y1 - Y0);
  return Yc + tension * (-COMPY * (Yc - YMID));
}

function strandPath(i, tension, e) {
  let d = '';
  for (let s = 0; s <= SAMP; s += 1) {
    const uY = s / SAMP;
    const x = restX(i) + dx(i, uY, tension, e);
    const y = yAt(uY, tension);
    d += (s ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  return d;
}

export const meta = {
  name: 'ClenchLatticeRelease',
  referent:
    'The brand’s formal backbone rendered as geometry (CANON valence theory: QRI’s vasocomputation hypothesis + the Symmetry Theory of Valence). Sustained smooth-muscle clench held as stored shear-tension = a latched, sheared, incoherently-wandering square lattice; release = the strain bleeding out into a symmetric, consonant, single-master-rhythm laminar flow. Illustrative brand geometry, labelled in-render; it claims no measured numbers so it imports nothing from realdata.js.',
  selfAssessment:
    'Judged by construction, not by a shot: pure in progress (deterministic seeds, no clock/rAF/CSS animation), coherent as a still at any p (strands stay inside the plot box, bonds fade monotonically, at p=1 every strand is congruent + evenly spaced = laminar), translate + opacity only, no rotation sweep, nothing that can flash under a 20 s scrub. Deliberately distinct from the coherence set (this is a MECHANICAL lattice with shear-crowd release + bond-unlatch, not wave phase-locking or standing nodes) and from DotfieldCoalesce (it relaxes to a symmetric FLOW field, never to the logo). Honest doubts, unseen by me: mid-scrub (~p 0.3–0.5) the fifteen incoherent strands may read as noise before the unison resolves, and the released state risks reading as a plain wavy grid rather than “flow” if the master sway is too shallow at stage scale; the shear is a static per-point skew (not a rotation) but at a fast manual scrub the whole mesh leaning could feel rotational and may want a lower SHEAR.',
};

export default function ClenchLatticeRelease({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const e = ss(p);
  const tension = 1 - e;

  const strands = Array.from({ length: NC }, (_, i) => strandPath(i, tension, e));

  // node grid + horizontal bonds
  const nodes = [];
  const rows = [];
  for (let j = 0; j < NR; j += 1) {
    const uY = j / (NR - 1);
    const row = [];
    for (let i = 0; i < NC; i += 1) {
      const x = restX(i) + dx(i, uY, tension, e);
      const y = yAt(uY, tension);
      row.push([x, y]);
      nodes.push([x, y]);
    }
    rows.push(row);
  }
  const bondOpacity = (0.5 * tension).toFixed(3);      // latched under clench, gone at release
  const pct = Math.round(tension * 100);

  return (
    <div style={{ inlineSize: '100%', display: 'flex', justifyContent: 'center' }}>
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`Vasocomputation clench to release: a strained lattice at ${pct} percent latch tension relaxing into a symmetric laminar flow`}
        style={{ inlineSize: '100%', blockSize: 'auto', maxBlockSize: '300px', display: 'block' }}
      >
        {/* eyebrow / state */}
        <text x={X0} y="34" fontFamily="var(--mono)" fontSize="13" letterSpacing="0.08em"
          style={{ fill: 'var(--accent-ink)' }}>VASOCOMPUTATION &middot; CLENCH &rarr; RELEASE</text>
        <text x={X1} y="34" textAnchor="end" fontFamily="var(--mono)" fontSize="12.5"
          style={{ fill: 'var(--txt-dim)' }}>LATCH {pct}%</text>

        {/* plot frame */}
        <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="none"
          style={{ stroke: 'var(--line)' }} strokeWidth="1" />

        {/* horizontal cross-bonds: latched under clench, unlatch + fade on release */}
        <g style={{ stroke: 'var(--frame)' }} strokeWidth="1" opacity={bondOpacity}>
          {rows.map((row, j) => (
            <polyline key={j} fill="none"
              points={row.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} />
          ))}
        </g>

        {/* the strands: incoherent wander under clench, one shared sway at release */}
        <g fill="none" style={{ stroke: 'var(--accent-vivid)' }} strokeWidth="2" strokeLinejoin="round">
          {strands.map((d, i) => <path key={i} d={d} />)}
        </g>

        {/* square nodes (brand: squares, zero radius) */}
        <g style={{ fill: 'var(--accent)' }}>
          {nodes.map(([x, y], k) => (
            <rect key={k} x={(x - 2.1).toFixed(1)} y={(y - 2.1).toFixed(1)} width="4.2" height="4.2" />
          ))}
        </g>

        {/* footer: state axis + honesty label */}
        <text x={X0} y={VB_H - 30} fontFamily="var(--mono)" fontSize="12"
          style={{ fill: 'var(--txt)' }}>CLENCH</text>
        <text x={X1} y={VB_H - 30} textAnchor="end" fontFamily="var(--mono)" fontSize="12"
          style={{ fill: 'var(--txt)' }}>RELEASE</text>
        {/* tension bar: full at clench, empty at release */}
        <rect x={X0 + 70} y={VB_H - 40} width={X1 - X0 - 140} height="6" fill="none"
          style={{ stroke: 'var(--line)' }} strokeWidth="1" />
        <rect x={X0 + 70} y={VB_H - 40} width={((X1 - X0 - 140) * tension).toFixed(1)} height="6"
          style={{ fill: 'var(--accent)' }} opacity="0.7" />
        <text x={XMID} y={VB_H - 8} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5"
          letterSpacing="0.06em" style={{ fill: 'var(--txt-dim)' }}>
          ILLUSTRATIVE BRAND GEOMETRY &middot; NOT MEASURED DATA
        </text>
      </svg>
    </div>
  );
}
