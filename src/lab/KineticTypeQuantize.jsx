import React from 'react';
import './KineticTypeQuantize.scss';

/* LAB CONTRACT (src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1); no internal clocks, no rAF, no CSS animation.

   MECHANIC (rebuilt from scroll-anim-gallery kinetic-type-quantize.html):
   the brand's analog-to-quantized geometry made typographic. The word LIGHT
   rides a continuous sine baseline in serif italic; as progress runs, the
   baseline quantizes into hard steps, the glyphs crossfade serif -> mono,
   square LED cells ignite at each letter, and the purple-to-orange analog
   spectrum collapses to LED orange. Wave -> particle, analog -> quantized.
   CONCEPTUAL brand geometry, no numeric claims (stated in-render); the demo's
   breath term (its only clock) is removed, everything is closed-form in p. */

const WORD = 'LIGHT';
const N = WORD.length;
const W = 1000;
const H = 520;
const CX = 500;
const CY = 240;
const GAP0 = 150; // wide analog spacing
const GAP1 = 104; // tight LED grid spacing
const AMP0 = 120; // sine baseline amplitude at p=0
const SEG = 8; // baseline samples between letters
const LED_MAX = 16; // LED cell size at p=1
const PR = [110, 60, 255]; // #6e3cff analog purple
const OG = [255, 106, 44]; // #ff6a2c LED orange

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, t) => {
  const x = clamp01((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};

/* analog purple -> orange spectrum across the word; collapses to orange with p */
function glyphColor(i, p) {
  const t = N > 1 ? i / (N - 1) : 0;
  const c = PR.map((v, k) => Math.round(lerp(lerp(v, OG[k], t), OG[k], p)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export const meta = {
  name: 'KineticTypeQuantize',
  referent:
    'The brand geometry of the mark itself, the continuous arc dissolving into discrete dots (analog light -> quantized LED), played typographically: a serif italic LIGHT on a continuous sine baseline steps into a hard mono grid of square LED cells as the baseline quantizes and the purple analog spectrum collapses to LED orange. Conceptual, no numeric claims, and labeled conceptual in-render.',
  selfAssessment:
    'Pure in progress (the demo breath term, its only clock, is removed; positions, quantization step, crossfade and LED size are all closed-form in p) and distinct from DotfieldCoalesce, which anneals the literal mark, not type. Doubts, judged without a screenshot: the two crossfading captions overlap at mid-scrub exactly as the demo did and will read muddy for a moment, and the serif half depends on IBM Plex Serif actually loading, otherwise Georgia flattens its voice.',
};

export default function KineticTypeQuantize({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const gap = lerp(GAP0, GAP1, p);
  const amp = AMP0 * (1 - smooth(0.15, 0.95, p)); // wave flattens
  const q = lerp(2, 46, smooth(0.2, 1, p)); // quantization step grows
  const cross = smooth(0.35, 0.65, p); // serif -> mono
  const sz = LED_MAX * smooth(0.4, 1, p); // LED cells emerge
  const quant = (y) => Math.round(y / q) * q;

  const pts = [];
  for (let i = 0; i < N; i += 1) {
    const fx = N > 1 ? i / (N - 1) : 0.5;
    pts.push({
      x: CX + (i - (N - 1) / 2) * gap,
      y: CY + quant(amp * Math.sin(fx * Math.PI * 2.2)),
      c: glyphColor(i, p),
    });
  }

  /* baseline path through the letter points (wave -> stepped flat) */
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  const steps = (N - 1) * SEG;
  for (let s = 1; s <= steps; s += 1) {
    const t = s / steps;
    const x = lerp(pts[0].x, pts[N - 1].x, t);
    const y = CY + quant(amp * Math.sin(t * Math.PI * 2.2));
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }

  return (
    <div
      className="ktq"
      role="img"
      aria-label={`The word LIGHT, ${Math.round(cross * 100)} percent quantized from analog wave to LED grid`}
    >
      <header className="ktq-cap" aria-hidden="true">
        <span className="ktq-cap-name">Quantize &middot; analog wave &rarr; LED grid</span>
        <span>conceptual brand geometry &middot; no data claims</span>
      </header>
      <svg
        className="ktq-svg"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        focusable="false"
      >
        <path
          className="ktq-wave"
          d={d}
          vectorEffect="non-scaling-stroke"
          style={{ opacity: (0.9 * (1 - cross)).toFixed(3) }}
        />
        {pts.map((pt, i) => (
          <g key={WORD[i] + i}>
            <rect
              className="ktq-led"
              x={(pt.x - sz / 2).toFixed(1)}
              y={(pt.y - sz / 2).toFixed(1)}
              width={sz.toFixed(1)}
              height={sz.toFixed(1)}
              style={{ opacity: cross.toFixed(3) }}
            />
            <text
              className="ktq-serif"
              x={pt.x.toFixed(1)}
              y={pt.y.toFixed(1)}
              fill={pt.c}
              style={{ opacity: (1 - cross).toFixed(3) }}
            >
              {WORD[i]}
            </text>
            <text
              className="ktq-mono"
              x={pt.x.toFixed(1)}
              y={pt.y.toFixed(1)}
              fill={pt.c}
              style={{ opacity: cross.toFixed(3) }}
            >
              {WORD[i]}
            </text>
          </g>
        ))}
        <text
          className="ktq-lbl"
          x={CX}
          y={CY + 215}
          style={{ opacity: (1 - cross).toFixed(3) }}
        >
          ANALOG &middot; WAVE
        </text>
        <text className="ktq-lbl" x={CX} y={CY + 215} style={{ opacity: cross.toFixed(3) }}>
          QUANTIZED &middot; LED
        </text>
      </svg>
    </div>
  );
}
