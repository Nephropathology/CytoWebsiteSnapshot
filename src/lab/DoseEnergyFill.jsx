import React from 'react';

/* Brief 17 keeper (dose-accumulate, "potential, needs real dose computed"). Maurits:
   (a) much nicer looks, (b) actually compute the dose - total Joules AND an estimate
   of the exposed surface area, real dose = irradiance x time x area. This rebuild
   does exactly that and is grounded in the page's own DOSING data (Michael Hamblin:
   "the most important measure of dose is total joules spread over a large area";
   Heiskanen: most studies sit at 10-50 mW/cm2, ~10 min sessions).

   PURE function of progress (Lab/PinnedMech contract): deterministic, no clocks.

   Real, self-consistent numbers:
   - irradiance E: 35 mW/cm2, the MEASURED One Plus value at 30 cm, combined
     660+850 (realdata IRRADIANCE one-plus 30cm = 34.98), inside the 10-50 band.
   - area A: ~1200 cm2 (about 30 x 40 cm, ~0.12 m2), an ESTIMATE of the torso-sized
     patch a panel illuminates at that distance - labelled an estimate, not measured.
   - time t: a 10:00 session (the ~10 min the research uses).
   Areal dose D = E x t: 35 mW/cm2 x 600 s / 1000 = 21 J/cm2.
   Total energy Q = D x A = 21 x 1200 = 25,200 J = 25.2 kJ. */

const clamp = (v) => Math.max(0, Math.min(1, v));

// measured + estimated session parameters (honest, self-consistent)
const IRRAD = 35;         // mW/cm2, MEASURED (One Plus, 30 cm, combined)
const AREA = 1200;        // cm2, ESTIMATE (~30 x 40 cm torso patch, ~0.12 m2)
const DUR_S = 600;        // 10:00 session
const D_END = (IRRAD * DUR_S) / 1000;     // 21 J/cm2 areal dose at end
const Q_END = D_END * AREA;               // 25200 J total energy at end
const FULL = 26;          // gauge full-scale, J/cm2 (headroom over D_END)
const BAND = [3, 24];     // typical PBM areal-dose research window, J/cm2

const mmss = (s) => {
  const m = Math.floor(s / 60);
  const ss = Math.floor(s % 60);
  return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
};
const kJ = (j) => (j / 1000).toFixed(1);

export const meta = {
  name: 'DoseEnergyFill',
  referent:
    'Session dose as the page DOSING data frames it (Hamblin: total joules over a large area; Heiskanen: 10-50 mW/cm2, ~10 min). At a fixed measured irradiance the areal dose (J/cm2) fills linearly over a 10-min session, and the headline TOTAL ENERGY = irradiance x time x area (25.2 kJ at the end for a ~1200 cm2 exposed patch). Irradiance is measured (One Plus 30 cm combined = 35 mW/cm2); the exposed area is an explicit estimate.',
  selfAssessment:
    'Pure in progress (dose and energy both linear in elapsed time; no clocks). Honest: irradiance is real measured data, the exposed area is a stated estimate, and the two are multiplied exactly as the brief asked (E x t x A) - the total-Joules headline is the payload the sandbox version was missing.',
};

