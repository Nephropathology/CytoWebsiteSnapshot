import React from 'react';
import { MARK } from '../realdata.js';
import './BooleanMark.scss';

/* LAB CONTRACT (src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1); no clocks, no rAF, no CSS animations.

   BooleanMark - the cyto-mark DERIVED, not drawn: a five-line boolean program
   executed by scrub. Every operand is the exact on-disk geometry (C1 r 478.26
   and C2 r 269.57 about (478.26, 478.26); satellites r 86.96 at their measured
   centers; MARK.halfdisc verbatim from realdata.js):
     OP 00  TRACE  draw C1 and C2                     (draw-on, dashoffset)
     OP 01  DIFF   A = C1 - C2                        (annulus fill, evenodd)
     OP 02  SECT   C = A n { x <= 478.26 }            (half-plane clip slides in;
                    its boundary IS the crescent's flat caps - provably exact)
     OP 03  UNION  M = C u right(C2)                  (the half-disc)
     OP 04  UNION  M = M u 3 dots r 86.96             (satellites slide in)
   Construction lines are purple (night family) and retire once their op is
   done; the RESULT ink is orange (day family). At progress 1 the screen holds
   exactly the mark. Motion is opacity, draw-on, and straight translation only;
   nothing rotates, nothing can flash. */

const CX = 478.26;
const CY = 478.26;
const R1 = 478.26; // outer circle, verbatim in MARK.crescent
const R2 = 269.57; // inner circle, verbatim in MARK.crescent
const SAT_R = 86.96; // cyto-mark.svg
const SATS = [[913.04, 478.26], [747.83, 158.52], [747.83, 798.0]]; // cyto-mark.svg
const CIRC1 = 2 * Math.PI * R1;
const CIRC2 = 2 * Math.PI * R2;
const VH = 956.52;
const SAT_START_X = 1090; // enters through the right edge of the frame

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10); // smootherstep
const ph = (p, a, b) => clamp01((p - a) / (b - a));

// annulus as one evenodd path: full C1 minus full C2
const ANNULUS =
  `M ${CX + R1} ${CY} A ${R1} ${R1} 0 1 0 ${CX - R1} ${CY} A ${R1} ${R1} 0 1 0 ${CX + R1} ${CY} Z ` +
  `M ${CX + R2} ${CY} A ${R2} ${R2} 0 1 0 ${CX - R2} ${CY} A ${R2} ${R2} 0 1 0 ${CX + R2} ${CY} Z`;

const OPS = [
  { id: '00', verb: 'TRACE', expr: 'C1 r 478.26 / C2 r 269.57', a: 0.0, b: 0.22 },
  { id: '01', verb: 'DIFF', expr: 'A = C1 − C2', a: 0.22, b: 0.42 },
  { id: '02', verb: 'SECT', expr: 'C = A ∩ { x ≤ 478.26 }', a: 0.42, b: 0.64 },
  { id: '03', verb: 'UNION', expr: 'M = C ∪ right(C2)', a: 0.64, b: 0.8 },
  { id: '04', verb: 'UNION', expr: 'M = M ∪ 3 × dot r 86.96', a: 0.8, b: 1.0 },
];

export const meta = {
  name: 'BooleanMark',
  referent:
    'The cyto-mark derived rather than drawn: the exact on-disk geometry (C1 r 478.26 and C2 r 269.57 about (478.26, 478.26), satellites r 86.96 at their measured centers, MARK.halfdisc verbatim from realdata.js) constructed live as a five-op boolean program - trace, difference C1 - C2, intersect with the half-plane x <= 478.26 (whose boundary really is the crescent flat caps), then two unions. Purple construction lines retire as each op completes; the orange result at progress 1 is exactly the mark.',
  selfAssessment:
    'The algebra is provably faithful (clipping the annulus at x = 478.26 reproduces MARK.crescent exactly because the caps lie on that line; satellites land on their measured centers) and every stage is opacity, draw-on or straight translation, pure in progress. Doubts, unseen on screen: five ops in one scrub may pace tight, and OP 02 could read as a plain wipe rather than an intersection if the purple half-plane boundary carries too little visual weight.',
};

