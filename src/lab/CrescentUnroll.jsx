import React from 'react';
import { MARK } from '../realdata.js';
import './CrescentUnroll.scss';

/* LAB CONTRACT (src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1); no clocks, no rAF, no CSS animations.

   CrescentUnroll - ONE geometry op on the real mark: rectification at
   conserved arc length. The C of cyto-mark.svg is the left half of an annulus
   between r 478.26 and r 269.57 (both radii appear verbatim in the MARK paths
   in realdata.js); its centerline is a half-circle of mean radius 373.915 u,
   arc length pi * 373.915 = 1174.69 u. Progress lowers the centerline
   curvature linearly from 1/373.915 to 0 while arc length and band width
   (208.69 u) stay EXACTLY fixed, so the brand C unbends into a straight
   measured baseline. The unroll is anchored at the C's top tip, where the
   tangent is already horizontal, so nothing performs a rigid rotation sweep -
   the band only unbends (per-vertex translation along smooth paths). Ticks
   are placed every 100 u OF ARC LENGTH at every frame; their spacing along
   the band never changes, which is the visible proof of conservation. The
   frame recentring is a pure translate of the whole group (no scale, so tick
   pitch on screen is constant too). */

const R_OUT = 478.26; // outer radius, verbatim in MARK.crescent
const R_IN = 269.57; // inner radius, verbatim in MARK.crescent
const R_MID = (R_OUT + R_IN) / 2; // 373.915 centerline radius
const HALF_W = (R_OUT - R_IN) / 2; // 104.345 band half-width
const LEN = Math.PI * R_MID; // 1174.69 u - conserved
const K0 = 1 / R_MID; // starting curvature
const AX = 478.26; // anchor: the C's top tip (centerline)
const AY = 478.26 - R_MID; // 104.345; tangent is horizontal here
const SATS = [[913.04, 478.26], [747.83, 158.52], [747.83, 798.0]]; // cyto-mark.svg
const SAT_R = 86.96; // cyto-mark.svg satellite radius
const MARK_BOX = { x0: 0, y0: 0, x1: 1000, y1: 956.52 }; // cyto-mark.svg viewBox
const VW = 1200;
const VH = 1080;
const N = 72; // band samples
const TICK = 100; // u of arc length between ticks

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10); // smootherstep

/* Centerline point + unit normal (pointing away from the osculating center)
   at arc length s under curvature k; exact straight-line branch at k ~ 0.
   At k = K0 this reproduces the real crescent centerline: s=0 is the top tip
   (478.26, 104.345), s=LEN/2 the left extreme (104.345, 478.26), s=LEN the
   bottom tip (478.26, 852.175). */
function sampleAt(s, k) {
  if (k < 1e-7) return { x: AX - s, y: AY, nx: 0, ny: -1 };
  const R = 1 / k;
  const phi = s * k;
  return {
    x: AX - R * Math.sin(phi),
    y: AY + R * (1 - Math.cos(phi)),
    nx: -Math.sin(phi),
    ny: -Math.cos(phi),
  };
}

const TICK_S = (() => {
  const arr = [];
  for (let s = 0; s <= LEN - 1; s += TICK) arr.push(s);
  arr.push(LEN); // the far cap: 1174.7 u
  return arr;
})();

export const meta = {
  name: 'CrescentUnroll',
  referent:
    'The C of the real cyto-mark (radii 478.26 / 269.57, verbatim in the MARK paths of realdata.js; satellites and half-disc from cyto-mark.svg): its centerline is a half-circle of mean radius 373.92 u, arc length pi x 373.92 = 1174.69 u. Progress performs one geometry op - curvature 1/373.92 falls to 0 at exactly conserved arc length - so the brand C unrolls into a straight measured baseline, and the 100 u ticks stay equally spaced along the band the whole way as the visible proof of conservation.',
  selfAssessment:
    'Exact by construction (the parametric band at full curvature coincides with MARK.crescent, which is drawn underneath at low progress as the check; length and tick spacing are computed each frame, never tweened) and pure in progress, with translate-only reframing and no rigid rotation. Unrendered doubts: the bbox-recentring drift may read as unmotivated camera motion mid-scrub, and at stage scale the ticks carry no numerals - all numbers live in the side panel, so the ruler itself reads unlabelled.',
};

