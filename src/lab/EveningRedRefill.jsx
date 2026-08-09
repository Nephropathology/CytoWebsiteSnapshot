import React from 'react';
import { DAY_STEPS } from '../realdata.js';

/* LAB CONTRACT (see src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1). No clocks, no rAF, no CSS animation; the Lab owns time.
   Coherent as a still at ANY progress value.

   DOMAIN: day timeline. A real day 06:00 -> 24:00 is scrubbed by progress; a NOW
   playhead sweeps left to right. The quantity plotted is the warm 660/850-band
   (red + near-infrared) light you receive: the sun delivers it while it is up and
   it drops to nothing once the sun sets and you are indoors -- an evening GAP.
   At the 20:30 beat (DAY_STEPS, the site's normal day on the dial) the CytoLED
   panel session bridges a slice of that gap back up: a discrete rectangular block
   of 660 + 850 nm that does NOT suppress melatonin, so the recovery light fits
   the evening. The payload is an ADDITION -- red the sun no longer gives you --
   the mirror of the glasses' night subtraction, and the sun=panels half of the
   brand's sun/moon product metaphor.

   REAL DATA: the 20:30 panel beat is DAY_STEPS; that the panels run 660 + 850 nm
   and do not suppress melatonin is the site's own copy (DAY_STEPS / FAQ); the
   20-minute session length is our dosing guide (see DoseAccumulator). The warm
   envelope, the panel block height and the sunrise/sunset times are ILLUSTRATIVE
   relative shapes, labelled as such in-render; no intensity number is claimed as
   a CytoLED measurement. */

const parseHM = (t) => { const [a, b] = t.split(':').map(Number); return a + (b || 0) / 60; };
const stepOf = (re, fallback) => (DAY_STEPS.find((s) => re.test(s.h)) || { time: fallback }).time;

const PANEL_ON = parseHM(stepOf(/panel/i, '20:30'));   // 20.5  (real, DAY_STEPS)
const SESSION_MIN = 20;                                 // real: our dosing guide / DoseAccumulator
const PANEL_END = PANEL_ON + SESSION_MIN / 60;          // 20:50

// --- day axis (real request: 06:00 to 24:00) ---
const T0 = 6, T1 = 24;
// --- illustrative solar shape (labelled; not a measurement) ---
const SR = 6.5, SS = 20.0;                              // sunrise / sunset, schematic
const PANEL_LEVEL = 0.66;                               // relative panel red level (illustrative)

const VB_W = 900, VB_H = 300;
const X0 = 62, X1 = 866, PT = 56, PB = 226;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const X = (h) => X0 + ((h - T0) / (T1 - T0)) * (X1 - X0);
const Y = (v) => PB - clamp01(v) * (PB - PT);

const warm = (h) => (h <= SR || h >= SS ? 0 : Math.sin(Math.PI * (h - SR) / (SS - SR)));

function samplePath(fn, a, b, s) {
  let d = '', started = false;
  for (let h = a; h <= b + 1e-9; h += s) { d += (started ? 'L' : 'M') + X(h).toFixed(1) + ' ' + Y(fn(h)).toFixed(1) + ' '; started = true; }
  return d.trim();
}
function areaUnder(fn, a, b, s) {
  return `M${X(a).toFixed(1)} ${PB} ` + samplePath(fn, a, b, s).replace(/^M/, 'L') + ` L${X(b).toFixed(1)} ${PB} Z`;
}

const HOURS = [6, 9, 12, 15, 18, 21, 24];
const hhmm = (h) => { let H = Math.floor(h + 1e-9), M = Math.round((h - H) * 60); if (M === 60) { H += 1; M = 0; } return String(H).padStart(2, '0') + ':' + String(M).padStart(2, '0'); };

export const meta = {
  name: 'EveningRedRefill',
  referent:
    'A real day 06:00 to 24:00 as a timeline of the warm 660/850-band (red + near-infrared) light you receive: high while the sun is up, then nothing indoors after sunset -- an evening gap. At the 20:30 panel beat (DAY_STEPS, the site day plan) the CytoLED session bridges a slice of that gap back up with 660 + 850 nm that does not suppress melatonin (site copy), so the recovery light fits the evening. The addition of red the sun no longer gives you is the sun=panels half of the brand metaphor, and the mirror of the glasses night subtraction.',
  selfAssessment:
    'Verified by reading the code, not by a render: pure in progress (no clock/rAF/CSS animation), coherent at any static progress (the full warm envelope, the evening gap and the panel block are always drawn; only the NOW playhead, the lived wash and the block-lit opacity move), no rotation, nothing that flashes. Honest doubts: the warm envelope, the panel block height and sunrise 06:30 / sunset 20:00 are ILLUSTRATIVE, not measured, so the reading rests on the labelled 20:30 beat and the 660/850 fact, not the curve heights; the 20-minute session is a true but thin ~15 px block at day scale, carried by a leader label; and framing all daytime sunlight as evenly warm is a simplification (low-sun golden hours are actually red-enriched) that I flatten for a clean gap-and-refill signature. Not seen rendered in either theme.',
};

