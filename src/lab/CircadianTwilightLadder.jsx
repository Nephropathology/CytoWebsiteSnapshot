import React, { useEffect, useId, useRef, useState } from 'react';
import './CircadianTwilightLadder.scss';

/* LAB CONTRACT (src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1); no internal clocks, no rAF, no CSS animation.
   (The ResizeObserver below is layout responsiveness, not animation: every
   frame is still a pure function of progress at a given container width.)

   CircadianTwilightLadder: the REAL, named twilight bands, defined by the
   sun's depression angle below the horizon: Horizon 0 deg, Civil -6 deg,
   Nautical -12 deg, Astronomical -18 deg, then Night. progress lowers the
   sun from +50 deg to -20 deg; the sky relights one continuous in-place
   gradient (never a crossfade of images), the square stars wake after dusk,
   and the elevation ladder at left is the instrument scale with the band
   the sun currently occupies highlighted.

   Codex deep-responsive audit 2026-07-21, finding 1 (HIGH): the landscape
   1000x640 drawing was clipped to roughly its left half on tablet/phone
   (the fixed-height pmech frame transferred a 765px width through
   aspect-ratio into a 309px column with overflow hidden). The fix is a real
   COMPACT PORTRAIT layout (620x720) that re-authors the scene for narrow
   containers - full-width readout chip on top, larger annotation glyphs -
   rather than scaling the desktop drawing down to unreadable label sizes.
   The in-SVG footnote moved into the article's pmech caption (ContentPage)
   so it stays a readable text size at every width.

   Deliberate deviations from the source demo (scroll-anim-gallery-2026-07-08/
   circadian-twilight-ladder.html):
   - the 0.1 Hz sun breath and per-star twinkle are dropped (no clocks);
     every frame is a coherent still.
   - the demo's periwinkle/peach sky keyframes are re-pinned to the sanctioned
     canon palette (day bg/orange family up top, purple-family indigos below
     the horizon thresholds); no colors outside the two brand families plus
     the canon neutrals. */

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const lerpC = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const toRgb = (c) => `rgb(${c.map((v) => Math.round(v)).join(',')})`;
const mixHex = (a, b, t) => toRgb(lerpC(hx(a), hx(b), t));

const E_TOP = 50;
const E_BOT = -20;
const DEG = 7.2; // y units per degree of elevation

/* two authored layouts, not one scaled drawing: rendered glyph size is
   (font units x containerWidth / viewBox width), so the compact layout uses
   a narrower viewBox and larger units to stay legible in a ~310px column */
const LAYOUTS = {
  wide: {
    W: 1000, H: 640, HORIZON: 460, SCALE_X: 120, bandW: 180,
    labelF: 17, tickF: 15, labelDX: 28, tickDX: 22,
    starX: (x) => x, starY: (y) => y,
    sunX: (t) => 560 + 120 * t,
    /* Codex audit 2026-07-22 L2 (corrected after the GPT-5.5 sanity pass: 13
       units still rendered ~11px because the ladder column caps at ~848px
       against the 1000-unit viewBox). 15 units = 12.7px at the cap; tracking
       drops to 0.06em at the call site so the line still fits the chip. */
    chip: { x: 656, y: 36, w: 306, h: 100, ax: 948, labelY: 60, phaseY: 86, degY: 124, labelF: 15, phaseF: 15, degF: 34 },
    marker: 11,
  },
  compact: {
    W: 620, H: 720, HORIZON: 540, SCALE_X: 84, bandW: 150,
    labelF: 24, tickF: 20, labelDX: 26, tickDX: 20,
    starX: (x) => Math.round(x * 0.62), starY: (y) => 160 + y,
    sunX: (t) => 310 + 150 * t,
    /* same floor for the compact chip: 20 units rendered ~9.4px in a ~292px
       phone column (292/620); 26 units clears 12px */
    chip: { x: 16, y: 16, w: 588, h: 112, ax: 588, labelY: 44, phaseY: 72, degY: 104, labelF: 26, phaseF: 26, degF: 42 },
    marker: 14,
  },
};

/* sky keyframes [elevation, topColor, horizonColor]: one continuous relight,
   canon palette only (day bg + orange family above, purple family below) */
const SKY = [
  [50, '#f3ecea', '#ffc9a8'],
  [10, '#e8ddea', '#ff8a3c'],
  [0, '#4a3f6e', '#ff6a2c'],
  [-6, '#241a44', '#b23200'],
  [-12, '#171225', '#4a3f6e'],
  [-18, '#0c0716', '#241a44'],
  [-20, '#0c0716', '#171225'],
];
function skyRGB(e, idx) {
  if (e >= SKY[0][0]) return hx(SKY[0][idx]);
  for (let i = 0; i < SKY.length - 1; i += 1) {
    const e0 = SKY[i][0];
    const e1 = SKY[i + 1][0];
    if (e <= e0 && e >= e1) {
      const t = (e0 - e) / (e0 - e1);
      return lerpC(hx(SKY[i][idx]), hx(SKY[i + 1][idx]), t);
    }
  }
  return hx(SKY[SKY.length - 1][idx]);
}

