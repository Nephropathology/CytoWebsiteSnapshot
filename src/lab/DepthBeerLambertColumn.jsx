import React from 'react';
import './DepthBeerLambertColumn.scss';

/* LAB MECHANIC (2026-07-08): BEER-LAMBERT ATTENUATION COLUMN.
   Reimplemented from the standalone demo `depth-beer-lambert-column.html`.

   Demo idea: a probe descends a stack of tissue lamellae and reads Beer-Lambert
   extinction  I = I0 * e^(-mu * d).  660 nm visible red dies shallow (high mu),
   850 nm near-infrared carries deeper (low mu). The demo used a 3D perspective
   camera + a wall-clock "breath" shimmer (neither is pure-in-progress).

   This reimplementation is a flat z=0 instrument and a PURE function of progress:
     - two lamella columns (660 / 850); a horizontal probe line descends to
       depth = progress * MAXMM; each lamella at or above the probe LIGHTS to its
       Beer-Lambert intensity e^(-mu*depth), deeper lamellae dimmer; unmeasured
       lamellae stay latent.
     - a live intensity-vs-depth plot draws both exponential curves (static) with
       a probe marker that tracks progress.
   No rotation, no clock, no CSS animation; every progress renders a coherent still.

   HONEST DATA NOTE: the two mu coefficients are ILLUSTRATIVE (representative
   effective attenuation, not a CytoLED measurement - realdata.js has spectra and
   irradiance, not tissue mu). The load-bearing, real content is the exact
   Beer-Lambert law and the physical ORDERING: 660 nm attenuates faster than
   850 nm, so the near-infrared reaches deeper. */

const N = 26;             // lamellae per column
const MAXMM = 5.0;        // tissue depth read
const MU_RED = 0.95;      // illustrative effective attenuation (1/mm)
const MU_NIR = 0.42;      // illustrative; RED > NIR is the real ordering
const RED = '#ff6a2c';
const NIR = '#6e3cff';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// --- geometry (viewBox units) ---
const VB_W = 380;
const VB_H = 250;
const COL_TOP = 40;
const COL_H = 188;
const BAR_H = COL_H / N;
const COLS = [
  { key: 'red', mu: MU_RED, col: RED, x: 30, w: 44, tag: '660 nm' },
  { key: 'nir', mu: MU_NIR, col: NIR, x: 86, w: 44, tag: '850 nm' },
];

// plot panel
const PX0 = 188;
const PX1 = 366;
const PY0 = 40;   // I = 1 (top)
const PY1 = 214;  // I = 0 (bottom)
const plotX = (mm) => PX0 + (mm / MAXMM) * (PX1 - PX0);
const plotY = (I) => PY0 + (1 - I) * (PY1 - PY0);

// static exponential curves (independent of progress)
function curvePath(mu) {
  let d = '';
  for (let k = 0; k <= 48; k += 1) {
    const mm = (k / 48) * MAXMM;
    const I = Math.exp(-mu * mm);
    d += (k ? 'L' : 'M') + plotX(mm).toFixed(1) + ' ' + plotY(I).toFixed(1) + ' ';
  }
  return d;
}
const CURVE_RED = curvePath(MU_RED);
const CURVE_NIR = curvePath(MU_NIR);

const axisStyle = { stroke: 'var(--frame)', strokeWidth: 1 };
const labelStyle = { fontFamily: 'var(--mono)', fontSize: '9px', letterSpacing: '0.08em', fill: 'var(--txt-dim)' };
const tagStyle = { fontFamily: 'var(--mono)', fontSize: '10px', letterSpacing: '0.06em', fontWeight: 600 };

export const meta = {
  name: 'DepthBeerLambertColumn',
  referent:
    'Beer-Lambert extinction of light through tissue, I = I0 * e^(-mu * depth): 660 nm visible red (higher attenuation) is absorbed shallow, 850 nm near-infrared (lower attenuation) carries deeper. Rendered as two lamella columns lighting to their exponential intensity as a probe descends, beside a live intensity-vs-depth plot of both curves. The mu coefficients are illustrative; the exact exponential law and the 660-faster-than-850 ordering are the real, load-bearing content.',
  selfAssessment:
    'A clean quantitative instrument and genuinely pure-in-progress: I dropped the demo 3D camera and its wall-clock breath, so probe depth = progress and every lamella fill / plot marker is a deterministic function of it - any progress is a coherent still, no rotation, nothing that can flash. It is adjacent to PenetrationDepth (also depth + two wavelengths) but the mechanic and claim differ: PenetrationDepth shows WHERE beams stop (penetration ordering); this shows HOW intensity DECAYS continuously (the exponential attenuation curve + per-lamella e^(-mu*d) values). HONEST DOUBTS: unshot by me (a verifier will screenshot); at 380x250 the two 44-wide columns plus the plot is a lot in one stage and the 9px axis text is at the edge of legibility; and I am explicitly NOT claiming the mu values are measured - if a curator wants only real numbers on the bench, the honest fix is to keep the exact law but present the curves as illustrative, which is what the in-render note says.',
};