export default function EveningRedRefill({ progress = 0 }) {
  const p = clamp01(progress);
  const nowH = T0 + p * (T1 - T0);
  const nowX = X(nowH);
  const lit = smooth((nowH - PANEL_ON) / 0.6);            // 0 before 20:30, 1 once NOW passes it
  const ghost = 0.3 + 0.7 * lit;

  const bx = X(PANEL_ON), bw = Math.max(6, X(PANEL_END) - X(PANEL_ON)), by = Y(PANEL_LEVEL);
  const refY = Y(PANEL_LEVEL);

  return (
    <div style={{ inlineSize: '100%', display: 'flex', justifyContent: 'center' }}>
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`Day timeline at ${hhmm(nowH)}: warm 660 and 850 nm light follows the sun and falls to nothing after sunset, until the 20:30 panel session bridges the evening gap back up.`}
        style={{ inlineSize: '100%', blockSize: 'auto', maxBlockSize: '300px', display: 'block' }}
      >
        {/* eyebrow + live time */}
        <text x={X0} y="24" fontFamily="var(--mono)" fontSize="12.5" letterSpacing="0.06em" style={{ fill: 'var(--accent-ink)' }}>WARM 660 / 850 nm LIGHT RECEIVED</text>
        <text x={X1} y="24" textAnchor="end" fontFamily="var(--mono)" fontSize="13" style={{ fill: 'var(--accent)' }}>{hhmm(nowH)}</text>

        {/* plot frame + hour grid */}
        <rect x={X0} y={PT} width={X1 - X0} height={PB - PT} fill="none" style={{ stroke: 'var(--line)' }} strokeWidth="1" />
        {HOURS.map((h) => (
          <g key={h}>
            <line x1={X(h)} y1={PT} x2={X(h)} y2={PB} style={{ stroke: 'var(--line)' }} strokeOpacity="0.55" strokeWidth="1" />
            <text x={X(h)} y={PB + 17} textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" style={{ fill: 'var(--txt-dim)' }}>{hhmm(h)}</text>
          </g>
        ))}

        {/* lived part of the day (left of NOW) */}
        <rect x={X0} y={PT} width={Math.max(0, nowX - X0)} height={PB - PT} style={{ fill: 'var(--txt-dim)' }} opacity="0.05" />

        {/* warm sunlight envelope: present while the sun is up */}
        <path d={areaUnder(warm, SR, SS, 0.25)} style={{ fill: 'var(--accent-warm)' }} opacity="0.16" />
        <path d={samplePath(warm, SR, SS, 0.25)} fill="none" style={{ stroke: 'var(--accent-warm)' }} strokeOpacity="0.7" strokeWidth="1.5" />
        <text x={X(12.5)} y={Y(warm(12.5)) - 8} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" style={{ fill: 'var(--accent-ink)' }}>sunlight red + near-infrared</text>

        {/* the evening gap: sun down, no warm light indoors */}
        <rect x={X(SS)} y={PB - 1} width={X1 - X(SS)} height="1" style={{ fill: 'var(--frame)' }} />
        <text x={(X(SS) + X1) / 2} y={PB - 10} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" style={{ fill: 'var(--txt-dim)' }}>evening gap &middot; no warm light indoors</text>

        {/* dotted reference: the panel lifts the evening back toward a daytime-warm level (illustrative) */}
        <line x1={bx} y1={refY} x2={X1} y2={refY} style={{ stroke: 'var(--accent)' }} strokeOpacity={0.4 * ghost} strokeWidth="1" strokeDasharray="2 4" />

        {/* THE panel session block: a discrete refill of 660 + 850 nm */}
        <rect x={bx} y={by} width={bw} height={PB - by} style={{ fill: 'var(--accent)' }} opacity={ghost} />
        <rect x={bx} y={by} width={bw} height={PB - by} fill="none" style={{ stroke: 'var(--accent-warm)' }} strokeWidth="1.5" opacity={ghost} />
        {/* leader from the thin block out to its label on the LEFT (block sits at the right edge of the day) */}
        <line x1={bx} y1={by} x2={bx - 40} y2={by - 20} style={{ stroke: 'var(--accent)' }} strokeWidth="1" opacity={ghost} />
        <text x={bx - 44} y={by - 24} textAnchor="end" fontFamily="var(--mono)" fontSize="11" style={{ fill: 'var(--accent)' }} opacity={ghost}>PANEL SESSION &middot; 20:30</text>
        <text x={bx - 44} y={by - 11} textAnchor="end" fontFamily="var(--mono)" fontSize="10" style={{ fill: 'var(--accent)' }} opacity={0.85 * ghost}>660 + 850 nm &middot; {SESSION_MIN} min</text>
        <text x={bx - 44} y={by + 2} textAnchor="end" fontFamily="var(--mono)" fontSize="10" style={{ fill: 'var(--accent-ink)' }} opacity={0.85 * ghost}>does not suppress melatonin</text>

        {/* NOW playhead */}
        <rect x={nowX - 2.5} y={PT - 10} width="5" height="5" style={{ fill: 'var(--accent)' }} />
        <line x1={nowX} y1={PT - 5} x2={nowX} y2={PB} style={{ stroke: 'var(--accent)' }} strokeWidth="1.5" />

        {/* honest labelling of what is real vs illustrative */}
        <text x={X0} y={VB_H - 20} fontFamily="var(--mono)" fontSize="10" style={{ fill: 'var(--txt-dim)' }}>Relative intensity: illustrative shape, not a CytoLED measurement.</text>
        <text x={X0} y={VB_H - 7} fontFamily="var(--mono)" fontSize="10" style={{ fill: 'var(--txt-dim)' }}>Real: 20:30 session (site day plan) &middot; 660 + 850 nm, does not suppress melatonin (site copy).</text>
      </svg>
    </div>
  );
}
