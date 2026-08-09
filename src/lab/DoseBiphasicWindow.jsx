import React from 'react';
import './DoseBiphasicWindow.scss';

/* DoseBiphasicWindow, lab mechanic (converted 2026-07-08 from the standalone
   scroll demo dose-biphasic-window.html).

   LAB CONTRACT (src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1). No clocks, no rAF, no CSS animation. The Lab owns time.

   MECHANIC: photobiomodulation is biphasic (the Arndt-Schulz / hormesis law
   Michael Hamblin describes). progress raises the delivered power density from
   0; response climbs into the therapeutic window, peaks, then DECLINES past the
   optimum. "More is not better": as coherence falls the vivid brand hue bleeds
   toward a depleted neutral (valence made visible), on both the under- and
   over-exposed sides.

   DATA HONESTY: the swept axis is POWER DENSITY in mW/cm2, and the 10-50 mW/cm2
   window drawn here is REAL - it is the research power-density band quoted in
   realdata DOSING (Vladimir Heiskanen: "most LED studies use power densities
   between 10 and 50 mW per square centimetre"). The biphasic RESPONSE curve is
   an ILLUSTRATIVE schematic of the well-documented biphasic principle (labeled
   in-render as "illustrative response"); its exact shape is not a measured
   CytoLED series - no such response dataset exists on disk, and inventing one
   with fake precision would be worse than declaring it schematic. */

const PD_MAX = 100; // mW/cm2 swept (0 -> 100 runs past the window into overshoot)
const PEAK = 30; // optimum power density, inside the window
const WIN_LO = 10;
const WIN_HI = 50;
const SEG = 60; // curve polyline segments (each colored by its coherence)

// plot geometry, 1000 x 300 viewBox, non-uniform stretch + non-scaling strokes
const XL = 66;
const XR = 940;
const YT = 50;
const YB = 250;

// illustrative biphasic response: fast onset, decline past the optimum
const response = (d) => {
  if (d <= 0) return 0;
  const rise = 1 - Math.exp(-d / 12);
  const fall = Math.exp(-Math.max(0, d - PEAK) / 34);
  return rise * fall;
};

// peak of the response over the swept range, to normalise coherence 0..1
const RMAX = (() => {
  let m = 0;
  for (let d = 0; d <= PD_MAX; d += 0.25) m = Math.max(m, response(d));
  return m;
})();

const X = (d) => XL + (d / PD_MAX) * (XR - XL);
const Y = (r) => YB - (r / RMAX) * (YB - YT) * 0.94;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const pct = (v, span) => ((v / span) * 100).toFixed(3);
// coherence -> theme-aware color: vivid brand hue at full coherence, depleted
// neutral (--txt-dim) at zero. color-mix is already used elsewhere in the app.
const coher = (rn) => `color-mix(in srgb, var(--accent-vivid) ${(clamp01(rn) * 100).toFixed(1)}%, var(--txt-dim))`;

// precompute the curve segments once (endpoints + coherence at the midpoint)
const SEGMENTS = Array.from({ length: SEG }, (_, i) => {
  const dA = (i / SEG) * PD_MAX;
  const dB = ((i + 1) / SEG) * PD_MAX;
  const dMid = (dA + dB) / 2;
  return {
    i,
    x1: X(dA),
    y1: Y(response(dA)),
    x2: X(dB),
    y2: Y(response(dB)),
    rn: response(dMid) / RMAX,
  };
});

export const meta = {
  name: 'DoseBiphasicWindow',
  referent:
    'The biphasic (hormesis / Arndt-Schulz) dose-response of photobiomodulation: response rises into the therapeutic power-density window, peaks at an optimum, then declines - "more is not better." The 10-50 mW/cm2 window is the REAL research band from realdata DOSING (Heiskanen); the response curve is an illustrative schematic of the biphasic principle (labeled in-render), not a measured CytoLED series. Valence is drawn as color: vivid brand hue at the optimum, bleeding to a depleted neutral on both the under- and over-exposed sides.',
  selfAssessment:
    'Pure in progress and syntax-checked by re-reading: every visual derives from response(pd) with pd = p x 100 (dropped the demo glow-breath clock and the shadowBlur). The teaching (biphasic, more-is-not-better) and the 10-50 window are honest; the curve shape is explicitly schematic, which is the weak spot - it reads as a real measurement if a viewer misses the label. Colour-mix carries the valence read and is theme-aware, but I have NOT shot it: if color-mix ever fails to resolve, the marker/number would fall back to the raw neutral rather than break. Distinct from DoseAccumulator (linear dose) and DoseSaturationCharge-was-skipped.',
};

