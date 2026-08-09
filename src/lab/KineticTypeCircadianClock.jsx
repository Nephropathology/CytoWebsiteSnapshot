import React from 'react';
import './KineticTypeCircadianClock.scss';
import { DAY_STEPS } from '../realdata.js';

/* LAB CONTRACT (src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1); no internal clocks, no rAF, no CSS animation.

   MECHANIC (rebuilt from scroll-anim-gallery kinetic-type-circadian-clock.html):
   progress scrubs ONE 24 h day. The HH:MM instrument readout counts, the scene
   relights night-purple to day-orange on a solar-elevation cosine (peak 13:00,
   ILLUSTRATIVE, labeled in-render), and the phase word recomposes at the REAL
   daily-protocol times from DAY_STEPS in realdata.js (07:30 daylight, 13:00
   midday, 20:30 panel session = RECOVER, 22:30 glasses on = PROTECT).

   The demo slew-limited the relight inside a rAF loop; that clock is removed
   (the Lab owns time, its auto sweep is 0.05/s so a full relight takes seconds).
   The scene is self-lit (computed ink on a computed sky), so text takes the
   scene ink, not theme tokens; the ink hard-flips at dayness 0.5 so contrast
   never sits on grey-on-grey through twilight. */

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, t) => {
  const x = clamp01((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const mix = (c1, c2, t) => c1.map((v, i) => Math.round(lerp(v, c2[i], t)));
const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

const toMin = (t) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

/* Phase words for the four REAL protocol steps, plus the implicit 00:00 rest. */
const WORDS = ['DAYLIGHT', 'MIDDAY', 'RECOVER', 'PROTECT'];
const PHASES = [
  { m: 0, t: '00:00', word: 'REST' },
  ...DAY_STEPS.slice(0, 4).map((s, i) => ({ m: toMin(s.time), t: s.time, word: WORDS[i] })),
];
const BLEND_WIN = 30; // minutes of crossfade before each phase boundary

function phaseAt(min) {
  let idx = 0;
  for (let i = 0; i < PHASES.length; i += 1) if (min >= PHASES[i].m) idx = i;
  const next = (idx + 1) % PHASES.length;
  const nextStart = next === 0 ? 1440 : PHASES[next].m;
  const blend = smooth(nextStart - BLEND_WIN, nextStart, min);
  return { cur: PHASES[idx].word, nxt: PHASES[next].word, blend };
}

/* Scene endpoints straight from the canon day/night themes (index.scss). */
const NIGHT_BG = [12, 7, 22];
const DAY_BG = [243, 236, 234];
const NIGHT_TX = [244, 240, 255];
const DAY_TX = [24, 15, 26];
const ORANGE = '#ff6a2c';
const PURPLE = '#7a52ff';
const ORANGE_RGB = [255, 106, 44];
const PURPLE_RGB = [122, 82, 255];

/* Solar elevation -> dayness. ILLUSTRATIVE cosine (peak 13:00), stated in-render;
   the protocol times are the real data, the sky curve is scenery. */
const dayness = (min) => clamp01((Math.cos((min / 1440 - 13 / 24) * 2 * Math.PI) + 0.25) / 1.25);

export const meta = {
  name: 'KineticTypeCircadianClock',
  referent:
    'One 24 h circadian day scrubbed end to end: the phase words ride the REAL daily-protocol times from DAY_STEPS in realdata.js (07:30 into daylight, 13:00 midday, 20:30 panel session = RECOVER, 22:30 glasses on = PROTECT), the orange-day / purple-night relight is the brand axis, and the solar cosine driving the sky (peak 13:00) is ILLUSTRATIVE and labeled so in-render.',
  selfAssessment:
    'Pure in progress (demo rAF slew-limiter and breath-scale removed; a static frame at any p is coherent) and the phase table is wired from realdata, but two honest doubts: relight safety now rests on the Lab bench sweeping slowly rather than an in-component rate cap, and the scene ink hard-flips at dayness 0.5 to keep text above roughly 4:1 through twilight, a one-frame ink swap a careful scrubber will notice. Judged by construction, not screenshot.',
};

export default function KineticTypeCircadianClock({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const min = p * 1440;
  const hh = String(Math.floor(min / 60) % 24).padStart(2, '0');
  const mm = String(Math.floor(min) % 60).padStart(2, '0');
  const day = dayness(min);
  const isDay = day >= 0.5;
  const bg = mix(NIGHT_BG, DAY_BG, day);
  const ink = isDay ? rgb(DAY_TX) : rgb(NIGHT_TX); // hard flip: never grey-on-grey
  const accent = isDay ? ORANGE : PURPLE;
  const tint = rgb(mix(bg, isDay ? ORANGE_RGB : PURPLE_RGB, 0.1));
  const ph = phaseAt(min);

  return (
    <div
      className="ktcc"
      role="img"
      aria-label={`Circadian clock at ${hh}:${mm}, phase ${(ph.blend > 0.5 ? ph.nxt : ph.cur).toLowerCase()}`}
      style={{
        background: `radial-gradient(130% 90% at 50% 40%, ${tint} 0%, ${rgb(bg)} 62%)`,
        color: ink,
      }}
    >
      <header className="ktcc-cap" aria-hidden="true">
        <span>Circadian clock &middot; {ph.cur}</span>
        <span>phase times: real day protocol &middot; solar curve illustrative</span>
      </header>

      <div className="ktcc-clock" aria-hidden="true">
        {hh}
        <span className="ktcc-colon" style={{ color: accent }}>:</span>
        {mm}
      </div>

      <div className="ktcc-word" aria-hidden="true">
        <span
          style={{
            opacity: (1 - ph.blend).toFixed(3),
            transform: `translateY(${(-10 * ph.blend).toFixed(1)}px)`,
          }}
        >
          {ph.cur}
        </span>
        <span
          style={{
            opacity: ph.blend.toFixed(3),
            transform: `translateY(${(12 * (1 - ph.blend)).toFixed(1)}px)`,
          }}
        >
          {ph.nxt}
        </span>
      </div>

      <div className="ktcc-bar" style={{ borderColor: ink }} aria-hidden="true">
        <span
          className="ktcc-fill"
          style={{ inlineSize: `${(day * 100).toFixed(1)}%`, background: ink }}
        />
        {PHASES.slice(1).map((s) => (
          <span
            key={s.m}
            className="ktcc-tick"
            style={{ insetInlineStart: `${((s.m / 1440) * 100).toFixed(2)}%`, background: ink }}
          />
        ))}
        <span
          className="ktcc-sun"
          style={{ insetInlineStart: `${(p * 100).toFixed(2)}%`, background: accent }}
        />
      </div>
      <div className="ktcc-lbl" aria-hidden="true">
        <span>00:00 night</span>
        <span>13:00 solar peak</span>
        <span>24:00 night</span>
      </div>

      <div className="ktcc-steps" aria-hidden="true">
        {PHASES.slice(1).map((s) => (
          <span key={s.m}>
            {s.t} {s.word.toLowerCase()}
          </span>
        ))}
      </div>
    </div>
  );
}
