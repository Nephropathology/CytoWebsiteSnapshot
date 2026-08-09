import React from 'react';
import { GLASSES } from '../realdata.js';

/* LineworkVernierConverge -- lab mechanic converted from the standalone demo
   scroll-anim-gallery-2026-07-08/linework-vernier-converge.html.

   MECHANIC (unchanged idea): a linework vernier scale slides along a wavelength
   axis and CLOSES on the CytoSleep block edge. A main scale (2 nm divisions) is
   drawn on first; a vernier scale (10 divisions spanning 9 main divisions, so a
   0.2 nm least count) fades in and slides until its zero reaches the target; the
   coincidence hairline sharpens to full as a vernier tick lines up with a main
   tick, and the reading resolves.

   REAL DATA. The destination the vernier hunts is GLASSES.block_nm = 580 nm --
   the MEASURED flat-block edge of the CytoSleep lens (Hopoocolor OHSP-350F). The
   shaded block band (flat to 580) and the warm passband bracket (610-630) are
   GLASSES.block_nm / GLASSES.passband, the real spectral story. The vernier and
   its 0.2 nm least count are an INSTRUMENT METAPHOR for precise reading, declared
   illustrative in-render -- not a claim about spectrometer resolution.

   LAB CONTRACT. Pure function of `progress` (0..1): no clocks, no rAF, no CSS
   animation/transition. The demo's only time term (a slow breath glow on the
   cutoff line) is dropped. Motion channels are draw-on (main axis grows L->R),
   translate (vernier slide) and opacity (fade + coincidence sharpen). No
   rotation, nothing that flashes. Any static progress renders a coherent frame. */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t) => { const u = clamp01(t); return u * u * (3 - 2 * u); };

const W0 = 560; // axis start (nm)
const W1 = 636; // axis end (nm) -- reaches past the 610-630 passband
const VB_W = 1200;
const VB_H = 420;
const X0 = 80;
const X1 = 1120;
const AX_Y = 208; // main scale axis line
const nm2x = (nm) => X0 + ((nm - W0) / (W1 - W0)) * (X1 - X0);

const MAIN_STEP = 2; // main division = 2 nm
const TARGET = GLASSES.block_nm; // 580, the MEASURED block edge
const START = 562; // vernier zero starts here, slides to 580
const VN = 10; // vernier divisions
const VER_SPAN = (VN - 1) * MAIN_STEP; // 18 nm span (9 main divisions)
const VER_STEP = VER_SPAN / VN; // 1.8 nm per vernier division
const LEAST = MAIN_STEP - VER_STEP; // 0.2 nm least count
const PB = GLASSES.passband; // [610, 630]

const VY = AX_Y + 20; // vernier baseline (below the axis)
const BAND_T = 66;
const BAND_B = 288;

// main-scale ticks, precomputed at module scope (static geometry)
const MAIN_TICKS = [];
for (let l = Math.ceil(W0 / MAIN_STEP) * MAIN_STEP; l <= W1; l += MAIN_STEP) {
  MAIN_TICKS.push({ nm: l, x: nm2x(l), major: l % 10 === 0 });
}

// vernier state at a given zero-wavelength: tick geometry + resolved reading
function placeVernier(lamZero) {
  const ticks = [];
  let best = 1e9;
  let bestI = 0;
  let bestX = nm2x(lamZero);
  for (let i = 0; i <= VN; i += 1) {
    const vnm = lamZero + i * VER_STEP;
    const x = nm2x(vnm);
    const major = i % 5 === 0;
    ticks.push({ i, x, major, label: major ? (i * 2 / 10).toFixed(1) : null });
    const nearMain = Math.round(vnm / MAIN_STEP) * MAIN_STEP;
    const res = Math.abs(vnm - nearMain);
    if (res < best) { best = res; bestI = i; bestX = x; }
  }
  const mainBelow = Math.floor(lamZero / MAIN_STEP) * MAIN_STEP;
  const reading = mainBelow + bestI * LEAST;
  const coinOpacity = clamp01(1 - best / 0.35); // sharpens as alignment nears
  return { ticks, reading, bestX, coinOpacity };
}

export const meta = {
  name: 'LineworkVernierConverge',
  referent:
    'Reading the CytoSleep block edge with a vernier: a linework caliper scale slides down a wavelength axis and closes on GLASSES.block_nm (580 nm, the MEASURED flat-block edge, Hopoocolor OHSP-350F), the coincidence tick lighting as it aligns. The shaded block band (flat to 580) and warm passband bracket (610-630) are the real GLASSES numbers. The vernier / 0.2 nm least count is an instrument metaphor for precise reading, labelled illustrative in-render -- not a spectrometer-resolution claim.',
  selfAssessment:
    'Converted from the demo and verified by reading the code, not by a shot: pure in progress (the demo\'s only clock, a breath glow, is removed), and every phase is a coherent static frame -- main scale draws on over 0..0.35, vernier fades in 0.30..0.50, the zero slides START->580 over 0.42..1, and at p=1 vernier tick 0 sits exactly on 580 so the readout resolves to 580.0 nm with the coincidence hairline at full. Honest doubts I could not see myself: the vernier sub-ticks are dense and may read busy at stage size, and the 0.2 nm least-count framing could be misread as a measured precision despite the in-render "illustrative instrument" label; the load-bearing real value is only the 580 nm destination.',
};

