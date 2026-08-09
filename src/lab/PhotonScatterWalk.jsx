import React, { useMemo } from 'react';

/* PhotonScatterWalk -- lab mechanic converted from the standalone demo
   scroll-anim-gallery-2026-07-08/photon-scatter-walk.html.

   MECHANIC (unchanged idea): photons do NOT travel straight through tissue --
   they random-walk. As progress sweeps the wavelength 660 -> 850 nm the reduced
   scattering coefficient drops, the mean free path grows, and the diffuse cloud
   reaches DEEPER. This is the Monte-Carlo diffusion "banana" of tissue optics,
   rendered as a density field of square cells.

   RELATION TO PenetrationDepth. That existing station makes the same 850 > 660
   depth claim with two clean beam bars and explicitly draws NO scattering. This
   station is the other half: the SCATTERING mechanic itself -- the random walk,
   the mean free path, the diffuse cloud -- not a depth bar. I flag the shared
   headline honestly; the curator may still judge them too close.

   DATA HONESTY. mu_s', mu_a and the mean free path here are ILLUSTRATIVE
   literature-typical dermis values (labelled in-render), NOT CytoLED
   measurements. The only load-bearing real claim is the TREND / ordering: 850 nm
   scatters less than 660 nm and so penetrates deeper. Mean depth reached is a
   readout of this illustrative walk, labelled as such.

   LAB CONTRACT. Pure function of `progress` (0..1). The demo builds its cloud by
   integrating over real time into a persistent buffer (not pure); this version
   instead runs a DETERMINISTIC seeded walk to completion for the given progress
   (exactly what the demo's own reduced-motion bake does), memoised on a quantized
   progress so scrubbing is cheap. No clocks, no rAF, no CSS animation; any static
   progress is a coherent frame. Channels: opacity / density only, no rotation,
   no flash. */

