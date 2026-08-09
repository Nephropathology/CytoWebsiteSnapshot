import React, { useId } from 'react';
import './IrradianceField.scss';
import { IRRADIANCE } from '../realdata.js';

/* LAB CONTRACT (src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1), no internal clocks, no CSS animation. The Lab owns time.

   MECHANIC: the One Plus panel at left emits its MEASURED falloff field.
   progress sweeps a probe along a rail from 1 cm to 200 cm; the readout is the
   real Sanwa LP1 irradiance (660+850 mix, dimmer 100%), linearly interpolated
   between the 15 measured rows in realdata.js, and the real curve draws on
   behind the probe. The field alpha, the curve, the sample squares and the
   readout are all the SAME dataset; nothing here is invented. */

const ROWS = IRRADIANCE.models['one-plus'].dimmer['100']; // [d_cm, 660, 850, mix]
const D_MIN = ROWS[0][0]; // 1 cm, closest measured point
const D_MAX = ROWS[ROWS.length - 1][0]; // 200 cm, farthest measured point
const V_TOP = 50; // y axis top in mW/cm2 (max measured mix is 46.64)
const V_PEAK = ROWS[0][3]; // strongest measured mix value, scales the field alpha

/* Plot geometry in viewBox units (1000 x 300). The SVG stretches to the stage
   (preserveAspectRatio "none"); every stroke is non-scaling so 1px stays 1px,
   and the HTML overlays share the same space via percentages. */
const XL = 58; // panel face = 0 cm
const XR = 940; // = 200 cm
const YT = 36; // = V_TOP
const YB = 252; // = 0 mW/cm2, the rail

/* #17: square-root distance axis. On a linear axis the measured action (the
   steep 1-50 cm falloff) crams into the left quarter and the rest reads empty;
   sqrt spreads the near-field. The transform is DECLARED on the axis caption. */
const xAt = (cm) => XL + Math.sqrt(Math.max(0, cm) / D_MAX) * (XR - XL);
const yAt = (v) => YB - (v / V_TOP) * (YB - YT);

/* Real value at any distance: linear interpolation between the two bracketing
   measured rows (clamped to the measured 1..200 cm range, never extrapolated). */
function mixAt(cm) {
  const d = Math.min(D_MAX, Math.max(D_MIN, cm));
  for (let i = 1; i < ROWS.length; i += 1) {
    if (d <= ROWS[i][0]) {
      const t = (d - ROWS[i - 1][0]) / (ROWS[i][0] - ROWS[i - 1][0]);
      return ROWS[i - 1][3] + t * (ROWS[i][3] - ROWS[i - 1][3]);
    }
  }
  return ROWS[ROWS.length - 1][3];
}

/* Many tiny squares as ONE path: zero-length subpaths with square line caps and
   a non-scaling stroke render as crisp pixel squares even though the viewBox is
   stretched non-uniformly. */
const squaresPath = (pts) =>
  pts.map(([x, y]) => `M${x.toFixed(2)} ${y.toFixed(2)}h0.01`).join('');

const CURVE_PTS = ROWS.map((r) => `${xAt(r[0]).toFixed(1)},${yAt(r[3]).toFixed(1)}`).join(' ');
const DOTS_D = squaresPath(ROWS.map((r) => [xAt(r[0]), yAt(r[3])]));

/* The LED face of the panel: two columns of emitter squares (drawing only; the
   real referent for counts and power lives on the panels page, not here). */
const LED_YS = [56, 82, 108, 134, 160, 186, 212, 238];
const LEDS_D = squaresPath([31, 45].flatMap((x) => LED_YS.map((y) => [x, y])));

/* The emitted field: horizontal gradient whose alpha at each measured distance
   is that row's measured mix value over the 1 cm peak. */
const FIELD_STOPS = [
  { off: 0, op: 0.45 },
  ...ROWS.map((r) => ({
    off: (xAt(r[0]) - XL) / (XR - XL),
    op: (r[3] / V_PEAK) * 0.45,
  })),
];

const GRID_VS = [10, 20, 30, 40, 50];
const TICK_CMS = [0, 10, 25, 50, 100, 150, 200];

export const meta = {
  name: 'IrradianceField',
  referent:
    'The One Plus falloff as measured on a Sanwa LP1 (660+850 mix, dimmer 100%): 15 real distance rows from 1 to 200 cm in realdata.js IRRADIANCE. The emission field alpha, the drawn curve, the sample squares and the probe readout are all that one measured dataset; between rows the value is linear interpolation, clearly declared, never extrapolated.',
  selfAssessment:
    'Verified programmatically, not visually: interpolation reproduces all 15 measured rows exactly and an SSR render at p = 0 / 0.37 / 0.5 / 1 / out-of-range / NaN returns coherent clamped frames (1 cm reads 46.64, 200 cm reads 7.64, 74 cm interpolates to 24.36); pure in progress, no clocks, no CSS animation. Doubts I could not see myself: the tiny square-cap sample markers and the stretched-SVG vs HTML-overlay alignment are reasoned, not screenshotted, and the readout box may crowd the plot on a narrow stage; if the verify shot shows either defect, the markers should become HTML squares like the probe knob.',
};

