import React from 'react';
import './DoseAreaUnderCurve.scss';

/* DoseAreaUnderCurve, lab mechanic (converted 2026-07-08 from the standalone
   scroll demo dose-area-under-curve.html / "RiemannSweep").

   LAB CONTRACT (src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1). No clocks, no rAF, no CSS animation. The Lab owns time.

   MECHANIC: dose is the integral of irradiance over the session clock,
   dose (J/cm2) = integral E dt. progress sweeps the clock left->right; the area
   under the mW/cm2 curve fills as quantized Riemann columns (the discrete-sample
   read), and the readout integrates that area to J/cm2.

   DATA HONESTY: we have NO measured irradiance-vs-time series (the real measured
   data in realdata.js is irradiance vs DISTANCE, owned by IrradianceField). So the
   session SHAPE here (a warm-up ramp then a gentle thermal droop) is ILLUSTRATIVE
   and is LABELED as such in-render. What IS real: the 10-50 mW/cm2 therapeutic
   band drawn on the plot is the measured/quoted research power-density window
   (realdata DOSING, Vladimir Heiskanen: "most LED studies use 10 to 50 mW per
   square centimetre"), and the integral math (trapezoid area x session seconds
   / 1000 = J/cm2) is the real physics of dose. Adjacent to DoseAccumulator, which
   shows the CONSTANT-irradiance case as a 1D filling column; this shows the
   general integral (a varying curve, quantized) as a 2D area. Curation may keep
   one or both. */

const SESSION_S = 600; // 10-minute session, progress 1 = 10:00
const N = 48; // Riemann columns (discrete-sample quantization)
const IRR_MAX = 52; // y-axis top, mW/cm2

// plot geometry in a 1000 x 300 viewBox (stretched non-uniformly to the stage;
// every stroke is non-scaling so 1px stays 1px, HTML labels overlay by percent).
const XL = 74;
const XR = 940;
const YT = 44;
const YB = 250;

const X = (u) => XL + u * (XR - XL);
const Y = (e) => YB - (e / IRR_MAX) * (YB - YT);

// ILLUSTRATIVE session shape: warm-up ramp * gentle thermal droop, held inside
// the measured research band. Not a measured series (see header).
const irr = (u) => {
  const ramp = 1 - Math.exp(-u / 0.1);
  const decay = 1 - 0.22 * u;
  return 44 * ramp * decay;
};

// cumulative dose to normalised session time s, trapezoid integral, -> J/cm2
function doseUpTo(s) {
  const steps = 240;
  let area = 0;
  let prev = irr(0);
  for (let i = 1; i <= steps; i += 1) {
    const u = (i / steps) * s;
    const cur = irr(u);
    area += (prev + cur) * 0.5 * (s / steps);
    prev = cur;
  }
  return (area * SESSION_S) / 1000;
}

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const pad2 = (n) => String(n).padStart(2, '0');
const pct = (v, span) => ((v / span) * 100).toFixed(3);

// faint full-session curve, sampled once at module scope
const CURVE_PTS = Array.from({ length: 121 }, (_, i) => {
  const u = i / 120;
  return `${X(u).toFixed(1)},${Y(irr(u)).toFixed(1)}`;
}).join(' ');

const FULL_J = doseUpTo(1); // dose at the end of the session

export const meta = {
  name: 'DoseAreaUnderCurve',
  referent:
    'Dose as the integral of irradiance over the session clock: area under the mW/cm2 curve, quantized as Riemann columns, integrated to J/cm2. The 10-50 mW/cm2 band is the real research power-density window (realdata DOSING / Heiskanen) and the integral is real physics; the session SHAPE (warm-up then thermal droop) is illustrative and labeled as such in-render, because no measured irradiance-vs-time series exists (the measured data is irradiance vs distance, owned by IrradianceField).',
  selfAssessment:
    'Pure in progress and syntax-checked by re-reading: draw is a deterministic function of p (dropped the demo glow-breath clock), full-session dose integrates to ' +
    FULL_J.toFixed(1) +
    ' J/cm2. Honest weak spot: the session curve is illustrative, not measured, so this teaches the integral CONCEPT rather than a CytoLED number, and it sits close to DoseAccumulator (which is the real constant-irradiance case) - curation should decide if the pair earns two slots. Not shot by me; the label placement and column density are reasoned, not screenshotted.',
};

