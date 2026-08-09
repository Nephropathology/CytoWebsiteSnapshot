import React, { useId } from 'react';
import { PANELS, IRRADIANCE, PANEL_SPEC_EXPLAIN } from '../realdata.js';
import './IntensityFlatline.scss';

/* IntensityFlatline, lab mechanic (overnight 2026-07-07, power + heat).
   REFERENT: the decoupling the spec table quietly contains. Across the six
   panels the rated wall input rises 11.8x (43 -> 506 W, PANELS spec) while the
   MEASURED intensity on the skin at 30 cm stays inside a 1.48x corridor
   (24.88 -> 36.92 mW/cm2, the real Sanwa LP1 mix rows in realdata.js
   IRRADIANCE). progress sweeps the family smallest to largest: the watt
   staircase climbs, the measured intensity line stays flat. Per our own spec
   note about a third of each input watt becomes target-band light and the rest
   leaves as heat (rendered as an approx bar cap, declared illustrative), so
   the climbing staircase is mostly a climbing heat budget: extra watts buy
   treatment area, not brighter skin. Every plotted number is the spec wall
   draw or a measured 30 cm row; the vs-Zero multiples are plain arithmetic on
   those, labeled derived.
   Pure in progress: no clocks, no rAF, no CSS animation, no transitions. */

const DIST_CM = 30;

function mixAt30(id) {
  const m = IRRADIANCE.models[id];
  const rows = m.combined ? m.rows : m.dimmer ? m.dimmer['100'] : m.rows;
  const row = rows.find((r) => r[0] === DIST_CM);
  return m.combined ? row[1] : row[3];
}

const FAMILY = PANELS.map((m) => ({
  id: m.id,
  name: m.name,
  w: m.power_W, // rated wall input, spec
  beam: m.beam_deg,
  mix: mixAt30(m.id), // measured, Sanwa LP1 at 30 cm
}));

const W_MIN = Math.min(...FAMILY.map((m) => m.w));
const W_MAX = Math.max(...FAMILY.map((m) => m.w));
const I_MIN = Math.min(...FAMILY.map((m) => m.mix));
const I_MAX = Math.max(...FAMILY.map((m) => m.mix));
const W_SPAN = W_MAX / W_MIN; // 11.8x, derived
const I_SPAN = I_MAX / I_MIN; // 1.48x, derived

/* Geometry in viewBox units (1000 x 540), stretched with non-scaling strokes. */
const XL = 70;
const XR = 960;
const SLOT = (XR - XL) / FAMILY.length;
const xi = (i) => XL + (i + 0.5) * SLOT;
const I_TOP = 50; // mW/cm2 axis top
const yI = (v) => 230 - (v / I_TOP) * 160; // intensity lane: 0 -> 230, 50 -> 70
const W_TOP = 520; // W axis top
const yW = (w) => 500 - (w / W_TOP) * 220; // watt lane: 0 -> 500, 520 -> 280
const BAR_W = 64;

