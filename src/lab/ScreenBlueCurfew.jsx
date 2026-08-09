import React from 'react';
import { GLASSES, DAY_STEPS } from '../realdata.js';

/* LAB CONTRACT (see src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1). No clocks, no rAF, no CSS animation; the Lab owns time.
   Coherent as a still at ANY progress value.

   DOMAIN: day timeline. A real day 06:00 -> 24:00 is scrubbed by progress; a NOW
   playhead sweeps left to right. The quantity plotted is melatonin-SUPPRESSING
   light (the blue/green band <= 580 nm that melanopsin reads as "daytime";
   MELANOPSIN in realdata: peaks 480 nm, near-zero past 600 nm). It rides high all
   day (correctly awake), and after dark a modern SCREEN plateau keeps it lit when
   the body wants it dark. At 22:30 the CytoSleep window (site day plan) shears
   that night plateau to the floor: the glasses block flat to 580 nm, so the
   suppressing light reaching the eyes drops out. A thin warm sliver stays open at
   the floor for the kept 610-630 nm reading band. The payload is a SUBTRACTION
   event at night, not a window shaded on an arc.

   REAL DATA: the 22:30 glasses beat is DAY_STEPS (the site's normal day on the
   dial); the 580 nm block edge and the 610-630 nm kept band are GLASSES
   (measured, Hopoocolor OHSP-350F). The intensity envelopes (daylight hump,
   screen plateau, sunrise/sunset) are ILLUSTRATIVE relative shapes, labelled as
   such in-render; no intensity number is claimed as a CytoLED measurement. */

const parseHM = (t) => { const [a, b] = t.split(':').map(Number); return a + (b || 0) / 60; };
const stepOf = (re, fallback) => (DAY_STEPS.find((s) => re.test(s.h)) || { time: fallback }).time;

const GLASSES_ON = parseHM(stepOf(/glass/i, '22:30'));   // 22.5  (real, DAY_STEPS)
const BLOCK = GLASSES.block_nm;                           // 580   (measured)
const [PLO, PHI] = GLASSES.passband;                      // 610, 630 (measured)

// --- day axis (real request: 06:00 to 24:00) ---
const T0 = 6, T1 = 24;
// --- illustrative solar shape (labelled; not a measurement) ---
const SR = 6.5, SS = 20.0;                                // sunrise / sunset, schematic
// --- illustrative modern-evening screen plateau (labelled) ---
const SCR = 0.52;                                         // relative screen-blue level
const SCR_START = 18, SCR_FULL = 20.5;                    // screens ramp up over the evening

const VB_W = 900, VB_H = 300;
const X0 = 62, X1 = 866, PT = 56, PB = 226;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const X = (h) => X0 + ((h - T0) / (T1 - T0)) * (X1 - X0);
const Y = (v) => PB - clamp01(v) * (PB - PT);

const daylight = (h) => (h <= SR || h >= SS ? 0 : Math.sin(Math.PI * (h - SR) / (SS - SR)));
const screen = (h) => (h < SCR_START ? 0 : h < SCR_FULL ? SCR * (h - SCR_START) / (SCR_FULL - SCR_START) : SCR);
const screenEyes = (h) => (h >= GLASSES_ON ? 0 : screen(h));  // what reaches the eyes once glasses are on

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
  name: 'ScreenBlueCurfew',
  referent:
    'A real day 06:00 to 24:00 as a timeline of melatonin-suppressing (melanopsin-driving, <= 580 nm blue/green) light. It rides high through the day, then a modern screen plateau keeps it lit after dark; at the 22:30 CytoSleep beat (DAY_STEPS, the site day plan) the glasses shear that night plateau to the floor because they block flat to 580 nm (GLASSES, measured), while a thin warm sliver stays open for the kept 610-630 nm reading band. The subtraction at night IS the glasses story.',
  selfAssessment:
    'Verified by reading the code, not by a render: pure in progress (no clock/rAF/CSS animation), coherent at any static progress (the whole day, both traces and the glasses band are always drawn; only the NOW playhead, the lived wash and the curfew-lit opacity move), no rotation and nothing that flashes under a 20 s scrub. Honest doubts: the intensity envelopes (daylight hump, screen plateau, sunrise 06:30 / sunset 20:00) are ILLUSTRATIVE shapes, not CytoLED measurements, so the meaning rests on the labelled 580 nm shear and the real 22:30 beat, not on the curve heights; I lean on the existing --cool token to tint the blue villain, a literal-wavelength colour like the spectrum strips elsewhere but arguably outside the strict orange/purple discipline; and I have not seen either theme rendered.',
};