export default function DoseAreaUnderCurve({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);

  // visible Riemann columns: only those whose left edge is before the sweep
  const cols = [];
  for (let k = 0; k < N; k += 1) {
    const uL = k / N;
    if (uL >= p) break;
    const uR = (k + 1) / N;
    const right = Math.min(uR, p);
    const eMid = irr((k + 0.5) / N);
    const yTop = Y(eMid);
    cols.push({ k, x: X(uL), w: X(right) - X(uL), y: yTop, h: YB - yTop });
  }

  const xP = X(p);
  const dotY = Y(irr(p));
  const dose = doseUpTo(Math.max(p, 1e-4));
  const secs = Math.round(p * SESSION_S);
  const clock = `${pad2(Math.floor(secs / 60))}:${pad2(secs % 60)}`;

  return (
    <div
      className="dauc"
      role="img"
      aria-label={`Illustrative session: ${dose.toFixed(1)} joules per square centimetre after ${clock} of a 10 minute session, integrated from an illustrative irradiance curve. The 10 to 50 mW/cm2 band and the integral are real; the curve shape is illustrative.`}
    >
      <header className="dauc-cap" aria-hidden="true">
        <span className="dauc-cap-name">Dose = area under irradiance x time</span>
        <span>illustrative session shape &middot; 10-50 mW/cm&sup2; band + integral are real</span>
      </header>

      <div className="dauc-plot" aria-hidden="true">
        <svg className="dauc-svg" viewBox="0 0 1000 300" preserveAspectRatio="none" focusable="false">
          {/* therapeutic power-density band, 10-50 mW/cm2 (real research window) */}
          <rect className="dauc-band" x={XL} y={Y(50)} width={XR - XL} height={Y(10) - Y(50)} />
          {[10, 50].map((v) => (
            <line
              key={v}
              className="dauc-bandline"
              x1={XL}
              y1={Y(v)}
              x2={XR}
              y2={Y(v)}
              vectorEffect="non-scaling-stroke"
            />
          ))}

          {/* axes: y (irradiance) and x (session time) */}
          <line className="dauc-axis" x1={XL} y1={YT} x2={XL} y2={YB} vectorEffect="non-scaling-stroke" />
          <line className="dauc-axis" x1={XL} y1={YB} x2={XR} y2={YB} vectorEffect="non-scaling-stroke" />

          {/* faint whole-session curve */}
          <polyline className="dauc-curve" points={CURVE_PTS} vectorEffect="non-scaling-stroke" />

          {/* filled Riemann columns up to the sweep */}
          {cols.map((c) => (
            <rect key={c.k} className="dauc-col" x={c.x} y={c.y} width={c.w} height={c.h} />
          ))}
          {cols.map((c) => (
            <rect
              key={`e${c.k}`}
              className="dauc-coledge"
              x={c.x}
              y={c.y}
              width={c.w}
              height={c.h}
              vectorEffect="non-scaling-stroke"
            />
          ))}

          {/* sweep ordinate + dot on the curve */}
          <line className="dauc-sweep" x1={xP} y1={YT} x2={xP} y2={YB} vectorEffect="non-scaling-stroke" />
        </svg>

        {/* the sweep dot as an HTML square, so it stays 1:1 over the stretched plot */}
        <div
          className="dauc-dot"
          style={{ insetInlineStart: `${pct(xP, 1000)}%`, insetBlockStart: `${pct(dotY, 300)}%` }}
        />

        {/* axis labels as HTML overlays (SVG text would shear under the stretch) */}
        {[10, 50].map((v) => (
          <span key={v} className="dauc-ylab" style={{ insetBlockStart: `${pct(Y(v), 300)}%` }}>
            {v}
          </span>
        ))}
        <span className="dauc-yunit">mW/cm&sup2;</span>
        <span className="dauc-xlab" style={{ insetInlineStart: `${pct(X(0), 1000)}%` }}>0:00</span>
        <span className="dauc-xlab dauc-xlab-end" style={{ insetInlineStart: `${pct(X(1), 1000)}%` }}>10:00</span>

        <div className="dauc-readout">
          <span className="dauc-ro-k">Dose delivered</span>
          <span className="dauc-ro-v dauc-ro-acc">
            {dose.toFixed(1)} <span>J/cm&sup2;</span>
          </span>
          <span className="dauc-ro-k">Session clock</span>
          <span className="dauc-ro-v">
            {clock} <span>/ 10:00</span>
          </span>
        </div>
      </div>
    </div>
  );
}
