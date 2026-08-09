import React from 'react';
import { PANELS } from '../realdata.js';
import './TerminatorSweep.scss';

/* LAB CONTRACT (see src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1); no internal clocks, no rAF, no CSS animations.

   TerminatorSweep: dawn itself. A vertical day/night terminator line sweeps
   across one scene; everything LEFT of the line is relit to the day palette
   (white/grey ground, orange leading), everything RIGHT of it is still night
   (dark ground, purple leading). The relight is a per-material color lerp:
   six shared userSpaceOnUse gradients (sky, ground, slab, edge, horizon, text)
   each hold one day color and one night color and lerp between them across a
   single narrow twilight band whose position is the ONLY thing progress moves.
   One scene recolored in place, never two images crossfaded. */

const W = 1000;
const H = 420;
const HORIZON = 290;
const BAND = 0.06; // twilight half-width, as a fraction of scene width
const SLAB_W = 64;
const LED_SCALE = 0.48; // height units per LED; heights stay exactly proportional

const clamp01 = (v) => Math.min(1, Math.max(0, v));

/* day -> night color pairs per scene material, straight from the canon themes
   in index.scss (day bg/surface/txt-dim + orange family; night bg/surface/
   txt-dim + purple family). No colors outside the two brand palettes. */
const MATERIALS = [
  { id: 'tsw-sky', day: '#f3ecea', night: '#0c0716' },
  { id: 'tsw-ground', day: '#e7dedb', night: '#171225' },
  { id: 'tsw-slab', day: '#ff6a2c', night: '#241a44' },
  { id: 'tsw-edge', day: '#b23200', night: '#9a78ff' },
  { id: 'tsw-horizon', day: '#8a736b', night: '#4a3f6e' },
  { id: 'tsw-text', day: '#443640', night: '#c6bedd' },
];

/* The scene the line crosses is the REAL lineup: six slabs whose heights are
   exactly proportional to each model's LED count (35..350, realdata.js). The
   Zero really is that small next to the Pentaplex; that is the point. */
const SLABS = PANELS.map((m, i) => {
  const cx = ((i + 0.5) * W) / PANELS.length;
  const h = Math.round(m.leds * LED_SCALE);
  return { id: m.id, label: m.name.toUpperCase(), cx, x: cx - SLAB_W / 2, y: HORIZON - h, h };
});

/* Night-sky texture: a few 3x3 SQUARES (square law, even for stars). Each
   star's opacity is a pure function of its position vs the twilight band,
   so the day side simply has no stars. Positions are scenery, not data. */
const STARS = [
  [0.07, 0.14], [0.18, 0.36], [0.31, 0.1], [0.44, 0.27], [0.57, 0.16],
  [0.66, 0.4], [0.79, 0.09], [0.88, 0.3], [0.96, 0.18],
];

const monoStyle = { fontFamily: 'var(--mono)', fontSize: '15px', letterSpacing: '0.08em' };

export const meta = {
  name: 'TerminatorSweep',
  referent: 'Dawn: the day/night terminator line crossing a landscape at sunrise. The landscape is the real six-panel CytoLED lineup (slab heights exactly proportional to each model LED count, 35 to 350, from realdata.js). Left of the line the scene relights to the day palette (white/grey ground, orange leading); right of it stays night (dark ground, purple leading): the brand orange-day / purple-night axis played as one physical event.',
  selfAssessment: 'Unshot by me, so judged by construction: the relight is a true in-place color lerp (six shared scene-space gradients, one scene, no second image), pure in progress, coherent as a still at any p, no rotation and nothing that can flash under a 20 s scrub. Doubts are visual: the 6 percent twilight band may read abrupt rather than tender at stage scale, and the slab captions land near 10px rendered, the edge of legibility.',
};

export default function TerminatorSweep({ progress = 0 }) {
  const p = clamp01(progress);
  const t = -BAND + p * (1 + 2 * BAND); // terminator center; fully off both edges at 0 and 1
  const a = clamp01(t - BAND); // fully day up to here
  const b = clamp01(t + BAND); // fully night from here on
  const nightness = (f) => clamp01((f - a) / Math.max(b - a, 1e-6));

  return (
    <div className="tsw">
      <svg
        className="tsw-scene"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="A day and night terminator line sweeping across the six CytoLED panels: the left side relit to the orange day palette, the right side still in the purple night palette."
      >
        <defs>
          {MATERIALS.map((g) => (
            <linearGradient key={g.id} id={g.id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={W} y2="0">
              <stop offset="0" stopColor={g.day} />
              <stop offset={a.toFixed(4)} stopColor={g.day} />
              <stop offset={b.toFixed(4)} stopColor={g.night} />
              <stop offset="1" stopColor={g.night} />
            </linearGradient>
          ))}
        </defs>

        <rect x="0" y="0" width={W} height={HORIZON} fill="url(#tsw-sky)" />
        <rect x="0" y={HORIZON} width={W} height={H - HORIZON} fill="url(#tsw-ground)" />

        {STARS.map(([sx, sy]) => (
          <rect
            key={sx}
            x={sx * W - 1.5}
            y={sy * HORIZON - 1.5}
            width="3"
            height="3"
            fill="#c9b9ff"
            opacity={(0.85 * nightness(sx)).toFixed(3)}
          />
        ))}

        <rect x="0" y={HORIZON - 1} width={W} height="1.5" fill="url(#tsw-horizon)" />

        {SLABS.map((s) => (
          <g key={s.id}>
            <rect x={s.x} y={s.y} width={SLAB_W} height={s.h} fill="url(#tsw-slab)" stroke="url(#tsw-edge)" strokeWidth="1.5" />
            <text x={s.cx} y={HORIZON + 27} textAnchor="middle" fill="url(#tsw-text)" style={monoStyle}>{s.label}</text>
          </g>
        ))}

        {/* palette legend: which side is which, stated in the two brand hues */}
        <rect x="16" y="18" width="10" height="10" fill="#ff6a2c" />
        <text x="34" y="28" fill="url(#tsw-text)" style={monoStyle}>DAY</text>
        <rect x={W - 26} y="18" width="10" height="10" fill="#7a52ff" />
        <text x={W - 34} y="28" textAnchor="end" fill="url(#tsw-text)" style={monoStyle}>NIGHT</text>

        {/* the warm leading edge of dawn; off-canvas (so absent) at p=0 and p=1 */}
        <rect x={t * W - 1} y="0" width="2" height={H} fill="#ff8a3c" opacity="0.9" />
      </svg>
    </div>
  );
}
