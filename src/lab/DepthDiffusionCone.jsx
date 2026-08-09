import React from 'react';
import './DepthDiffusionCone.scss';

/* LAB MECHANIC (2026-07-08): DIFFUSION CONE.
   Reimplemented from the standalone demo `depth-diffusion-cone.html`.

   Demo idea: a collimated beam enters a hard square aperture, then SCATTERS - its
   lateral spread grows as sqrt(depth) into the tissue "banana" of diffuse photons,
   dimming with depth (absorption). The demo used a 3D translateZ camera fly-in and
   a wall-clock "breath" jitter (neither is pure-in-progress).

   This reimplementation is a flat z=0 side-view instrument and a PURE function of
   progress:
     - a square entry aperture at depth 0; depth runs down the vertical axis.
     - a fixed, seeded cloud of diffuse photons; each photon sits at a fixed depth
       and a fixed lateral offset inside the +/- R(depth) envelope, R = RMAX*sqrt(depth).
       A photon is REVEALED once progress passes its depth, so the cloud grows down
       as you descend; brightness = e^(-mu*depth) (deep photons dim); colour shades
       660 orange (shallow) to 850/scattered violet (deep).
     - the sqrt-depth envelope (left/right boundary) draws down to the probe depth,
       with a few cross-section markers.
   No rotation, no clock, no CSS animation; every progress renders a coherent still.

   HONEST DATA NOTE: mu and the absolute lateral-spread millimetres are ILLUSTRATIVE
   (realdata.js carries spectra + irradiance, not a diffusion model). The real,
   load-bearing content is the diffusion law: lateral spread grows as sqrt(depth). */

const NDOTS = 150;
const MAXMM = 5.0;
const MU = 0.55;          // illustrative absorption (1/mm)
const RMAX = 132;         // max half-width (viewBox units) at full depth

const VB = 320;
const CX = VB / 2;
const Y_TOP = 46;         // depth 0
const Y_BOT = 296;        // depth MAXMM
const AP = 14;            // aperture side

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const yOf = (df) => Y_TOP + (Y_BOT - Y_TOP) * df;
const rOf = (df) => RMAX * Math.sqrt(df); // spread ∝ √depth (the real law)

