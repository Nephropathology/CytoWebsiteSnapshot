import React from 'react';
import { PANELS } from '../realdata.js';

/* PhotonBeamCone -- lab mechanic converted from the standalone demo
   scroll-anim-gallery-2026-07-08/photon-beam-cone.html.

   MECHANIC (unchanged idea): the SAME photon flux, narrowed. As progress runs,
   the emitter's beam narrows from the wide family angle to the narrow family
   angle; the spot on the target plane shrinks and the irradiance concentrates.
   Flux is conserved -- fewer, tighter rays hit a smaller area harder.

   REAL DATA. The two beam angles are the REAL PANELS.beam_deg specs: the wide
   Zero / Pentaplex run a 60 degree beam, the One / One Plus / Duplex / Triplex
   run a 30 degree beam (both read from realdata.js, never hard-coded). The
   concentration factor is pure geometry: for a point source the spot area scales
   with tan(half-angle)^2, so narrowing 60->30 (half 30->15) concentrates by
   (tan30/tan15)^2 ~ x4.6. That ratio is GEOMETRIC / illustrative (declared
   in-render), not a measured irradiance value -- the measured falloff lives in
   the IrradianceField station (distance, not beam angle).

   LAB CONTRACT. Pure function of `progress` (0..1). The demo's autonomous photon
   flow (a per-frame travel clock) and its 0.1 Hz emitter breath are removed: the
   photons here sit at FIXED seeded positions along their rays, so the whole frame
   is a function of the beam angle alone. Channels: scale (cone/spot), translate
   (photon positions follow the angle), opacity. No rotation, no flash. */