function mulberry32(a) {
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

const VB_W = 1200;
const VB_H = 420;
const SRC_X = 600;
const SRC_Y = 64;
const DEPTH_PX = 328; // maps ~12 mm of tissue depth
const PX_PER_MM = DEPTH_PX / 12;

const CELL = 15;
const GX0 = 120;
const GY0 = 48;
const GX = 64; // -> right edge 1080
const GY = 24; // -> bottom edge 408
const REGION_R = GX0 + GX * CELL;
const REGION_B = GY0 + GY * CELL;

// z=0 tissue strata (fraction of depth), labels are schematic layers
const STRATA = [
  { f: 0.0, name: 'epidermis' },
  { f: 0.12, name: 'dermis' },
  { f: 0.46, name: 'deeper tissue' },
];

const M = 150; // walkers
const STEPS = 52; // max steps per walker

// illustrative literature-typical dermis optics, swept 660 -> 850 nm
function optics(pe) {
  const wl = Math.round(660 + (850 - 660) * pe);
  const mus = 18.0 + (10.0 - 18.0) * pe; // reduced scattering, cm^-1
  const mfpMM = 10.0 / mus; // mean free path, mm
  const mua = 0.25 + (0.10 - 0.25) * pe; // absorption, cm^-1
  return { wl, mus, mfpMM, mua };
}

// deterministic seeded random walk -> square-cell density field (pure in pe)
function computeWalk(pe) {
  const O = optics(pe);
  const stepPx = Math.max(2, O.mfpMM * PX_PER_MM);
  const perStepAtten = Math.exp(-O.mua * (O.mfpMM / 10)); // Beer-Lambert per step
  const grid = new Float32Array(GX * GY);
  const rnd = mulberry32(19790101);
  let depthAccum = 0;
  let weightSum = 0;
  let maxD = 0;

  for (let i = 0; i < M; i += 1) {
    let x = SRC_X + (rnd() - 0.5) * 6;
    let y = SRC_Y;
    let a = Math.PI / 2 + (rnd() - 0.5) * 0.5; // initially into the tissue
    let w = 1.0;
    for (let s = 0; s < STEPS; s += 1) {
      a += (rnd() - 0.5) * 1.6; // scattering deflection
      x += Math.cos(a) * stepPx;
      y += Math.sin(a) * stepPx;
      w *= perStepAtten;
      if (x < GX0 || x >= REGION_R || y < SRC_Y - CELL || y >= REGION_B || w < 0.06) break;
      const gx = ((x - GX0) / CELL) | 0;
      const gy = ((y - GY0) / CELL) | 0;
      if (gx >= 0 && gx < GX && gy >= 0 && gy < GY) grid[gy * GX + gx] += w;
      const depthMM = (y - SRC_Y) / PX_PER_MM;
      if (depthMM > 0) { depthAccum += w * depthMM; weightSum += w; if (depthMM > maxD) maxD = depthMM; }
    }
  }

  let peak = 0;
  for (let k = 0; k < grid.length; k += 1) if (grid[k] > peak) peak = grid[k];
  const cells = [];
  if (peak > 0) {
    for (let gy = 0; gy < GY; gy += 1) {
      for (let gx = 0; gx < GX; gx += 1) {
        const d = grid[gy * GX + gx] / peak;
        if (d > 0.035) cells.push({ x: GX0 + gx * CELL, y: GY0 + gy * CELL, op: Math.min(0.85, d * 1.15) });
      }
    }
  }
  const meanDepthMM = weightSum > 0 ? depthAccum / weightSum : 0;
  return { cells, meanDepthMM, ...O };
}

// 660 nm orange -> 850 nm purple (both brand hues), lerped by pe
function cloudColor(pe) {
  const r = Math.round(255 + (110 - 255) * pe);
  const g = Math.round(106 + (60 - 106) * pe);
  const b = Math.round(44 + (255 - 44) * pe);
  return `rgb(${r},${g},${b})`;
}

export const meta = {
  name: 'PhotonScatterWalk',
  referent:
    'Diffuse photon transport in tissue: photons random-walk, and sweeping 660 -> 850 nm lowers the reduced scattering coefficient, grows the mean free path and lets the diffuse cloud reach deeper. The load-bearing real claim is the ordering/trend (850 scatters less, goes deeper); mu_s\', mu_a and mean depth are illustrative literature-typical values, labelled in-render. Shares its headline with the PenetrationDepth station but shows the scattering mechanic (random walk / diffuse cloud), not a depth bar.',
  selfAssessment:
    'Converted and verified by reading, not by a shot: made pure in progress by running the demo\'s own deterministic seeded walk to completion (its reduced-motion bake), memoised on quantized progress, so the same progress gives the same density field and every static frame is coherent; longer mean free path at 850 pushes the cloud measurably deeper. Two honest doubts: (1) the referent overlaps PenetrationDepth\'s 850>660 headline -- I kept the mechanic distinct (Monte-Carlo diffusion cloud vs clean bars) and flagged it, but the curator may still cut one as a concept duplicate; (2) the optics numbers are literature-typical, not CytoLED-measured, so I labelled them illustrative and let only the trend be load-bearing. On a light theme surface the low-opacity cloud cells may read faint; I capped cell opacity at 0.85 to compensate but have not seen it rendered.',
};

export default function PhotonScatterWalk({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const qp = Math.round(p * 40) / 40; // quantize so the walk memoises
  const pe = ease(qp);
  const { cells, meanDepthMM, wl, mus, mfpMM } = useMemo(() => computeWalk(pe), [pe]);
  const color = cloudColor(pe);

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
        aria-label={`Photons random-walking into tissue at ${wl} nanometres; lower scattering at longer wavelengths lets the diffuse cloud reach a mean depth of ${meanDepthMM.toFixed(1)} millimetres.`}
        style={{ display: 'block', inlineSize: '100%', blockSize: 'auto', fontFamily: 'var(--mono)' }}
      >
        {/* z=0 strata lines + labels */}
        {STRATA.map((s) => {
          const y = SRC_Y + s.f * DEPTH_PX;
          return (
            <g key={s.name}>
              <line x1={GX0} y1={y} x2={REGION_R} y2={y} stroke="var(--line)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
              <text x={GX0} y={y - 5} fontSize={10} fill="var(--txt-dim)" opacity={0.85}>{s.name}</text>
            </g>
          );
        })}

        {/* the diffuse cloud: square density cells */}
        {cells.map((c, i) => (
          <rect key={i} x={c.x} y={c.y} width={CELL - 1} height={CELL - 1} fill={color} opacity={c.op.toFixed(3)} />
        ))}

        {/* source aperture: hard square z=0 chip */}
        <rect x={SRC_X - 22} y={SRC_Y - 22} width={44} height={30} fill={cloudColor(pe)} opacity={0.14} />
        <rect x={SRC_X - 7} y={SRC_Y - 9} width={14} height={9} fill="none" stroke="var(--txt)" strokeWidth={1} vectorEffect="non-scaling-stroke" />

        {/* readout */}
        <text x={REGION_R} y={80} fontSize={11} textAnchor="end" fill="var(--txt-dim)" style={{ letterSpacing: '0.12em' }}>PHOTONS RANDOM-WALK</text>
        <g style={{ fontVariantNumeric: 'tabular-nums' }}>
          <text x={REGION_R} y={118} fontSize={12} textAnchor="end" fill="var(--txt-dim)">
            WAVELENGTH <tspan fontSize={16} fill={color}>{wl}</tspan> nm
          </text>
          <text x={REGION_R} y={144} fontSize={12} textAnchor="end" fill="var(--txt-dim)">
            &#956;s&#8242; (scatter) <tspan fontSize={16} fill="var(--txt)">{mus.toFixed(1)}</tspan> cm&#8315;&#185;
          </text>
          <text x={REGION_R} y={170} fontSize={12} textAnchor="end" fill="var(--txt-dim)">
            mean free path <tspan fontSize={16} fill="var(--txt)">{mfpMM.toFixed(2)}</tspan> mm
          </text>
          <text x={REGION_R} y={196} fontSize={12} textAnchor="end" fill="var(--txt-dim)">
            mean depth reached <tspan fontSize={16} fill={color}>{meanDepthMM.toFixed(1)}</tspan> mm
          </text>
        </g>

        {/* provenance caption */}
        <text x={GX0} y={REGION_B + 4} fontSize={10} fill="var(--txt-dim)" opacity={0.9}>
          660 nm scatters more (shallow), 850 nm scatters less (deeper) -- real trend
        </text>
        <text x={REGION_R} y={REGION_B + 4} fontSize={10} textAnchor="end" fill="var(--txt-dim)" opacity={0.9}>
          &#956;s&#8242; / &#956;a illustrative, literature-typical dermis
        </text>
      </svg>
    </div>
  );
}
