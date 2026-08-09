import React from 'react';

/* ApertureCoreLens (lab contract, see src/pages/Lab.jsx):
   The brand mark's inner circle as a hard square lens at z=0: progress dives
   THROUGH the aperture into the negative-z depth. Nested square rings scaled
   by powers of phi slide outward past the viewer as the dive advances, the
   set relighting warm (outer / day) -> cool (inner / night) toward a luminous
   core: cosmos -> inner -> home (the canon z-aperture geometry).

   PURE in progress: ring size is phi^(i - progress*9), color/alpha are closed
   functions of the same value, the scene relights day->night with progress.
   The demo's 0.1 Hz breath and its chromatic refraction fringe are removed
   (the breath was a clock; the fringe snapped per ring index - a pop, not a
   motion). Motion channels: scale (the dive), opacity (arrive/leave fades,
   relight). No rotation anywhere; at the lab auto rate (0.05/s) the apparent
   zoom is ~0.45 ring per second, a phi step over ~2.2 s - slow and even.

   ILLUSTRATIVE geometry: this mechanic claims NO numbers. The only readouts
   are the dive depth in rings (a fact about the drawing itself) and the
   relight phase; the render is labeled illustrative. */

export const meta = {
  name: 'ApertureCoreLens',
  referent:
    'Brand geometry (canon z-aperture): the logo\'s inner circle as a hard z=0 lens the visitor dives through into negative-z depth - phi-nested square rings relighting warm(outer/day) -> cool(inner/night) toward a luminous core, cosmos -> inner -> home. Illustrative geometry; no measurement claimed, and the render says so.',
  selfAssessment:
    'The dive is genuinely pure in progress (ring half-size = 9px * phi^(i - p*9); any p is a coherent still) and dropping the demo\'s breath and per-ring chromatic fringe removed its only clock and its only popping artifact. Doubts: without the breath the core is a static glow and the frame may read flat at rest; the infinite-zoom feel depends on scrub speed the component cannot control; and the day->night relight is self-painted, so on a light page theme the night end sits as a dark block inside the frame.',
};

/* ---------- constants (module scope, static) ---------- */