/* square stars = LEDs (scenery, not data); fixed seed positions, no twinkle */
const STARS = [
  [70, 60], [150, 120], [240, 45], [330, 150], [120, 210], [430, 90], [520, 180],
  [610, 55], [700, 130], [790, 80], [880, 160], [950, 40], [200, 300], [380, 260],
  [560, 320], [740, 250], [900, 290], [60, 340], [480, 40], [660, 300], [820, 210],
  [290, 90], [410, 190], [610, 240],
];

/* the real depression-angle thresholds */
const THRESH = [
  [0, 'HORIZON 0°'],
  [-6, 'CIVIL −6°'],
  [-12, 'NAUTICAL −12°'],
  [-18, 'ASTRONOMICAL −18°'],
];
const BANDS = [[50, 0], [0, -6], [-6, -12], [-12, -18], [-18, -20]];

function phaseFor(e) {
  if (e >= 6) return 'DAYLIGHT';
  if (e >= 0) return 'GOLDEN HOUR';
  if (e >= -6) return 'CIVIL TWILIGHT';
  if (e >= -12) return 'NAUTICAL TWILIGHT';
  if (e >= -18) return 'ASTRONOMICAL TWILIGHT';
  return 'NIGHT';
}

const monoS = (size, extra) => ({ fontFamily: 'var(--mono)', fontSize: size, ...extra });

export const meta = {
  name: 'CircadianTwilightLadder',
  referent:
    'The real named twilight bands, defined by the sun’s depression angle below the horizon: Civil −6°, Nautical −12°, Astronomical −18° (standard astronomical definitions, stated as such in-render). Progress lowers the sun from +50° to −20°; each threshold relights the sky one band deeper along the brand day-orange to night-purple axis and wakes the square stars: the evening descent the whole circadian product story lives on.',
  selfAssessment:
    'Pure in progress by construction (one in-place sky gradient, translate-only sun, opacity-only stars; the demo’s breath and twinkle clocks are deliberately gone) and the thresholds are the true depression-angle definitions, with elevation labeled as the scrub input rather than a measurement. Unrendered doubts: the ladder text rides a computed dark-to-light lerp and will sit at low contrast for a moment around +4° while the sky crosses it, and the re-pinned canon sky may read more austere than the demo’s periwinkle dusk.',
};

