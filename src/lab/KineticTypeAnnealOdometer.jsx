import React from 'react';
import './KineticTypeAnnealOdometer.scss';

/* KineticTypeAnnealOdometer, lab mechanic (converted 2026-07-08 from the
   standalone scroll demo kinetic-type-anneal-odometer.html).

   LAB CONTRACT (src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1). No clocks, no rAF, no CSS animation. The Lab owns time.

   MECHANIC: an odometer of the photobiomodulation research corpus. As progress
   rises, the count climbs toward ~9,000 red/NIR papers accrued 1990 -> 2025, and
   the digit reels arrive dissonant (scattered, blurred) and ANNEAL into a
   phase-locked figure - noise resolving into consonance, the house annealing
   metaphor applied to kinetic type rather than to the logo dotfield
   (DotfieldCoalesce). Thematic cousin, different referent (research volume) and
   medium (numerals), so kept distinct.

   DE-CLOCKED FOR PURITY: the demo drove the per-digit jitter from wall-clock time
   (breath = (now - T0)/10000). That is a clock, forbidden here. Instead each
   digit carries a FIXED deterministic phase (hash of its index); the jitter
   AMPLITUDE, the blur and the vertical scale are all (1 - progress). So every
   progress value is a coherent still frame, and scrubbing progress performs the
   anneal: at p=0 the digits sit scattered/blurred, at p=1 they lock crisp. Only
   translate / scaleY / blur / draw-on - no rotation, and nothing oscillates in
   time, so nothing can flash.

   DATA HONESTY: ~9,000 papers and the 1990-2025 span are REAL - they are stated
   verbatim in realdata (RLT_SCIENCE: "About nine thousand research articles";
   FAQ: "roughly 9,000 photobiomodulation papers from 1990 to 2025"). The 9000 is
   held as prose on disk, not a numeric constant, so it is hardcoded here with
   this citation. The intermediate accrual SHAPE (p^1.9, slow start then late
   acceleration) is ILLUSTRATIVE and labeled as such in-render; only the endpoints
   are real. */

const TOTAL = 9000; // realdata RLT_SCIENCE / FAQ: "about nine thousand" / "roughly 9,000"
const Y0 = 1990;
const Y1 = 2025; // realdata FAQ: "1990 to 2025"
const JITTER = 18; // px, peak vertical scatter at p = 0

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const frac = (x) => x - Math.floor(x);
// stable per-index pseudo-random phase in [0, 2pi): no clock, deterministic
const phaseOf = (i) => frac(Math.sin((i + 1) * 12.9898) * 43758.5453) * Math.PI * 2;

export const meta = {
  name: 'KineticTypeAnnealOdometer',
  referent:
    'The photobiomodulation research corpus as a kinetic-type odometer: ~9,000 red/NIR papers accrued 1990 to 2025 (REAL - realdata RLT_SCIENCE "about nine thousand" and FAQ "roughly 9,000 photobiomodulation papers from 1990 to 2025"). The digit reels anneal from dissonant scatter/blur into a phase-locked figure (noise -> consonance, the house annealing metaphor). The intermediate accrual shape is illustrative and labeled; only the ~9,000 total and the 1990-2025 span are the real numbers.',
  selfAssessment:
    'Pure in progress and syntax-checked by re-reading: I removed the demo wall-clock jitter and replaced it with a fixed per-digit hash phase whose amplitude, blur and scaleY are all (1 - progress), so any p is a coherent still and scrubbing anneals it; no rotation, nothing time-oscillating. Honest doubts: the accrual curve is illustrative (endpoints real), and per-digit blur up to ~5px at p=0 is a taste call I have not screenshotted - it could read as broken rather than dissonant on a low-DPI panel. Thematically adjacent to DotfieldCoalesce (both anneal), but different referent and medium; curation should confirm the pair is not redundant.',
};

export default function KineticTypeAnnealOdometer({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const settle = 1 - p;

  // illustrative accrual shape (slow start, late acceleration); endpoints real
  const value = Math.round(TOTAL * p ** 1.9);
  const str = value.toLocaleString('en-US'); // grouped with a comma
  const year = Y0 + Math.round(p * (Y1 - Y0));

  const digits = [...str].map((ch, i) => {
    const ph = phaseOf(i);
    const y = Math.sin(ph) * JITTER * settle;
    const sy = 1 + Math.sin(ph * 0.5 + 1.3) * 0.12 * settle;
    const blur = settle * 5;
    return (
      <span
        key={i}
        className={ch === ',' ? 'kt-d kt-comma' : 'kt-d'}
        style={{
          transform: `translateY(${y.toFixed(2)}px) scaleY(${sy.toFixed(3)})`,
          filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none',
        }}
      >
        {ch}
      </span>
    );
  });

  return (
    <div
      className="kt"
      role="img"
      aria-label={`Odometer at ${value.toLocaleString('en-US')} (illustrative accrual, year ${year}) counting toward about 9,000 photobiomodulation research papers published from 1990 to 2025. The total and the year span are real; the running count and its growth shape are illustrative.`}
    >
      <div className="kt-panel" aria-hidden="true">
        <div className="kt-tag">
          <span>Photobiomodulation literature</span>
          <b>PBM · INDEXED</b>
        </div>
        <div className="kt-num">{digits}</div>
        <div className="kt-unit">photobiomodulation papers</div>
        <div className="kt-yearrow">
          <span>{Y0}</span>
          <div className="kt-track">
            <div className="kt-fill" style={{ inlineSize: `${(p * 100).toFixed(2)}%` }} />
            <i className="kt-tick" style={{ insetInlineStart: `${(p * 100).toFixed(2)}%` }} />
          </div>
          <span className="kt-yearval">{year}</span>
        </div>
      </div>
      <p className="kt-cap" aria-hidden="true">
        ~9,000 red/NIR research papers accrue 1990&rarr;2025 (real total, CytoLED research copy). The reels
        arrive as dissonant jitter and resolve into a phase-locked figure: noise to consonance. Accrual
        shape illustrative; endpoints real.
      </p>
    </div>
  );
}
