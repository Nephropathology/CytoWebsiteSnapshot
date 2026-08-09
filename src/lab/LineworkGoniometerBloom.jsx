import React from 'react';
import './LineworkGoniometerBloom.scss';
import { PANELS } from '../realdata.js';

/* LAB CONTRACT (src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1); no internal clocks, no rAF, no CSS animation.

   MECHANIC (rebuilt from scroll-anim-gallery linework-goniometer-bloom.html):
   a goniophotometer polar plot. Phase A (p 0..0.42) draws the instrument, the
   intensity contour arcs and degree spokes, on via dash offsets. Phase B
   (p 0.30..1) blooms the beam lobe outward while it narrows from the REAL
   Zero 60 degree flood to the REAL One 30 degree spot (beam_deg in PANELS,
   realdata.js). The lobe SHAPE is a cos^n axial model (n set so the half-power
   full angle equals the spec), labeled illustrative in-render: we hold no
   measured angular-distribution data. The demo's glow breath (its only clock)
   is removed. No rotation anywhere: the lobe morphs, nothing sweeps. */

const W = 1000;
const H = 560;
const CX = 500;
const CY = 520;
const R = 430;
const RINGS = [1, 0.75, 0.5, 0.25]; // intensity contours; 1 = the rim
const SPOKE_IN = 0.14; // spokes start off-center, instrument style
const SPOKE_LEN = R * (1 - SPOKE_IN);
const FLOOD = PANELS.find((m) => m.id === 'zero').beam_deg; // 60, real spec
const SPOT = PANELS.find((m) => m.id === 'one').beam_deg; // 30, real spec

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const s3 = (t) => t * t * (3 - 2 * t);

/* polar: a = degrees off the beam axis (0 = straight up), f = radius fraction */
const px = (a, f) => CX + Math.cos(((a - 90) * Math.PI) / 180) * R * f;
const py = (a, f) => CY + Math.sin(((a - 90) * Math.PI) / 180) * R * f;

/* static instrument geometry, built once at module scope */
const RING_DS = RINGS.map((f) => {
  let d = '';
  for (let a = -90; a <= 90; a += 3) {
    d += `${a === -90 ? 'M' : 'L'}${px(a, f).toFixed(1)} ${py(a, f).toFixed(1)} `;
  }
  return d.trim();
});
const SPOKES = [];
for (let a = -90; a <= 90; a += 15) {
  SPOKES.push({
    a,
    x1: px(a, SPOKE_IN),
    y1: py(a, SPOKE_IN),
    x2: px(a, 1),
    y2: py(a, 1),
    lx: px(a, 1.05),
    ly: py(a, 1.05) + 6,
  });
}

/* beam profile r(theta) = cos(theta)^n; n from the half-power full angle */
const nFor = (deg) => Math.log(0.5) / Math.log(Math.cos(((deg / 2) * Math.PI) / 180));
function lobePath(fov, amp) {
  const n = nFor(fov);
  let d = '';
  for (let a = -90; a <= 90; a += 1.5) {
    const I = Math.max(0, Math.cos((a * Math.PI) / 180)) ** n; // 0..1
    const f = I * amp;
    d += `${a === -90 ? 'M' : 'L'}${px(a, f).toFixed(1)} ${py(a, f).toFixed(1)} `;
  }
  return `${d.trim()} Z`;
}

export const meta = {
  name: 'LineworkGoniometerBloom',
  referent:
    'Panel beam width on a goniophotometer polar plot: the two REAL beam specs from PANELS in realdata.js, the Zero 60 degree flood narrowing to the One 30 degree spot, played as one lobe that blooms outward while it tightens. The lobe SHAPE is a cos^n axial model (labeled illustrative in-render) because no measured angular-distribution data exists on disk; only the 60 and 30 degree half-power angles are product truth.',
  selfAssessment:
    'Pure in progress (grid draw-on via pathLength-normalized dash offsets, lobe closed-form in p, no rotation, nothing flashes; the demo glow breath was its only clock and is removed) and both endpoint angles are wired from realdata. Doubts, judged without a screenshot: pathLength dash draw-on on the sampled arcs is reasoned rather than seen, and mid-scrub the lobe passes through beam angles no product has; the readout says transition, but a fast reader could take a mid-frame for a product state.',
};