export default function CrescentUnroll({ progress = 0 }) {
  const p = clamp01(progress);
  const u = ease(clamp01((p - 0.15) / 0.75)); // unroll phase: done by p = 0.9
  const extras = 1 - ease(clamp01((p - 0.1) / 0.3)); // half-disc + satellites retire
  const k = K0 * (1 - u);

  // Sample the band (outer edge, centerline, inner edge) + track its bbox.
  const outerPts = [];
  const innerPts = [];
  const centerPts = [];
  let bx0 = Infinity; let by0 = Infinity; let bx1 = -Infinity; let by1 = -Infinity;
  for (let i = 0; i <= N; i += 1) {
    const q = sampleAt((LEN * i) / N, k);
    const ox = q.x + HALF_W * q.nx; const oy = q.y + HALF_W * q.ny;
    const ix = q.x - HALF_W * q.nx; const iy = q.y - HALF_W * q.ny;
    outerPts.push(`${ox.toFixed(2)},${oy.toFixed(2)}`);
    innerPts.push(`${ix.toFixed(2)},${iy.toFixed(2)}`);
    centerPts.push(`${q.x.toFixed(2)},${q.y.toFixed(2)}`);
    bx0 = Math.min(bx0, ox, ix); bx1 = Math.max(bx1, ox, ix);
    by0 = Math.min(by0, oy, iy); by1 = Math.max(by1, oy, iy);
  }
  const bandPath = `M${outerPts.join('L')}L${innerPts.slice().reverse().join('L')}Z`;

  // Ticks: equal ARC-LENGTH pitch at every frame (the conservation proof).
  const ticks = TICK_S.map((s) => {
    const q = sampleAt(s, k);
    return {
      s,
      x1: q.x - HALF_W * q.nx, y1: q.y - HALF_W * q.ny,
      x2: q.x + HALF_W * q.nx, y2: q.y + HALF_W * q.ny,
    };
  });

  // Recentre: blend the band bbox toward its union with the full-mark box
  // while the half-disc/satellites are still visible, then translate only.
  const ex0 = bx0 + (Math.min(bx0, MARK_BOX.x0) - bx0) * extras;
  const ey0 = by0 + (Math.min(by0, MARK_BOX.y0) - by0) * extras;
  const ex1 = bx1 + (Math.max(bx1, MARK_BOX.x1) - bx1) * extras;
  const ey1 = by1 + (Math.max(by1, MARK_BOX.y1) - by1) * extras;
  const tx = VW / 2 - (ex0 + ex1) / 2;
  const ty = VH / 2 - (ey0 + ey1) / 2;

  const radiusTxt = k < 1e-7 ? 'INF' : `${(1 / k).toFixed(1)} u`;
  const thetaTxt = `${((LEN * k * 180) / Math.PI).toFixed(1)} deg`;
  const state = u <= 0 ? 'MARK' : u >= 0.999 ? 'BASELINE' : `UNROLLING ${Math.round(u * 100)} %`;

  return (
    <div className="cru">
      <svg
        className="cru-svg"
        viewBox={`0 0 ${VW} ${VH}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="The C of the CytoLED mark unbending into a straight measured baseline at conserved arc length, with ticks every 100 units of arc length"
      >
        <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)})`}>
          {extras > 0.001 && (
            <g opacity={extras.toFixed(3)}>
              {/* the REAL on-disk paths, drawn under the parametric band as a
                  fidelity check at low progress (they must coincide) */}
              <path d={MARK.crescent} className="cru-real" />
              <path d={MARK.halfdisc} className="cru-real" />
              {SATS.map(([sx, sy]) => (
                <circle key={`${sx}-${sy}`} cx={sx} cy={sy} r={SAT_R} className="cru-real" />
              ))}
            </g>
          )}

          <path d={bandPath} className="cru-band" />
          <polyline points={outerPts.join(' ')} className="cru-edge" vectorEffect="non-scaling-stroke" />
          <polyline points={innerPts.join(' ')} className="cru-edge" vectorEffect="non-scaling-stroke" />
          <polyline points={centerPts.join(' ')} className="cru-center" vectorEffect="non-scaling-stroke" />
          {ticks.map((t) => (
            <line
              key={t.s}
              x1={t.x1.toFixed(2)}
              y1={t.y1.toFixed(2)}
              x2={t.x2.toFixed(2)}
              y2={t.y2.toFixed(2)}
              className="cru-tick"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {/* the fixed end of the op: the C's top tip, tangent horizontal */}
          <rect x={AX - 7} y={AY - 7} width="14" height="14" className="cru-anchor" />
        </g>
      </svg>

      <div className="cru-panel">
        <p className="cru-h">Rectify C - arc length conserved</p>
        <div className="cru-rows">
          <p className="cru-row"><span>STATE</span><span className="tnum">{state}</span></p>
          <p className="cru-row"><span>RADIUS R</span><span className="tnum">{radiusTxt}</span></p>
          <p className="cru-row"><span>ARC SUBTENDED</span><span className="tnum">{thetaTxt}</span></p>
          <p className="cru-row"><span>LENGTH L</span><span className="tnum">{LEN.toFixed(1)} u = CONST</span></p>
          <p className="cru-row"><span>TICK PITCH</span><span className="tnum">{TICK} u</span></p>
          <p className="cru-row"><span>LAST GAP</span><span className="tnum">{(LEN - 1100).toFixed(1)} u</span></p>
        </div>
        <p className="cru-note">
          L = pi x 373.9 u at every frame; ticks are placed by arc length,
          never by screen distance, so their spacing along the band is the
          proof nothing stretched.
        </p>
        <p className="cru-src">radii 478.26 / 269.57 - cyto-mark.svg (MARK, realdata.js)</p>
      </div>
    </div>
  );
}