const squaresPath = (pts) => pts.map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h0.01`).join('');
const LINE_PTS = FAMILY.map((m, i) => `${xi(i).toFixed(1)},${yI(m.mix).toFixed(1)}`).join(' ');
const DOTS_D = squaresPath(FAMILY.map((m, i) => [xi(i), yI(m.mix)]));
const I_GRID = [0, 25, 50];
const W_GRID = [0, 250, 500];

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export const meta = {
  name: 'IntensityFlatline',
  referent:
    'Rated wall input vs measured skin intensity across the whole family: input spans 11.8x (43 to 506 W, PANELS spec) while the Sanwa LP1 mix reading at 30 cm spans only 1.48x (24.88 to 36.92 mW/cm2, the real IRRADIANCE rows). The watt staircase carries an approx one-third target-band cap per our own spec note (the remainder leaves as heat, so the staircase is mostly a heat budget); the punchline, printed in-render, is that extra watts buy treatment area, not brighter skin.',
  selfAssessment:
    'All six plotted pairs come straight from realdata.js (spec watts, measured 30 cm mix rows) and the multiples are plain division shown as derived; the one-third bar caps are declared illustrative and the Zero/One-Plus/beam-angle caveats are printed rather than hidden. Pure in progress via a single clip-front reveal, so a half-revealed bar is sliced, never shown at a false height. NOT seen rendered: six two-line labels under the bars may collide on a narrow stage, and the flat-corridor story leans on comparing a 60-degree Zero against 30-degree heads, which the caveat line owns but a fast reader could still miss.',
};

export default function IntensityFlatline({ progress = 0 }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const clipId = `intf-clip-${uid}`;

  const p = clamp(Number(progress) || 0, 0, 1);
  const front = XL + p * (XR - XL);
  let active = -1;
  FAMILY.forEach((m, i) => { if (xi(i) <= front) active = i; });
  const cur = active >= 0 ? FAMILY[active] : null;

  return (
    <div className="intf">
      <header className="intf-cap" aria-hidden="true">
        <span className="intf-cap-name">Intensity flatline &middot; watts up 11.8&times;, skin intensity &plusmn; flat</span>
        <span>Sanwa LP1 &middot; 660+850 mix &middot; {DIST_CM} cm &middot; six real models</span>
      </header>

      <div
        className="intf-plot"
        role="img"
        aria-label={
          cur
            ? `Family sweep at ${cur.name}: rated input ${cur.w} watts, measured intensity at ${DIST_CM} centimetres ${cur.mix.toFixed(2)} milliwatts per square centimetre. Across the family input spans ${W_SPAN.toFixed(1)} times, intensity only ${I_SPAN.toFixed(2)} times.`
            : `Family sweep not started: scrub to reveal the six panels, input spans ${W_SPAN.toFixed(1)} times while measured intensity at ${DIST_CM} centimetres spans ${I_SPAN.toFixed(2)} times.`
        }
      >
        <svg className="intf-svg" viewBox="0 0 1000 540" preserveAspectRatio="none" focusable="false" aria-hidden="true">
          <defs>
            <clipPath id={clipId}>
              <rect x="0" y="0" width={front.toFixed(1)} height="540" />
            </clipPath>
          </defs>

          {/* intensity lane grid + the measured min/max corridor (context, unclipped) */}
          {I_GRID.map((v) => (
            <line key={`i${v}`} className="intf-grid" x1={XL} y1={yI(v)} x2={XR} y2={yI(v)} vectorEffect="non-scaling-stroke" />
          ))}
          <line className="intf-corridor" x1={XL} y1={yI(I_MAX)} x2={XR} y2={yI(I_MAX)} vectorEffect="non-scaling-stroke" />
          <line className="intf-corridor" x1={XL} y1={yI(I_MIN)} x2={XR} y2={yI(I_MIN)} vectorEffect="non-scaling-stroke" />

          {/* watt lane grid */}
          {W_GRID.map((w) => (
            <line key={`w${w}`} className="intf-grid" x1={XL} y1={yW(w)} x2={XR} y2={yW(w)} vectorEffect="non-scaling-stroke" />
          ))}
          <line className="intf-base" x1={XL} y1={yW(0)} x2={XR} y2={yW(0)} vectorEffect="non-scaling-stroke" />

          {/* ghost outlines: the structure is legible before the front arrives */}
          {FAMILY.map((m, i) => (
            <rect
              key={`g${m.id}`}
              className="intf-ghost"
              x={xi(i) - BAR_W / 2}
              y={yW(m.w)}
              width={BAR_W}
              height={yW(0) - yW(m.w)}
              vectorEffect="non-scaling-stroke"
            />
          ))}

          {/* everything measured/spec fills behind the one clip front */}
          <g clipPath={`url(#${clipId})`}>
            {FAMILY.map((m, i) => (
              <g key={m.id}>
                {/* lower ~2/3 of the input bar: leaves as heat (per spec note) */}
                <rect className="intf-bar-heat" x={xi(i) - BAR_W / 2} y={yW((m.w * 2) / 3)} width={BAR_W} height={yW(0) - yW((m.w * 2) / 3)} />
                {/* top ~1/3 cap: target-band share (illustrative) */}
                <rect className="intf-bar-light" x={xi(i) - BAR_W / 2} y={yW(m.w)} width={BAR_W} height={yW((m.w * 2) / 3) - yW(m.w)} />
              </g>
            ))}
            <polyline className="intf-line" points={LINE_PTS} vectorEffect="non-scaling-stroke" />
            <path className="intf-dot" d={DOTS_D} vectorEffect="non-scaling-stroke" />
          </g>
        </svg>

        {/* lane titles + axis labels (HTML so type never stretches) */}
        <span className="intf-lane" style={{ insetBlockStart: '6%' }}>measured intensity at {DIST_CM} cm &middot; mW/cm&sup2;</span>
        <span className="intf-lane" style={{ insetBlockStart: '46.5%' }}>rated wall input &middot; W &middot; cap &asymp; &#8531; target band, rest heat (illustrative)</span>
        {I_GRID.map((v) => (
          <span key={`il${v}`} className="intf-ylab" style={{ insetBlockStart: `${((yI(v) / 540) * 100).toFixed(1)}%` }}>{v}</span>
        ))}
        {W_GRID.map((w) => (
          <span key={`wl${w}`} className="intf-ylab" style={{ insetBlockStart: `${((yW(w) / 540) * 100).toFixed(1)}%` }}>{w}</span>
        ))}
        <span className="intf-corridor-lab" style={{ insetBlockStart: `${((yI(I_MAX) / 540) * 100).toFixed(1)}%` }}>
          corridor &times;{I_SPAN.toFixed(2)}
        </span>
        {FAMILY.map((m, i) => (
          <span key={`x${m.id}`} className={`intf-xlab${i === active ? ' is-live' : ''}`} style={{ insetInlineStart: `${((xi(i) / 1000) * 100).toFixed(1)}%` }}>
            {m.name}
            <em className="tnum">{m.w} W &middot; {m.beam}&deg;</em>
          </span>
        ))}

        {/* instrument readout, top right */}
        <div className="intf-readout">
          {cur ? (
            <>
              <span className="intf-ro-k">Model</span>
              <span className="intf-ro-v">{cur.name}</span>
              <span className="intf-ro-k">Input (spec)</span>
              <span className="intf-ro-v tnum">{cur.w} <span>W</span></span>
              <span className="intf-ro-k">At {DIST_CM} cm</span>
              <span className="intf-ro-v intf-ro-acc tnum">{cur.mix.toFixed(2)} <span>mW/cm&sup2;</span></span>
              <span className="intf-ro-k">vs Zero (derived)</span>
              <span className="intf-ro-v tnum">&times;{(cur.w / FAMILY[0].w).toFixed(1)} in &middot; &times;{(cur.mix / FAMILY[0].mix).toFixed(2)} out</span>
            </>
          ) : (
            <span className="intf-ro-idle">scrub &rarr; sweeps the family, smallest to largest</span>
          )}
        </div>
      </div>

      <p className="intf-note">
        Across the family the rated input spans &times;{W_SPAN.toFixed(1)} ({W_MIN} &rarr; {W_MAX} W) while the measured {DIST_CM} cm intensity spans &times;{I_SPAN.toFixed(2)} ({I_MIN.toFixed(2)} &rarr; {I_MAX.toFixed(2)} mW/cm&sup2;): extra watts buy treatment area, and per our spec note most of every extra watt leaves as heat. They do not make the light on your skin brighter.
      </p>
      <p className="intf-src">
        Intensity = the real Sanwa LP1 mix (660+850) rows at {DIST_CM} cm in realdata.js. Caveats printed, not hidden: Zero is a single combined-column measurement; One Plus is read at dimmer 100%; Zero and Pentaplex have 60&deg; beams, the rest 30&deg;. Bar caps are the &ldquo;{(PANEL_SPEC_EXPLAIN.power.split('.')[1] || PANEL_SPEC_EXPLAIN.power).trim()}&rdquo; sentence drawn to scale: illustrative, not a measured output.
      </p>
    </div>
  );
}