export default function ScreenBlueCurfew({ progress = 0 }) {
  const p = clamp01(progress);
  const nowH = T0 + p * (T1 - T0);
  const nowX = X(nowH);
  const curfew = smooth((nowH - GLASSES_ON) / 0.6);        // 0 before 22:30, 1 once NOW passes it
  const ghost = 0.28 + 0.72 * curfew;                       // upcoming -> engaged

  const removedX = X(GLASSES_ON), removedY = Y(SCR);        // screen is flat SCR across 22:30..24:00
  const keptY = PB - 5;                                     // warm reading sliver at the floor

  return (
    <div style={{ inlineSize: '100%', display: 'flex', justifyContent: 'center' }}>
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`Day timeline at ${hhmm(nowH)}: melatonin-suppressing light stays high after dark from screens until the 22:30 CytoSleep window shears it to the floor, keeping only the 610 to 630 nm reading band.`}
        style={{ inlineSize: '100%', blockSize: 'auto', maxBlockSize: '300px', display: 'block' }}
      >
        {/* eyebrow + live time */}
        <text x={X0} y="24" fontFamily="var(--mono)" fontSize="12.5" letterSpacing="0.06em" style={{ fill: 'var(--accent-ink)' }}>MELATONIN-SUPPRESSING LIGHT</text>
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

        {/* daytime ambient light: neutral, correctly awake */}
        <path d={areaUnder(daylight, SR, SS, 0.25)} style={{ fill: 'var(--txt-dim)' }} opacity="0.10" />
        <path d={samplePath(daylight, SR, SS, 0.25)} fill="none" style={{ stroke: 'var(--txt-dim)' }} strokeOpacity="0.5" strokeWidth="1.25" strokeDasharray="2 4" />
        <text x={X(13)} y={Y(daylight(13)) - 8} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" style={{ fill: 'var(--txt-dim)' }}>daylight &middot; correctly awake</text>

        {/* the modern night screen plateau = blue at the wrong time (villain, --cool) */}
        <path d={areaUnder(screenEyes, SCR_START, T1, 0.25)} style={{ fill: 'var(--cool)' }} opacity="0.22" />
        {/* solid outline only up to the curfew; beyond it the screen light is blocked */}
        <path d={samplePath(screen, SCR_START, GLASSES_ON, 0.25)} fill="none" style={{ stroke: 'var(--cool)' }} strokeWidth="1.75" />
        {/* ghost of the un-blocked screen level continuing through the curfew band */}
        <line x1={removedX} y1={removedY} x2={X1} y2={removedY} style={{ stroke: 'var(--cool)' }} strokeOpacity="0.55" strokeWidth="1.25" strokeDasharray="3 4" />
        <text x={X(20.4)} y={removedY - 7} textAnchor="end" fontFamily="var(--mono)" fontSize="10.5" style={{ fill: 'var(--cool)' }}>screen blue after dark</text>

        {/* CytoSleep curfew band 22:30 -> sleep: the shear (band is narrow, so labels sit to its LEFT) */}
        <rect x={removedX} y={PT} width={X1 - removedX} height={PB - PT} style={{ fill: 'var(--accent)' }} opacity={0.06 * ghost} />
        <rect x={removedX} y={removedY} width={X1 - removedX} height={PB - removedY} style={{ fill: 'var(--accent)' }} opacity={0.16 * ghost} />
        <line x1={removedX} y1={PT} x2={removedX} y2={PB} style={{ stroke: 'var(--accent)' }} strokeWidth="1.5" opacity={ghost} />
        <line x1={removedX} y1={PT + 6} x2={removedX - 8} y2={PT + 6} style={{ stroke: 'var(--accent)' }} strokeWidth="1" opacity={ghost} />
        <text x={removedX - 12} y={PT + 15} textAnchor="end" fontFamily="var(--mono)" fontSize="11" style={{ fill: 'var(--accent)' }} opacity={ghost}>CytoSleep on &middot; 22:30</text>
        <text x={removedX - 12} y={PT + 30} textAnchor="end" fontFamily="var(--mono)" fontSize="10" style={{ fill: 'var(--accent)' }} opacity={0.85 * ghost}>blocks flat to {BLOCK} nm</text>
        <text x={(removedX + X1) / 2} y={(removedY + PB) / 2} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" style={{ fill: 'var(--accent)' }} opacity={0.9 * ghost}>removed</text>

        {/* kept 610-630 nm warm reading sliver at the floor (still readable) */}
        <rect x={removedX} y={keptY} width={X1 - removedX} height="5" style={{ fill: 'var(--accent-warm)' }} opacity={0.5 + 0.4 * ghost} />
        <text x={X1} y={keptY - 6} textAnchor="end" fontFamily="var(--mono)" fontSize="10" style={{ fill: 'var(--accent-warm)' }}>{PLO}-{PHI} nm kept &middot; readable</text>

        {/* NOW playhead */}
        <rect x={nowX - 2.5} y={PT - 10} width="5" height="5" style={{ fill: 'var(--accent)' }} />
        <line x1={nowX} y1={PT - 5} x2={nowX} y2={PB} style={{ stroke: 'var(--accent)' }} strokeWidth="1.5" />

        {/* honest labelling of what is real vs illustrative */}
        <text x={X0} y={VB_H - 20} fontFamily="var(--mono)" fontSize="10" style={{ fill: 'var(--txt-dim)' }}>Relative intensity: illustrative shape, not a CytoLED measurement.</text>
        <text x={X0} y={VB_H - 7} fontFamily="var(--mono)" fontSize="10" style={{ fill: 'var(--txt-dim)' }}>Real: 22:30 glasses (site day plan) &middot; blocks flat to {BLOCK} nm, keeps {PLO}-{PHI} nm (measured).</text>
      </svg>
    </div>
  );
}