export default function BooleanMark({ progress = 0 }) {
  const p = clamp01(progress);
  const tTrace = ease(ph(p, OPS[0].a, OPS[0].b));
  const tDiff = ease(ph(p, OPS[1].a, OPS[1].b));
  const tSect = ease(ph(p, OPS[2].a, OPS[2].b));
  const tHalf = ease(ph(p, OPS[3].a, OPS[3].b));

  // OP 02: the half-plane boundary slides in from the right to x = 478.26.
  const xb = 1020 - tSect * (1020 - 478.26);
  const boundA = ease(ph(p, 0.42, 0.46)) * (1 - ease(ph(p, 0.66, 0.8)));
  // construction guides retire near the end (their job is done)
  const guideA = (0.35 + 0.65 * (1 - tDiff * 0.4)) * (1 - ease(ph(p, 0.86, 0.98)));
  const crossA = ease(ph(p, 0.02, 0.1)) * (1 - ease(ph(p, 0.86, 0.98)));

  return (
    <div className="bmk">
      <svg
        className="bmk-svg"
        viewBox={`0 0 1000 ${VH}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="The CytoLED mark constructed step by step from two measured circles by boolean operations: difference, half-plane intersection, and two unions"
      >
        <defs>
          {/* OP 02 half-plane: everything kept is left of xb */}
          <clipPath id="bmk-halfplane">
            <rect x="-20" y="-20" width={(xb + 20).toFixed(2)} height={VH + 40} />
          </clipPath>
        </defs>

        {/* construction: center cross + the two traced circles (purple retires) */}
        <g opacity={crossA.toFixed(3)}>
          <line x1={CX - 26} y1={CY} x2={CX + 26} y2={CY} className="bmk-guide" vectorEffect="non-scaling-stroke" />
          <line x1={CX} y1={CY - 26} x2={CX} y2={CY + 26} className="bmk-guide" vectorEffect="non-scaling-stroke" />
        </g>
        <g opacity={guideA.toFixed(3)}>
          <circle
            cx={CX} cy={CY} r={R1}
            className="bmk-guide"
            vectorEffect="non-scaling-stroke"
            strokeDasharray={`${(CIRC1 * tTrace).toFixed(1)} ${CIRC1.toFixed(1)}`}
          />
          <circle
            cx={CX} cy={CY} r={R2}
            className="bmk-guide"
            vectorEffect="non-scaling-stroke"
            strokeDasharray={`${(CIRC2 * tTrace).toFixed(1)} ${CIRC2.toFixed(1)}`}
          />
        </g>

        {/* OP 01 result (annulus), permanently subject to the OP 02 half-plane.
            The clip rect covers everything until OP 02 begins, so this is the
            full annulus first, then exactly MARK.crescent once xb = 478.26. */}
        <g clipPath="url(#bmk-halfplane)">
          <path d={ANNULUS} fillRule="evenodd" className="bmk-ink" fillOpacity={(0.95 * tDiff).toFixed(3)} />
        </g>

        {/* OP 02 boundary: the half-plane edge, x <= 478.26 */}
        <line
          x1={xb.toFixed(2)} y1="-20" x2={xb.toFixed(2)} y2={VH + 20}
          className="bmk-bound"
          vectorEffect="non-scaling-stroke"
          opacity={boundA.toFixed(3)}
        />

        {/* OP 03: the half-disc, verbatim on-disk path */}
        <path d={MARK.halfdisc} className="bmk-ink" fillOpacity={(0.95 * tHalf).toFixed(3)} />

        {/* OP 04: satellites translate straight in from the right edge */}
        {SATS.map(([sx, sy], i) => {
          const t = ease(ph(p, 0.8 + i * 0.045, 0.91 + i * 0.045));
          const x = SAT_START_X + (sx - SAT_START_X) * t;
          return (
            <circle
              key={`${sx}-${sy}`}
              cx={x.toFixed(2)}
              cy={sy}
              r={SAT_R}
              className="bmk-ink"
              fillOpacity={(0.95 * t).toFixed(3)}
            />
          );
        })}
      </svg>

      <div className="bmk-panel">
        <p className="bmk-h">Boolean program - cyto-mark</p>
        <ol className="bmk-log">
          {OPS.map((op) => {
            const t = ph(p, op.a, op.b);
            const cls = t >= 1 ? ' is-done' : t > 0 ? ' is-active' : '';
            return (
              <li key={op.id} className={`bmk-op${cls}`}>
                <span className="bmk-op-id">{op.id}</span>
                <span className="bmk-op-verb">{op.verb}</span>
                <span className="bmk-op-expr">{op.expr}</span>
                <span className="bmk-op-st tnum">
                  {t <= 0 ? '[ ]' : t >= 1 ? '[X]' : `${String(Math.round(t * 100)).padStart(2, '0')}%`}
                </span>
              </li>
            );
          })}
        </ol>
        <p className="bmk-note">
          Purple = construction, retired when its op completes. Orange = result
          ink. The half-plane boundary x = 478.26 is exactly the line the
          crescent&rsquo;s flat caps lie on, so OP 02 is an identity, not an
          approximation.
        </p>
        <p className="bmk-src">geometry verbatim from cyto-mark.svg (MARK, realdata.js)</p>
      </div>
    </div>
  );
}