function hash01(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

// fixed seeded photon cloud (independent of progress)
const DOTS = [];
for (let i = 0; i < NDOTS; i += 1) {
  const df = Math.pow(hash01(i * 7 + 1), 0.85); // more photons shallow, tapering deep
  const side = 2 * hash01(i * 7 + 3) - 1;        // lateral position within +/- R
  DOTS.push({ df, side });
}

const CROSS_DF = [0.15, 0.35, 0.6, 0.85];

const labelStyle = { fontFamily: 'var(--mono)', fontSize: '9px', letterSpacing: '0.14em', fill: 'var(--txt-dim)' };
const envStyle = { stroke: 'var(--frame)', strokeWidth: 1, fill: 'none' };

export const meta = {
  name: 'DepthDiffusionCone',
  referent:
    'Diffuse-photon scattering in tissue: a collimated beam enters a square aperture and its lateral spread grows as sqrt(depth), forming the "banana" of diffuse light, while absorption dims the deep photons. Rendered side-on as a seeded photon cloud filling a sqrt-depth envelope, shading 660 orange (shallow) to 850/scattered violet (deep). The sqrt(depth) spread law is the real content; mu and the absolute millimetre spread are illustrative.',
  selfAssessment:
    'Distinct from the other depth mechanics because it shows LATERAL diffusion (spread ∝ sqrt(depth)), not straight-line penetration or 1D attenuation. Genuinely pure-in-progress: I dropped the demo 3D fly-in camera and its per-photon wall-clock jitter, so each photon has a fixed depth + fixed lateral offset and is simply REVEALED once progress passes its depth - any progress is a coherent still, no rotation, nothing that can flash. HONEST DOUBTS: unshot by me (a verifier will screenshot); as a still the cloud can read a little sparse at 150 photons and the shallow-to-deep orange->violet is a metaphor for scattering, not a measured spectral shift, so I labelled the mu / mm as illustrative in-render; the load-bearing claim I stand behind is only the sqrt(depth) envelope. Also the flat side-view trades the demo depth-immersion for contract compliance (translate/scale/opacity only), which I think is the right call.',
};

export default function DepthDiffusionCone({ progress = 0 }) {
  const p = clamp(progress, 0, 1);
  const probeMM = p * MAXMM;

  // envelope path down to current probe depth
  const steps = Math.max(2, Math.round(p * 40));
  let left = '';
  let right = '';
  for (let k = 0; k <= steps; k += 1) {
    const df = (k / steps) * p;
    const y = yOf(df).toFixed(1);
    left += (k ? 'L' : 'M') + (CX - rOf(df)).toFixed(1) + ' ' + y + ' ';
    right += (k ? 'L' : 'M') + (CX + rOf(df)).toFixed(1) + ' ' + y + ' ';
  }

  const fluence = Math.exp(-MU * probeMM);

  return (
    <div className="ddc">
      <svg
        className="ddc-svg"
        viewBox={`0 0 ${VB} ${VB}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="A collimated beam enters a square aperture and scatters into a diffuse cone whose lateral spread grows as the square root of depth."
      >
        {/* sqrt-depth envelope + cross-section markers */}
        <path d={left} style={envStyle} />
        <path d={right} style={envStyle} />
        {CROSS_DF.map((df) => {
          if (df > p) return null;
          const y = yOf(df);
          const r = rOf(df);
          return (
            <g key={df}>
              <line x1={CX - r} y1={y} x2={CX + r} y2={y} style={envStyle} />
              <rect x={CX - r - 2} y={y - 2} width="4" height="4" fill="none" style={envStyle} />
              <rect x={CX + r - 2} y={y - 2} width="4" height="4" fill="none" style={envStyle} />
            </g>
          );
        })}

        {/* diffuse photons */}
        {DOTS.map((d, i) => {
          if (d.df > p + 0.02) return null;
          const y = yOf(d.df);
          const x = CX + d.side * rOf(d.df);
          const mm = d.df * MAXMM;
          const bright = Math.exp(-MU * mm);
          const rC = Math.round(lerp(255, 154, d.df));
          const gC = Math.round(lerp(106, 134, d.df));
          const bC = Math.round(lerp(44, 255, d.df));
          const op = clamp(bright * 1.1, 0.08, 1);
          return (
            <rect
              key={i}
              x={(x - 1.5).toFixed(1)}
              y={(y - 1.5).toFixed(1)}
              width="3"
              height="3"
              fill={`rgb(${rC},${gC},${bC})`}
              fillOpacity={op.toFixed(3)}
            />
          );
        })}

        {/* hard square entry aperture at depth 0 */}
        <rect x={CX - AP / 2} y={Y_TOP - AP / 2} width={AP} height={AP} fill="none" stroke="#ff6a2c" strokeWidth="1.5" />
        <text x={CX} y={Y_TOP - AP / 2 - 6} textAnchor="middle" style={labelStyle}>ENTRY</text>
        <text x={CX + RMAX * 0.62} y={Y_BOT + 4} textAnchor="end" style={labelStyle}>SPREAD &#8733; &#8730;DEPTH</text>
      </svg>

      <div className="ddc-readout">
        <p className="ddc-row"><span className="ddc-k">depth</span><span className="tnum">{probeMM.toFixed(2)} mm</span></p>
        <p className="ddc-row"><span className="ddc-k">lateral spread</span><span className="tnum">{(Math.sqrt(p) * 3.0).toFixed(2)} mm &#8733; &#8730;depth</span></p>
        <p className="ddc-row"><span className="ddc-k">fluence</span><span className="tnum">{(fluence * 100).toFixed(0)} % &nbsp; scattered {((1 - fluence) * 100).toFixed(0)} %</span></p>
        <p className="ddc-note">Real content: spread grows as &#8730;depth. mu and absolute mm are illustrative.</p>
      </div>
    </div>
  );
}