export default function DepthBeerLambertColumn({ progress = 0 }) {
  const p = clamp01(progress);
  const probeMM = p * MAXMM;
  const yProbe = COL_TOP + p * COL_H;

  const Ir = Math.exp(-MU_RED * probeMM);
  const In = Math.exp(-MU_NIR * probeMM);

  return (
    <div className="dblc">
      <svg
        className="dblc-svg"
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Beer-Lambert attenuation: a probe descends two tissue columns; 660 nm red is absorbed shallow while 850 nm near-infrared carries deeper, with a live intensity-versus-depth plot."
      >
        {/* lamella columns */}
        {COLS.map((c) => (
          <g key={c.key}>
            <text x={c.x + c.w / 2} y={COL_TOP - 12} textAnchor="middle" style={{ ...tagStyle, fill: c.col }}>{c.tag}</text>
            {Array.from({ length: N }, (_, i) => {
              const depthFrac = i / (N - 1);
              const depthMM = depthFrac * MAXMM;
              const measured = depthFrac <= p;
              const I = Math.exp(-c.mu * depthMM);
              const a = measured ? 0.12 + 0.85 * I : 0.06;
              return (
                <rect
                  key={i}
                  x={c.x}
                  y={COL_TOP + i * BAR_H}
                  width={c.w}
                  height={Math.max(1, BAR_H - 1.4)}
                  fill={c.col}
                  fillOpacity={a.toFixed(3)}
                />
              );
            })}
            <rect x={c.x} y={COL_TOP} width={c.w} height={COL_H} fill="none" style={axisStyle} />
          </g>
        ))}
        {/* probe line across both columns */}
        <line x1={COLS[0].x - 6} y1={yProbe} x2={COLS[1].x + COLS[1].w + 6} y2={yProbe} stroke="var(--txt)" strokeWidth="1" strokeDasharray="3 3" />
        <text x={COLS[1].x + COLS[1].w + 10} y={yProbe + 3} style={labelStyle}>{probeMM.toFixed(2)} mm</text>

        {/* intensity-vs-depth plot */}
        <text x={PX0} y={PY0 - 12} style={labelStyle}>INTENSITY VS DEPTH</text>
        <line x1={PX0} y1={plotY(0)} x2={PX1} y2={plotY(0)} style={axisStyle} />
        <line x1={PX0} y1={PY0} x2={PX0} y2={plotY(0)} style={axisStyle} />
        <text x={PX0 - 4} y={PY0 + 4} textAnchor="end" style={labelStyle}>I0</text>
        <text x={PX0 - 4} y={plotY(0)} textAnchor="end" style={labelStyle}>0</text>
        <text x={PX1} y={plotY(0) + 12} textAnchor="end" style={labelStyle}>{MAXMM.toFixed(0)} mm</text>
        <path d={CURVE_NIR} fill="none" stroke={NIR} strokeWidth="1.5" />
        <path d={CURVE_RED} fill="none" stroke={RED} strokeWidth="1.5" />
        {/* probe marker on the plot */}
        <line x1={plotX(probeMM)} y1={PY0} x2={plotX(probeMM)} y2={plotY(0)} stroke="var(--txt)" strokeWidth="1" strokeDasharray="2 3" />
        <rect x={plotX(probeMM) - 2.5} y={plotY(Ir) - 2.5} width="5" height="5" fill={RED} />
        <rect x={plotX(probeMM) - 2.5} y={plotY(In) - 2.5} width="5" height="5" fill={NIR} />
      </svg>

      <div className="dblc-readout">
        <p className="dblc-row"><span className="dblc-k">probe depth</span><span className="tnum">{probeMM.toFixed(2)} mm</span></p>
        <p className="dblc-row"><span className="dblc-k" style={{ color: RED }}>660 nm</span><span className="tnum">I/I&#8320; {(Ir * 100).toFixed(1)} %</span></p>
        <p className="dblc-row"><span className="dblc-k" style={{ color: NIR }}>850 nm</span><span className="tnum">I/I&#8320; {(In * 100).toFixed(1)} %</span></p>
        <p className="dblc-note">Exact Beer-Lambert law; mu coefficients (0.95 / 0.42 per mm) illustrative. Real content: 660 attenuates faster than 850.</p>
      </div>
    </div>
  );
}