export default function DoseBiphasicWindow({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const pd = p * PD_MAX; // power density, mW/cm2
  const r = response(pd);
  const rn = r / RMAX; // coherence 0..1
  const col = coher(rn);

  let verdict = 'under-exposed';
  if (pd >= WIN_LO && pd <= WIN_HI) verdict = 'research window';
  if (pd > WIN_HI) verdict = 'over-exposed · declining';
  if (Math.abs(pd - PEAK) < 3) verdict = 'optimum';

  const mx = X(pd);
  const my = Y(r);

  return (
    <div
      className="dbw"
      role="img"
      aria-label={`Power density ${Math.round(pd)} milliwatts per square centimetre on an illustrative biphasic response curve, ${Math.round(rn * 100)} percent of peak: ${verdict}. The 10 to 50 mW/cm2 window is real; the response curve is a schematic of the biphasic principle.`}
    >
      {/* left: the delivered power-density column, colored by coherence */}
      <div className="dbw-side" aria-hidden="true">
        <div className="dbw-colwrap">
          <div className="dbw-col">
            <div className="dbw-fill" style={{ blockSize: `${(pd / PD_MAX) * 100}%`, background: col }} />
            <div
              className="dbw-window"
              style={{ insetBlockEnd: `${(WIN_LO / PD_MAX) * 100}%`, blockSize: `${((WIN_HI - WIN_LO) / PD_MAX) * 100}%` }}
            >
              <span className="dbw-wlab dbw-wtop">{WIN_HI}</span>
              <span className="dbw-wlab dbw-wbot">{WIN_LO}</span>
            </div>
          </div>
          <div className="dbw-colcap">
            <span className="dbw-colcap-v" style={{ color: col }}>{Math.round(pd)}</span>
            <span className="dbw-colcap-u"> mW/cm&sup2;</span>
          </div>
        </div>
      </div>

      {/* right: the biphasic response curve */}
      <div className="dbw-plot">
        <header className="dbw-cap" aria-hidden="true">
          <span className="dbw-cap-name">Biphasic response &middot; more is not better</span>
          <span>10-50 mW/cm&sup2; window is real &middot; response curve illustrative</span>
        </header>

        <div className="dbw-plotbox" aria-hidden="true">
          <svg className="dbw-svg" viewBox="0 0 1000 300" preserveAspectRatio="none" focusable="false">
            {/* therapeutic power-density window (real band) */}
            <rect className="dbw-band" x={X(WIN_LO)} y={YT} width={X(WIN_HI) - X(WIN_LO)} height={YB - YT} />
            {[WIN_LO, WIN_HI].map((d) => (
              <line
                key={d}
                className="dbw-bandline"
                x1={X(d)}
                y1={YT}
                x2={X(d)}
                y2={YB}
                vectorEffect="non-scaling-stroke"
              />
            ))}

            {/* axes */}
            <line className="dbw-axis" x1={XL} y1={YT} x2={XL} y2={YB} vectorEffect="non-scaling-stroke" />
            <line className="dbw-axis" x1={XL} y1={YB} x2={XR} y2={YB} vectorEffect="non-scaling-stroke" />

            {/* the biphasic curve, per-segment coherence color */}
            {SEGMENTS.map((s) => (
              <line
                key={s.i}
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                style={{ stroke: coher(s.rn) }}
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
            ))}

            {/* optimum marker */}
            <line
              className="dbw-peak"
              x1={X(PEAK)}
              y1={Y(RMAX)}
              x2={X(PEAK)}
              y2={YB}
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* riding marker, crisp HTML square colored by coherence */}
          <div
            className="dbw-marker"
            style={{ insetInlineStart: `${pct(mx, 1000)}%`, insetBlockStart: `${pct(my, 300)}%`, background: col }}
          />

          {/* labels */}
          <span className="dbw-ylab">response</span>
          <span className="dbw-x0">0</span>
          <span className="dbw-xmax">{PD_MAX} mW/cm&sup2;</span>
          <span className="dbw-peaklab" style={{ insetInlineStart: `${pct(X(PEAK), 1000)}%` }}>optimum</span>

          <div className="dbw-readout">
            <span className="dbw-ro-k">Response</span>
            <span className="dbw-ro-v" style={{ color: col }}>
              {Math.round(rn * 100)} <span>% of peak</span>
            </span>
            <span className="dbw-verdict" style={{ color: col }}>{verdict}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