const S = 640;
const C = S / 2;
const PHI = 1.618033988;
const S0 = 9; // base half-size (px) of the innermost visible ring
const DIVES = 9; // rings travelled over one full progress sweep
const MAXH = S * 0.72; // rings larger than this have left through the frame

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const css = (c, al) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${al})`;

/* brand hues only: orange family (day/warm) and purple family (night/cool) */
const ORANGE = [255, 106, 44];
const PURPLE = [110, 60, 255];
const LAV = [185, 168, 255];
const PEACH = [255, 197, 138];
const COOL_CORE = [239, 233, 255]; // lavender-white, the purple family's light end

/* self-painted relight endpoints (one scene recolored, never two crossfaded) */
const DAY_BG = [237, 232, 242];
const NIGHT_BG = [10, 7, 20];
const DAY_INK = [26, 22, 34];
const NIGHT_INK = [239, 233, 247];
const DAY_DIM = [96, 89, 110];
const NIGHT_DIM = [169, 159, 206];

const ARIA =
  'A dive through the brand aperture: nested square rings scaled by the golden ratio slide past as depth increases, the scene relighting from warm day to cool night around a luminous core.';

export default function ApertureCoreLens({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const t = p * DIVES;

  const bg = mix(DAY_BG, NIGHT_BG, p);
  const ink = css(mix(DAY_INK, NIGHT_INK, p), 1);
  const dim = css(mix(DAY_DIM, NIGHT_DIM, p), 1);

  /* nested rings, deep(small) to near(large); all closed functions of p */
  const rings = [];
  const iLo = Math.ceil(t - 4);
  const iHi = Math.floor(t + 9);
  for (let i = iLo; i <= iHi; i += 1) {
    const half = S0 * Math.pow(PHI, i - t);
    if (half < 2 || half > MAXH) continue;
    const u = clamp01((i - t + 4) / 13); // 0 = deep/inner, 1 = near/outer
    const m = clamp01(u - p * 0.35 + 0.15); // whole set cools as we dive
    const col =
      m < 0.5
        ? mix(PURPLE, LAV, m * 1.2)
        : mix(mix(LAV, PEACH, (m - 0.5) * 2), ORANGE, m - 0.5);
    const alpha =
      0.85 * clamp01((half - 2) / 10) * clamp01((MAXH - half) / (S * 0.3));
    rings.push({ i, half, col, alpha, struts: half > S * 0.2 });
  }

  /* luminous core: cool by night, warm by day; glow only, no hard outline */
  const coreR = 14 + p * 46;
  const glowHalf = coreR * 2.6;
  const c0 = mix(COOL_CORE, PEACH, 1 - p);
  const phase = p < 0.33 ? 'day' : p < 0.66 ? 'dusk' : 'night';

  return (
    <div
      style={{
        inlineSize: '100%',
        maxInlineSize: '34rem',
        marginInline: 'auto',
        border: '1px solid var(--frame)',
      }}
    >
      <svg
        viewBox={`0 0 ${S} ${S}`}
        role="img"
        aria-label={ARIA}
        style={{ display: 'block', inlineSize: '100%', blockSize: 'auto', fontFamily: 'var(--mono)' }}
      >
        <defs>
          <radialGradient id="aclCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={css(c0, 0.95)} />
            <stop offset="35%" stopColor={css(mix(c0, ORANGE, 0.4), 0.4)} />
            <stop offset="100%" stopColor={css(ORANGE, 0)} />
          </radialGradient>
        </defs>

        {/* the one scene, relit in place */}
        <rect x="0" y="0" width={S} height={S} fill={css(bg, 1)} />

        {/* core glow behind the rings (soft square-clipped radial, no outline) */}
        <rect
          x={C - glowHalf}
          y={C - glowHalf}
          width={glowHalf * 2}
          height={glowHalf * 2}
          fill="url(#aclCore)"
        />

        {/* phi-nested square rings: 1px, square, no radius, no rotation */}
        {rings.map((r) => (
          <g key={r.i}>
            <rect
              x={C - r.half}
              y={C - r.half}
              width={r.half * 2}
              height={r.half * 2}
              fill="none"
              stroke={css(r.col, r.alpha.toFixed(3))}
              strokeWidth={1}
            />
            {r.struts && (
              <path
                d={
                  `M ${C - r.half} ${C} H ${C - r.half * 0.62} ` +
                  `M ${C + r.half} ${C} H ${C + r.half * 0.62} ` +
                  `M ${C} ${C - r.half} V ${C - r.half * 0.62} ` +
                  `M ${C} ${C + r.half} V ${C + r.half * 0.62}`
                }
                fill="none"
                stroke={css(r.col, (r.alpha * 0.28).toFixed(3))}
                strokeWidth={1}
              />
            )}
          </g>
        ))}

        {/* readouts: facts about the drawing itself, nothing more */}
        <text x={16} y={26} fontSize={11} fill={dim} style={{ letterSpacing: '0.12em' }}>
          DEPTH
        </text>
        <text x={70} y={26} fontSize={13} fill={ink} style={{ fontVariantNumeric: 'tabular-nums' }}>
          {t.toFixed(2)} / {DIVES} rings
        </text>
        <text x={S - 16} y={26} fontSize={11} fill={dim} textAnchor="end" style={{ letterSpacing: '0.12em' }}>
          RELIGHT {phase.toUpperCase()}
        </text>
        <text x={16} y={S - 16} fontSize={10} fill={dim}>
          phi-nested (1.618) brand geometry - illustrative, no measurement
        </text>
        <text x={S - 16} y={S - 16} fontSize={10} fill={dim} textAnchor="end">
          z = 0 aperture
        </text>
      </svg>
    </div>
  );
}