export default function CircadianTwilightLadder({ progress = 0 }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const skyId = `ctl-sky-${uid}`;
  const boxRef = useRef(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => setCompact(el.getBoundingClientRect().width < 560);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const L = compact ? LAYOUTS.compact : LAYOUTS.wide;
  const yAt = (ev) => L.HORIZON - ev * DEG;

  const p = clamp01(Number(progress) || 0);
  const e = E_TOP + (E_BOT - E_TOP) * p;

  const topC = skyRGB(e, 1);
  const horC = skyRGB(e, 2);
  const top = toRgb(topC);
  const hor = toRgb(horC);
  const mid = toRgb(lerpC(topC, horC, 0.55));

  const night = clamp01((-e - 2) / 16); // stars wake civil onward, full by astro
  const groundT = clamp01((8 - e) / 20);
  const textT = clamp01((8 - e) / 8); // dark text on day sky -> light text on night sky
  const lc = mixHex('#443640', '#c6bedd', textT);

  const sunY = yAt(e);
  const arcX = L.sunX(clamp01((50 - e) / 70));
  const sunFill = e > 0 ? mixHex('#ffcf9a', '#ff8a3c', clamp01((10 - e) / 10)) : mixHex('#ff6a2c', '#8a5a3a', clamp01(-e / 8));
  const sunOp = e < -4 ? clamp01((e + 12) / 8) : 1;

  const chipFill = mixHex('#ffffff', '#171225', textT);
  const C = L.chip;

  return (
    <div className={'ctladder' + (compact ? ' ctladder--compact' : '')} ref={boxRef} style={{ aspectRatio: `${L.W} / ${L.H}` }}>
      <svg
        className="ctladder-svg"
        viewBox={`0 0 ${L.W} ${L.H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`Sun at ${e.toFixed(1)} degrees elevation: ${phaseFor(e).toLowerCase()}. The ladder marks the real twilight thresholds at 0, minus 6, minus 12 and minus 18 degrees.`}
      >
        <defs>
          <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={top} />
            <stop offset="0.62" stopColor={mid} />
            <stop offset="1" stopColor={hor} />
          </linearGradient>
        </defs>

        {/* sky: one continuous in-place relight */}
        <rect x="0" y="0" width={L.W} height={L.HORIZON} fill={`url(#${skyId})`} />

        {/* square stars, opacity = nightness only */}
        <g opacity={night.toFixed(3)}>
          {STARS.map(([sx, sy]) => (
            <rect key={`${sx}-${sy}`} x={L.starX(sx)} y={L.starY(sy)} width="5" height="5" fill="#c9b9ff" opacity="0.85" />
          ))}
        </g>

        {/* #30: the sun is a round warm DISC with a soft glow (not a cube), on a
            translate-only descent. Two faint concentric halos + a light rim. */}
        <g opacity={sunOp.toFixed(3)}>
          <circle cx={arcX.toFixed(1)} cy={sunY.toFixed(1)} r="40" fill={sunFill} opacity="0.2" />
          <circle cx={arcX.toFixed(1)} cy={sunY.toFixed(1)} r="30" fill={sunFill} opacity="0.38" />
          <circle cx={arcX.toFixed(1)} cy={sunY.toFixed(1)} r="21" fill={sunFill} />
          <circle cx={arcX.toFixed(1)} cy={sunY.toFixed(1)} r="21" fill="none" stroke="#ffcf9a" strokeWidth="1" opacity="0.5" vectorEffect="non-scaling-stroke" />
        </g>

        {/* ground occludes the set sun; darkens as night comes */}
        <rect x="0" y={L.HORIZON} width={L.W} height={L.H - L.HORIZON} fill={mixHex('#e7dedb', '#0c0716', groundT)} />
        <line x1="0" y1={L.HORIZON} x2={L.W} y2={L.HORIZON} stroke={mixHex('#8a736b', '#c9b9ff', textT)} strokeWidth="1" strokeOpacity="0.8" vectorEffect="non-scaling-stroke" />

        {/* elevation ladder: the instrument scale */}
        <line x1={L.SCALE_X} y1={yAt(E_TOP)} x2={L.SCALE_X} y2={yAt(E_BOT)} stroke={lc} strokeWidth="1" strokeOpacity="0.7" vectorEffect="non-scaling-stroke" />
        {BANDS.map(([hi, lo]) => {
          const inside = e <= hi && e >= lo;
          return (
            <rect
              key={`${hi}-${lo}`}
              x={L.SCALE_X}
              y={yAt(hi)}
              width={L.bandW}
              height={(yAt(lo) - yAt(hi)).toFixed(1)}
              fill="#b9a8ff"
              fillOpacity={inside ? 0.16 : 0}
            />
          );
        })}
        {THRESH.map(([te, label]) => (
          <g key={te}>
            <line
              x1={L.SCALE_X}
              y1={yAt(te)}
              x2={L.SCALE_X + (te === 0 ? L.bandW : 20)}
              y2={yAt(te)}
              stroke={lc}
              strokeWidth="1"
              strokeOpacity={te === 0 ? 0.55 : 0.7}
              strokeDasharray={te === 0 ? undefined : '3 3'}
              vectorEffect="non-scaling-stroke"
            />
            <text x={L.SCALE_X + L.labelDX} y={yAt(te) + L.labelF * 0.34} fill={lc} style={monoS(L.labelF)}>{label}</text>
          </g>
        ))}
        {[30, 50].map((te) => (
          <g key={te}>
            <line x1={L.SCALE_X} y1={yAt(te)} x2={L.SCALE_X + 14} y2={yAt(te)} stroke={lc} strokeWidth="1" strokeOpacity="0.5" vectorEffect="non-scaling-stroke" />
            <text x={L.SCALE_X + L.tickDX} y={yAt(te) + L.tickF * 0.34} fill={lc} opacity="0.7" style={monoS(L.tickF)}>+{te}&deg;</text>
          </g>
        ))}
        {/* marker square riding the scale at the current elevation */}
        <rect x={L.SCALE_X - L.marker / 2} y={(yAt(e) - L.marker / 2).toFixed(1)} width={L.marker} height={L.marker} fill="#ff6a2c" />

        {/* readout chip (self-contrasting: chip and text lerp in opposition);
            compact: a full-width bar above the scene instead of a floating card */}
        <rect x={C.x} y={C.y} width={C.w} height={C.h} fill={chipFill} fillOpacity="0.85" stroke={lc} strokeOpacity="0.4" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <text x={C.ax} y={C.labelY} textAnchor="end" fill={lc} opacity="0.75" style={monoS(C.labelF, { letterSpacing: '0.06em' })}>SUN ELEVATION (model input)</text>
        <text x={C.ax} y={C.phaseY} textAnchor="end" fill={lc} style={monoS(C.phaseF, { letterSpacing: '0.12em' })}>{phaseFor(e)}</text>
        <text x={C.ax} y={C.degY} textAnchor="end" fill={lc} style={monoS(C.degF)}>{e >= 0 ? '+' : ''}{e.toFixed(1)}&deg;</text>
      </svg>
    </div>
  );
}