export default function DoseEnergyFill({ progress = 0 }) {
  const p = clamp(progress);
  const dose = D_END * p;            // J/cm2 so far (linear in time)
  const energy = Q_END * p;          // J so far = dose x area
  const tSec = DUR_S * p;            // seconds elapsed
  const inBand = dose >= BAND[0];

  /* brief 55 finding 30: the canvas was 900 wide with content ending at ~756,
     leaving a dead right third of the card - tightened so the tank + readout
     fill the frame with balanced margins. */
  const W = 800, H = 520;
  const TOP = 70, BOT = 470;         // tank inner top/bottom
  const TX = 90, TW = 200;           // tank x, width
  const yForDose = (d) => BOT - (d / FULL) * (BOT - TOP);
  const yFill = yForDose(dose);
  const yB0 = yForDose(BAND[0]);
  const yB1 = yForDose(BAND[1]);
  const PX = TX + TW + 96;           // readout-panel left edge, clear of the tank
  const ticks = [0, 5, 10, 15, 20, 25];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img"
      aria-label={`At a fixed measured irradiance of ${IRRAD} milliwatts per square centimetre over an estimated ${AREA} square centimetre exposed area, the session so far is ${dose.toFixed(1)} joules per square centimetre, a total of ${kJ(energy)} kilojoules; the full ${mmss(DUR_S)} session delivers ${kJ(Q_END)} kilojoules.`}
      style={{ display: 'block', fontFamily: 'var(--mono)' }}>
      <defs>
        <linearGradient id="def-liquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent-warm, #ff8a3c)" />
          <stop offset="1" stopColor="var(--accent, #ff6a2c)" />
        </linearGradient>
        <clipPath id="def-tank">
          <rect x={TX} y={TOP} width={TW} height={BOT - TOP} rx="10" />
        </clipPath>
      </defs>

      {/* ---- tank ---- */}
      <rect x={TX} y={TOP} width={TW} height={BOT - TOP} rx="10"
        fill="var(--accent)" opacity="0.04" />

      {/* research-band shading behind the fill (brief 55 finding 36: opacity
          bumped so the empty tank still reads in night mode pre-fill) */}
      <g clipPath="url(#def-tank)">
        <rect x={TX} y={yB1} width={TW} height={yB0 - yB1} fill="var(--accent)" opacity="0.14" />
      </g>

      {/* liquid fill (clipped to tank) */}
      <g clipPath="url(#def-tank)">
        <rect x={TX} y={yFill} width={TW} height={BOT - yFill} fill="url(#def-liquid)" />
        {p > 0.001 && <rect x={TX} y={yFill} width={TW} height="3" fill="var(--accent-warm, #ffd9ad)" opacity="0.95" />}
        {p > 0.001 && <rect x={TX} y={yFill} width={TW} height="46" fill="var(--accent)" opacity="0.2" />}
      </g>

      {/* tank frame on top (brief 55 finding 36: stroke mixed from the theme
          text colour so the empty frame is legible on the night ground) */}
      <rect x={TX} y={TOP} width={TW} height={BOT - TOP} rx="10"
        fill="none" style={{ stroke: 'color-mix(in srgb, var(--txt) 34%, transparent)' }} strokeWidth="1.5" />

      {/* dose scale ticks (left of tank) */}
      {ticks.map((d) => (
        <g key={d}>
          <line x1={TX - 8} y1={yForDose(d)} x2={TX} y2={yForDose(d)} style={{ stroke: 'var(--line)' }} strokeWidth="1.5" />
          <text x={TX - 14} y={yForDose(d) + 4} textAnchor="end" fontSize="13" style={{ fill: 'var(--txt-dim)' }}>{d}</text>
        </g>
      ))}
      <text x={TX - 14} y={TOP - 20} textAnchor="end" fontSize="12" style={{ fill: 'var(--txt-dim)' }}>J/cm²</text>

      {/* research-band label inside the tank */}
      <text x={TX + TW / 2} y={(yB0 + yB1) / 2} textAnchor="middle" fontSize="11.5"
        style={{ fill: 'var(--txt-dim)', letterSpacing: '0.04em' }}>research band</text>
      <text x={TX + TW / 2} y={(yB0 + yB1) / 2 + 15} textAnchor="middle" fontSize="11.5"
        style={{ fill: 'var(--txt-dim)' }}>3 to 24 J/cm²</text>

      {/* ---- readout panel: the TOTAL-ENERGY payoff ---- */}
      {/* headline: total joules delivered */}
      <text x={PX} y={112} fontSize="15" style={{ fill: 'var(--accent-ink)', letterSpacing: '0.05em' }}>TOTAL ENERGY DELIVERED</text>
      <text x={PX} y={172} fontSize="66" fontWeight="700" style={{ fill: 'var(--txt)' }}>{kJ(energy)}</text>
      <text x={PX + (kJ(energy).length) * 41 + 14} y={172} fontSize="24" style={{ fill: 'var(--txt-dim)' }}>kJ</text>
      <text x={PX} y={200} fontSize="14" style={{ fill: 'var(--txt-dim)' }}>= irradiance × time × area</text>

      {/* the three factors (label column left, value column right-aligned with a
          wide gutter so long labels never touch the values) */}
      <g fontSize="14.5">
        <text x={PX} y={258} style={{ fill: 'var(--txt-dim)' }}>irradiance</text>
        <text x={PX + 96} y={258} fontSize="11.5" style={{ fill: 'var(--txt-dim)' }}>measured</text>
        <text x={PX + 340} y={258} textAnchor="end" fontWeight="700" style={{ fill: 'var(--accent-ink)' }}>{IRRAD} mW/cm²</text>

        <text x={PX} y={292} style={{ fill: 'var(--txt-dim)' }}>exposed area</text>
        <text x={PX + 118} y={292} fontSize="11.5" style={{ fill: 'var(--txt-dim)' }}>estimate</text>
        <text x={PX + 340} y={292} textAnchor="end" fontWeight="700" style={{ fill: 'var(--txt)' }}>~{AREA} cm²</text>

        <text x={PX} y={326} style={{ fill: 'var(--txt-dim)' }}>time</text>
        <text x={PX + 340} y={326} textAnchor="end" fontWeight="700" style={{ fill: 'var(--txt)' }}>{mmss(tSec)} / {mmss(DUR_S)}</text>

        <line x1={PX} y1={344} x2={PX + 340} y2={344} style={{ stroke: 'var(--line)' }} strokeWidth="1" />

        <text x={PX} y={374} style={{ fill: 'var(--txt-dim)' }}>areal dose</text>
        <text x={PX + 340} y={374} textAnchor="end" fontWeight="700"
          style={{ fill: inBand ? 'var(--accent-vivid)' : 'var(--txt)' }}>{dose.toFixed(1)} J/cm²</text>
      </g>

      {/* the honest note: area is an estimate; irradiance is real */}
      <text x={PX} y={432} fontSize="12" style={{ fill: 'var(--txt-dim)' }}>
        One Plus at 30 cm, combined (measured).
      </text>
      <text x={PX} y={450} fontSize="12" style={{ fill: 'var(--txt-dim)' }}>
        Area is an estimate of the illuminated patch (~0.12 m²).
      </text>
    </svg>
  );
}