function mulberry32(a) {
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const DEG = Math.PI / 180;

// real family beam angles (FULL beam), from PANELS.beam_deg
const BEAM_WIDE = PANELS.find((m) => m.id === 'zero').beam_deg; // 60
const BEAM_NARROW = PANELS.find((m) => m.id === 'one').beam_deg; // 30
const HALF_WIDE = (BEAM_WIDE / 2) * DEG; // 30 deg half-angle
const HALF_NARROW = (BEAM_NARROW / 2) * DEG; // 15 deg half-angle

const VB_W = 1200;
const VB_H = 420;
const EMIT_X = 90;
const EMIT_Y = 210;
const TARG_X = 430;
const CONE_W = TARG_X - EMIT_X; // 340
const WIDE_SPREAD = Math.tan(HALF_WIDE) * CONE_W; // ~196 (target half-height, wide)

// fixed seeded photon field: normalized ray coord u in [-1,1] + fixed travel t
const NPH = 200;
const PU = new Float32Array(NPH);
const PT = new Float32Array(NPH);
const PNIR = new Uint8Array(NPH); // ~1/9 are the 850 nm through-line
(function seed() {
  const r = mulberry32(70801);
  for (let i = 0; i < NPH; i += 1) { PU[i] = r() * 2 - 1; PT[i] = 0.04 + 0.94 * r(); PNIR[i] = i % 9 === 0 ? 1 : 0; }
}());

export const meta = {
  name: 'PhotonBeamCone',
  referent:
    'Beam-angle concentration: the same conserved photon flux narrowed from the real 60 degree Zero/Pentaplex beam to the real 30 degree One/Duplex/Triplex beam (PANELS.beam_deg). The spot shrinks and the irradiance concentrates by tan(half)^2 geometry (~x4.6), labelled geometric/illustrative in-render; the measured distance falloff is the separate IrradianceField station.',
  selfAssessment:
    'Converted and verified by reading, not by a shot: pure in progress (the demo\'s per-frame photon flow and emitter breath are gone; photons sit at fixed seeded ray positions), and every static frame is coherent -- the cone half-angle, spot band, photon rays and readouts all derive from the one beam angle, and at p=0/1 the drawn cone lands exactly on the real 60/30 degree family angles. Honest doubts: because a 60 degree beam is genuinely wide, the true-tan cone is short (fills the left ~third) with the HUD filling the right, which is an honest but slightly unbalanced layout; and the x4.6 concentration is exact geometry for a point source, a simplification of a real multi-die panel head, so I kept it explicitly labelled geometric rather than a measured irradiance.',
};

export default function PhotonBeamCone({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const e = smooth(p);
  const beamFull = BEAM_WIDE + (BEAM_NARROW - BEAM_WIDE) * e; // 60 -> 30
  const half = HALF_WIDE + (HALF_NARROW - HALF_WIDE) * e; // 30 -> 15 deg
  const spread = Math.tan(half) * CONE_W; // current target half-height
  const irr = (WIDE_SPREAD / spread) ** 2; // area concentration, geometric
  const spotPct = Math.round((spread / WIDE_SPREAD) * 100);
  const bandAlpha = Math.min(0.5, 0.09 * irr);

  const model = beamFull > 52 ? 'Zero / Pentaplex, 60°' : beamFull > 40 ? 'converging…' : 'One / Duplex / Triplex, 30°';
  const hx = 610; // HUD left edge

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
        aria-label={`A conserved photon beam narrowing from ${BEAM_WIDE} to ${BEAM_NARROW} degrees; current beam ${beamFull.toFixed(1)} degrees, spot ${spotPct} percent, irradiance concentrated ${irr.toFixed(1)} times by geometry.`}
        style={{ display: 'block', inlineSize: '100%', blockSize: 'auto', fontFamily: 'var(--mono)' }}
      >
        {/* target plane (skin), a hard 1px line */}
        <line x1={TARG_X} y1={20} x2={TARG_X} y2={400} stroke="var(--frame)" strokeWidth={1} vectorEffect="non-scaling-stroke" />

        {/* concentrated spot band on the target: brighter as it narrows */}
        <rect
          x={TARG_X - 6} y={EMIT_Y - spread} width={12} height={spread * 2}
          fill="var(--orange)" opacity={bandAlpha.toFixed(3)}
        />
        <rect
          x={TARG_X - 3} y={EMIT_Y - spread} width={3} height={spread * 2}
          fill="var(--orange)" opacity={Math.min(0.9, 0.3 + 0.1 * irr).toFixed(3)}
        />

        {/* cone envelope: true-angle 1px orange linework */}
        <path
          d={`M ${TARG_X} ${EMIT_Y - spread} L ${EMIT_X} ${EMIT_Y} L ${TARG_X} ${EMIT_Y + spread}`}
          fill="none" stroke="var(--orange)" strokeWidth={1} opacity={0.6} vectorEffect="non-scaling-stroke"
        />

        {/* photons streaming down the straight rays (fixed seeded positions) */}
        {Array.from({ length: NPH }, (_, i) => {
          const a = PU[i] * half;
          const t = PT[i];
          const x = EMIT_X + t * CONE_W;
          const y = EMIT_Y + Math.tan(a) * (t * CONE_W);
          const fade = 1 - Math.abs(PU[i]) * 0.35;
          return (
            <rect
              key={i}
              x={x - 1.6} y={y - 1.6} width={3.2} height={3.2}
              fill={PNIR[i] ? 'var(--purple)' : 'var(--orange)'}
              opacity={((PNIR[i] ? 0.5 : 0.7) * fade).toFixed(3)}
            />
          );
        })}

        {/* emitter: a hard square z=0 chip with a static glow square (no breath) */}
        <rect x={EMIT_X - 22} y={EMIT_Y - 22} width={44} height={44} fill="var(--orange)" opacity={0.16} />
        <rect x={EMIT_X - 6} y={EMIT_Y - 6} width={12} height={12} fill="var(--orange)" stroke="var(--frame)" strokeWidth={1} />

        {/* HUD readout (right) */}
        <text x={hx} y={70} fontSize={11} fill="var(--txt-dim)" style={{ letterSpacing: '0.14em' }}>THE SAME FLUX, NARROWED</text>
        <line x1={hx} y1={84} x2={1120} y2={84} stroke="var(--line)" strokeWidth={1} vectorEffect="non-scaling-stroke" />

        <text x={hx} y={128} fontSize={12} fill="var(--txt-dim)">BEAM ANGLE (full)</text>
        <text x={1120} y={128} fontSize={20} textAnchor="end" fill="var(--orange)" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {beamFull.toFixed(1)}&#176;
        </text>

        <text x={hx} y={172} fontSize={12} fill="var(--txt-dim)">SPOT WIDTH</text>
        <text x={1120} y={172} fontSize={20} textAnchor="end" fill="var(--orange)" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {spotPct}%
        </text>

        <text x={hx} y={216} fontSize={12} fill="var(--txt-dim)">IRRADIANCE @ target</text>
        <text x={1120} y={216} fontSize={20} textAnchor="end" fill="var(--orange)" style={{ fontVariantNumeric: 'tabular-nums' }}>
          &#215;{irr.toFixed(1)}
        </text>

        <text x={hx} y={260} fontSize={12} fill="var(--txt-dim)">FLUX</text>
        <text x={1120} y={260} fontSize={16} textAnchor="end" fill="var(--txt)">constant (conserved)</text>

        <line x1={hx} y1={286} x2={1120} y2={286} stroke="var(--line)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        <text x={hx} y={314} fontSize={11} fill="var(--txt-dim)">emitting profile</text>
        <text x={1120} y={314} fontSize={14} textAnchor="end" fill="var(--txt)">{model}</text>
        <text x={1120} y={334} fontSize={11} textAnchor="end" fill="var(--txt-dim)">660 nm + 850 nm</text>

        {/* provenance caption */}
        <text x={EMIT_X} y={398} fontSize={10} fill="var(--txt-dim)" opacity={0.9}>
          angles = PANELS.beam_deg (real) &#183; concentration = tan(half)&#178; geometry, illustrative
        </text>
      </svg>
    </div>
  );
}