export default function LineworkVernierConverge({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const gA = smooth(clamp01(p / 0.35)); // main scale draw-on
  const gB = smooth(clamp01((p - 0.30) / 0.20)); // vernier fade-in
  const gC = smooth(clamp01((p - 0.42) / 0.58)); // converge

  const lamZero = START + (TARGET - START) * gC;
  const { ticks, reading, bestX, coinOpacity } = placeVernier(lamZero);
  const axisX2 = X0 + (X1 - X0) * gA; // axis grows left-to-right
  const cutX = nm2x(TARGET);
  const vBeamX1 = nm2x(lamZero) - 8;
  const vBeamX2 = nm2x(lamZero + VER_SPAN) + 8;
  const coinShown = gB * coinOpacity;

  return (
    <div
      style={{
        inlineSize: '100%',
        maxInlineSize: '46rem',
        marginInline: 'auto',
        paddingInline: 'var(--cds-spacing-03)',
      }}
    >
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`A vernier scale slides along a wavelength axis and closes on the CytoSleep block edge at 580 nanometres, reading ${reading.toFixed(1)} nanometres.`}
        style={{ display: 'block', inlineSize: '100%', blockSize: 'auto', fontFamily: 'var(--mono)' }}
      >
        {/* real spectral bands: block flat to 580 (purple), passband 610-630 (orange) */}
        <rect
          x={nm2x(W0)} y={BAND_T} width={nm2x(TARGET) - nm2x(W0)} height={BAND_B - BAND_T}
          fill="var(--purple)" opacity={(0.1 * gA).toFixed(3)}
        />
        <rect
          x={nm2x(PB[0])} y={BAND_T} width={nm2x(PB[1]) - nm2x(PB[0])} height={BAND_B - BAND_T}
          fill="var(--orange)" opacity={(0.1 * gA).toFixed(3)}
        />

        {/* main scale: axis drawn on L->R, ticks + major labels revealed with a slight stagger */}
        <line x1={X0} y1={AX_Y} x2={axisX2} y2={AX_Y} stroke="var(--txt-dim)" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
        {MAIN_TICKS.map((t) => {
          const frac = (t.nm - W0) / (W1 - W0);
          const rev = clamp01((gA - frac * 0.55) / 0.45);
          if (rev <= 0.01) return null;
          return (
            <g key={t.nm} opacity={rev.toFixed(3)}>
              <line
                x1={t.x} y1={AX_Y} x2={t.x} y2={AX_Y - (t.major ? 26 : 14)}
                stroke="var(--txt-dim)" strokeWidth={1} vectorEffect="non-scaling-stroke"
              />
              {t.major && (
                <text x={t.x} y={AX_Y - 34} fontSize={13} textAnchor="middle" fill="var(--txt-dim)">
                  {t.nm}
                </text>
              )}
            </g>
          );
        })}

        {/* the block-edge reference the vernier hunts (real 580 nm), dashed */}
        <line
          x1={cutX} y1={BAND_T - 4} x2={cutX} y2={VY + 52}
          stroke="var(--orange)" strokeWidth={1.4} strokeDasharray="2 5"
          opacity={(0.5 * gA).toFixed(3)} vectorEffect="non-scaling-stroke"
        />

        {/* vernier assembly (fades in with gB) */}
        <g opacity={gB.toFixed(3)}>
          <line x1={vBeamX1} y1={VY + 42} x2={vBeamX2} y2={VY + 42} stroke="var(--purple)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
          {ticks.map((t) => (
            <g key={t.i}>
              <line
                x1={t.x} y1={VY} x2={t.x} y2={VY + (t.major ? 42 : 28)}
                stroke="var(--purple)" strokeWidth={1} vectorEffect="non-scaling-stroke"
              />
              {t.label != null && (
                <text x={t.x} y={VY + 58} fontSize={12} textAnchor="middle" fill="var(--txt-dim)">
                  {t.label}
                </text>
              )}
            </g>
          ))}
          {/* vernier-zero index handle (square), the sliding pointer */}
          <rect x={nm2x(lamZero) - 4} y={VY - 9} width={8} height={8} fill="var(--purple)" stroke="var(--frame)" strokeWidth={1} />
        </g>

        {/* coincidence hairline: brightens as a vernier tick lines up with a main tick */}
        {coinShown > 0.01 && (
          <line x1={bestX} y1={AX_Y - 30} x2={bestX} y2={VY + 42} stroke="var(--purple)" strokeWidth={2.4} opacity={coinShown.toFixed(3)} />
        )}

        {/* reading readout */}
        <text x={X0} y={350} fontSize={12} fill="var(--txt-dim)" style={{ letterSpacing: '0.1em' }}>
          &#955;<tspan dy="3" fontSize={9}>cut</tspan><tspan dy="-3"> </tspan>
        </text>
        <text x={X0 + 60} y={351} fontSize={26} fill="var(--purple)" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {reading.toFixed(1)}
        </text>
        <text x={X0 + 168} y={351} fontSize={13} fill="var(--txt-dim)">nm</text>
        <text x={X1} y={343} fontSize={10} textAnchor="end" fill="var(--txt-dim)">
          destination 580 nm = GLASSES.block_nm (measured)
        </text>
        <text x={X1} y={359} fontSize={10} textAnchor="end" fill="var(--txt-dim)">
          vernier least count 0.2 nm -- illustrative instrument
        </text>

        {/* captions */}
        <text x={X0} y={398} fontSize={10} fill="var(--txt-dim)" opacity={0.9}>
          block flat to 580 nm (purple) &#183; passes 610-630 nm (warm)
        </text>
        <text x={X1} y={398} fontSize={10} textAnchor="end" fill="var(--txt-dim)" opacity={0.9}>
          Hopoocolor OHSP-350F
        </text>
      </svg>
    </div>
  );
}
