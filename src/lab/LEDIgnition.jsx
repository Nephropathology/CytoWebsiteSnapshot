import React from 'react';
import { PANELS } from '../realdata.js';

/* LEDIgnition (lab mechanic, overnight 2026-07-07)

   Referent: the CytoLED One panel head powering on. The LED count (70) is the
   REAL spec, imported from PANELS in realdata.js, never hard-coded. The face
   layout is read off the real product photo (One/originals/OneImage2.jpg):
   a near-square 7 x 10 grid in which visible 660 nm dies and near-invisible
   850 nm dies alternate in a checkerboard. 660 nm renders in brand orange;
   850 nm is near-invisible in reality, so it renders in the brand purple the
   site already uses as the false colour for the NIR series in every chart.

   Wiring order: a plausible two-column zigzag string. The string starts top
   left, runs DOWN column 0, hairpins, runs UP column 1, down column 2, up
   column 3, and so on; each zigzag cycle spans two columns, and the seventh
   column is the final down run. Plausible serpentine routing, not a measured
   wiring diagram; declared as such in the meta and the self-assessment.

   Motion contract: pure function of progress. No clocks, no rAF, no CSS
   animations, no transitions. Ignition per LED is opacity + scale from 0.6 to
   1, eased with a smoothstep over a two-slot window, so at any scrub speed the
   TOTAL luminance is (near) linear in progress: no flash, no snap. Channels
   used: opacity + scale only. Any progress value renders a coherent still. */

const ONE = PANELS.find((p) => p.id === 'one');
const N = ONE.leds; // 70, the real count
const COLS = 7;
const ROWS = N / COLS; // 10
const WINDOW = 2; // ignition crossfade width, in wire slots

/* wire order of cell (row, col): serpentine down even columns, up odd ones */
function wireIndex(row, col) {
  return col % 2 === 0 ? col * ROWS + row : col * ROWS + (ROWS - 1 - row);
}

const smoothstep = (x) => x * x * (3 - 2 * x);
const clamp01 = (x) => Math.min(1, Math.max(0, x));

const ORANGE = 'var(--orange, #ff6a2c)'; // 660 nm
const PURPLE = 'var(--purple, #6e3cff)'; // 850 nm, brand NIR false colour

const S = {
  root: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 'var(--cds-spacing-06)',
    margin: '0 auto',
  },
  housing: {
    border: '1px solid var(--frame)',
    background: 'var(--cds-layer-02)',
    padding: 'var(--cds-spacing-04)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: `repeat(${COLS}, 18px)`,
    gridAutoRows: '18px',
    gap: 'var(--cds-spacing-02)',
  },
  seat: {
    position: 'relative',
    border: '1px solid var(--frame)',
  },
  die: {
    position: 'absolute',
    inset: '2px',
  },
  panelReadout: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--cds-spacing-03)',
    maxInlineSize: '15rem',
  },
  k: {
    color: 'var(--txt-dim)',
    fontFamily: 'var(--mono)',
    fontSize: '0.75rem',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
  v: {
    fontFamily: 'var(--mono)',
    fontSize: '0.8125rem',
    fontVariantNumeric: 'tabular-nums',
  },
  legendRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--cds-spacing-03)',
    fontFamily: 'var(--mono)',
    fontSize: '0.75rem',
    color: 'var(--txt-dim)',
  },
  swatch: {
    inlineSize: '10px',
    blockSize: '10px',
    border: '1px solid var(--frame)',
    flex: 'none',
  },
};

export const meta = {
  name: 'LEDIgnition',
  referent:
    'The CytoLED One panel head powering on: its real 70 LED count (PANELS in realdata.js), the 7 x 10 face and alternating 660 / 850 nm checkerboard read off the real product photo, igniting one by one along a plausible two-column zigzag wiring string (down one column, up the next). 850 nm is near-invisible in reality and renders in the brand NIR purple used by every chart on the site.',
  selfAssessment:
    'Wavefront order and the linear no-flash luminance ramp are correct by construction (per-LED opacity+scale 0.6 to 1, smoothstep over a 2-slot window, sum linear in progress) and it renders a coherent still at any progress; verified by build and reasoning only, not by screenshot, and the exact wiring path is plausible serpentine routing, not a documented diagram.',
};

export default function LEDIgnition({ progress = 0 }) {
  // wire-front position: at progress 0 nothing is lit, at 1 the last LED is full
  const t = clamp01(progress) * (N - 1 + WINDOW);

  let litSum = 0;
  const cells = [];
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const w = wireIndex(row, col);
      const k = smoothstep(clamp01((t - w) / WINDOW));
      litSum += k;
      const is660 = (row + col) % 2 === 0;
      const color = is660 ? ORANGE : PURPLE;
      const level = 0.6 + 0.4 * k; // the spec'd 0.6 -> 1 ramp, opacity AND scale
      cells.push(
        <div key={w} style={S.seat} aria-hidden="true">
          <div
            style={{
              ...S.die,
              background: color,
              opacity: level.toFixed(3),
              transform: `scale(${level.toFixed(3)})`,
              boxShadow: `0 0 ${(6 * k).toFixed(1)}px color-mix(in srgb, ${color} ${Math.round(40 * k)}%, transparent)`,
            }}
          />
        </div>,
      );
    }
  }

  const litLabel = litSum.toFixed(1);
  const stringPos = Math.min(N, Math.floor(t) + 1);

  return (
    <div style={S.root}>
      <div
        style={S.housing}
        role="img"
        aria-label={`CytoLED One LED grid, ${Math.round(litSum)} of ${N} LEDs lit`}
      >
        <div style={S.grid}>{cells}</div>
      </div>
      <div style={S.panelReadout}>
        <p style={S.k}>{ONE.name} head, {N} LEDs</p>
        <p style={S.v}>lit {litLabel} / {N}</p>
        <p style={S.v}>string position {stringPos} / {N}</p>
        <p style={S.legendRow}>
          <span style={{ ...S.swatch, background: ORANGE }} /> 660 nm red
        </p>
        <p style={S.legendRow}>
          <span style={{ ...S.swatch, background: PURPLE }} /> 850 nm NIR, false colour
        </p>
      </div>
    </div>
  );
}