export default function IrradianceField({ progress = 0 }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradId = `irrf-grad-${uid}`;
  const clipId = `irrf-clip-${uid}`;

  const p = Math.min(1, Math.max(0, Number(progress) || 0));
  const dist = D_MIN + p * (D_MAX - D_MIN);
  const val = mixAt(dist);
  const px = xAt(dist);
  const py = yAt(val);

  return (
    <div
      className="irrf"
      role="img"
      aria-label={`Measured One Plus irradiance at ${Math.round(dist)} centimetres: ${val.toFixed(2)} milliwatts per square centimetre`}
    >
      <header className="irrf-cap" aria-hidden="true">
        <span className="irrf-cap-name">Irradiance field &middot; One Plus &middot; mW/cm&sup2; by distance</span>
        <span>Sanwa LP1 &middot; 660+850 mix &middot; dimmer 100% &middot; 15 points, linear interp &middot; distance axis &radic;-scaled</span>
      </header>

      <div className="irrf-plot" aria-hidden="true">
        <svg
          className="irrf-svg"
          viewBox="0 0 1000 300"
          preserveAspectRatio="none"
          focusable="false"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
              {FIELD_STOPS.map((s) => (
                <stop
                  key={s.off}
                  offset={s.off.toFixed(4)}
                  style={{ stopColor: 'var(--accent)', stopOpacity: s.op }}
                />
              ))}
            </linearGradient>
            <clipPath id={clipId}>
              <rect x="0" y="0" width={px.toFixed(1)} height="300" />
            </clipPath>
          </defs>

          {/* the emitted field, alpha = measured mix / 1 cm peak */}
          <rect
            className="irrf-field"
            x={XL}
            y={YT}
            width={XR - XL}
            height={YB - YT}
            fill={`url(#${gradId})`}
          />

          {/* recessive grid + rail + distance ticks */}
          {GRID_VS.map((v) => (
            <line
              key={v}
              className="irrf-grid"
              x1={XL}
              y1={yAt(v)}
              x2={XR}
              y2={yAt(v)}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <line className="irrf-rail" x1={XL} y1={YB} x2={XR} y2={YB} vectorEffect="non-scaling-stroke" />
          {TICK_CMS.map((cm) => (
            <line
              key={cm}
              className="irrf-tick"
              x1={xAt(cm)}
              y1={YB}
              x2={xAt(cm)}
              y2={YB + 7}
              vectorEffect="non-scaling-stroke"
            />
          ))}

          {/* the panel, LED face toward the rail */}
          <rect className="irrf-panel" x="18" y={YT} width="40" height={YB - YT} vectorEffect="non-scaling-stroke" />
          <path className="irrf-led" d={LEDS_D} vectorEffect="non-scaling-stroke" />
          <line className="irrf-face" x1={XL} y1={YT} x2={XL} y2={YB} vectorEffect="non-scaling-stroke" />

          {/* the REAL curve + measured sample squares, drawn on behind the probe */}
          <g clipPath={`url(#${clipId})`}>
            <polyline className="irrf-curve" points={CURVE_PTS} vectorEffect="non-scaling-stroke" />
            <path className="irrf-dot" d={DOTS_D} vectorEffect="non-scaling-stroke" />
          </g>

          {/* probe stem on the rail */}
          <line className="irrf-stem" x1={px} y1={YT} x2={px} y2={YB} vectorEffect="non-scaling-stroke" />
        </svg>

        {GRID_VS.map((v) => (
          <span key={v} className="irrf-ylab" style={{ insetBlockStart: `${((yAt(v) / 300) * 100).toFixed(2)}%` }}>
            {v}
          </span>
        ))}
        {TICK_CMS.map((cm) => (
          <span key={cm} className="irrf-xlab" style={{ insetInlineStart: `${((xAt(cm) / 1000) * 100).toFixed(2)}%` }}>
            {cm === D_MAX ? `${cm} cm` : cm}
          </span>
        ))}

        {/* probe head, riding the interpolated point on the curve */}
        <div
          className="irrf-knob"
          style={{
            insetInlineStart: `${((px / 1000) * 100).toFixed(3)}%`,
            insetBlockStart: `${((py / 300) * 100).toFixed(3)}%`,
          }}
        />

        <div className="irrf-readout">
          <span className="irrf-ro-k">Probe</span>
          <span className="irrf-ro-v">
            {Math.round(dist)} <span>cm</span>
          </span>
          <span className="irrf-ro-k">Irradiance</span>
          <span className="irrf-ro-v irrf-ro-acc">
            {val.toFixed(2)} <span>mW/cm&sup2;</span>
          </span>
        </div>
      </div>
    </div>
  );
}