export default function LineworkGoniometerBloom({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const gA = s3(clamp01(p / 0.42)); // phase A: draw the instrument
  const gB = s3(clamp01((p - 0.3) / 0.7)); // phase B: bloom + narrow
  const amp = 0.18 + 0.82 * gB;
  const fov = FLOOD - (FLOOD - SPOT) * gB;
  const half = fov / 2;
  const lobeD = lobePath(fov, amp);
  const model =
    fov > FLOOD - 8 ? `Zero · ${FLOOD}° flood`
    : fov > FLOOD - 20 ? 'transition'
    : `One · ${SPOT}° spot`;

  return (
    <div
      className="lgb"
      role="img"
      aria-label={`Goniometer polar plot: beam full angle ${fov.toFixed(1)} degrees (${model.replace(' · ', ', ')})`}
    >
      <header className="lgb-cap" aria-hidden="true">
        <span className="lgb-cap-name">Goniometer bloom &middot; beam angle</span>
        <span>60&deg; / 30&deg; = real spec &middot; lobe shape cos&#8319; &middot; illustrative</span>
      </header>

      <div className="lgb-plot" aria-hidden="true">
        <svg
          className="lgb-svg"
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMid meet"
          focusable="false"
        >
          {/* intensity contour arcs, staggered draw-on */}
          {RING_DS.map((d, i) => {
            const local = clamp01((gA - i * 0.06) / 0.7);
            return (
              <path
                key={RINGS[i]}
                className={i === 0 ? 'lgb-rim' : 'lgb-arc'}
                d={d}
                pathLength="1"
                vectorEffect="non-scaling-stroke"
                style={{ strokeDasharray: '1', strokeDashoffset: (1 - local).toFixed(4) }}
              />
            );
          })}

          {/* degree spokes + labels */}
          {SPOKES.map((s) => (
            <g key={s.a}>
              <line
                className="lgb-spoke"
                x1={s.x1.toFixed(1)}
                y1={s.y1.toFixed(1)}
                x2={s.x2.toFixed(1)}
                y2={s.y2.toFixed(1)}
                vectorEffect="non-scaling-stroke"
                style={{
                  strokeDasharray: SPOKE_LEN.toFixed(1),
                  strokeDashoffset: (SPOKE_LEN * (1 - gA)).toFixed(1),
                }}
              />
              <text
                className="lgb-tk"
                x={s.lx.toFixed(1)}
                y={s.ly.toFixed(1)}
                style={{ opacity: gA.toFixed(3) }}
              >
                {Math.abs(s.a)}&deg;
              </text>
            </g>
          ))}

          {/* the beam lobe: blooms out, narrows 60 -> 30 degrees */}
          <path className="lgb-lobe" d={lobeD} vectorEffect="non-scaling-stroke" />

          {/* half-power beam edges at the current full angle */}
          {[-half, half].map((a) => (
            <line
              key={a}
              className="lgb-edge"
              x1={CX}
              y1={CY}
              x2={px(a, 0.98 * amp).toFixed(1)}
              y2={py(a, 0.98 * amp).toFixed(1)}
              vectorEffect="non-scaling-stroke"
              style={{ opacity: gB.toFixed(3) }}
            />
          ))}
        </svg>

        <div className="lgb-readout">
          &Oslash; beam <b>{fov.toFixed(1)}</b>
          <span className="lgb-unit">&deg;</span> &nbsp;&middot;&nbsp; {model}
        </div>
        <div className="lgb-tag">660 nm + 850 nm &middot; goniophotometry</div>
      </div>
    </div>
  );
}
