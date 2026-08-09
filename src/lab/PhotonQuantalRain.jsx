import React from 'react';

/* PhotonQuantalRain -- lab mechanic converted from the standalone demo
   scroll-anim-gallery-2026-07-08/photon-quantal-rain.html.

   MECHANIC (unchanged idea): light is quantized. A captured frame emerges from
   shot noise as exposure grows -- photons accumulate onto a sensor in arrival
   order and the picture resolves out of the noise. The load-bearing physics is
   real: shot-noise-limited signal-to-noise scales as sqrt(N) photons, so the
   image sharpens quickly at first and then with diminishing returns.

   DATA HONESTY. There is no CytoLED measurement to plot here -- the accumulation
   physics (sqrt(N) SNR, the shot-noise / emerging / resolved regimes) is the real
   content and the N and sqrt(N) readouts are exact. The scene the photons build
   is an ILLUSTRATIVE test target (a central irradiance lobe with a little
   structure), declared as such in-render; it is NOT the brand mark (that is the
   separate DotfieldCoalesce station) and NOT a measured field.

   LAB CONTRACT. Pure function of `progress` (0..1). The photon field is built once
   with a seeded PRNG in fixed arrival order; progress sets N = the count revealed,
   so the same progress always yields the same frame. The demo's 0.1 Hz breath
   vignette is dropped and its "fresh photon" flash is kept only as a scroll-gated
   (progress-gated) brightening of the newest chunk. Channels: opacity / count
   reveal only. No rotation, no time-driven flash. */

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
const SIDE = 356; // sensor square side (viewBox units)
const OX = 84; // sensor left
const OY = (VB_H - SIDE) / 2; // vertically centred
const HX = 560; // HUD left edge

// illustrative test-target intensity: central irradiance lobe + a little structure
function intensity(u, v) {
  const r = Math.hypot(u, v);
  let I = Math.exp(-r * r * 1.7);
  const lobes = [[0.42, -0.28], [0.5, 0.08], [0.38, 0.34]];
  for (const [lx, ly] of lobes) {
    const d = Math.hypot(u - lx, v - ly);
    I += 0.85 * Math.exp(-d * d * 55);
  }
  return I;
}

const TOTAL = 1300; // photons in the full field
const CHUNKS = 52; // arrival-order reveal buckets
const CHUNK_SIZE = TOTAL / CHUNKS; // 25

// rejection-sample photons from the intensity field, in arrival order; bucket
// each chunk into one merged "squares" path (M x y h0.01, square linecaps), split
// into a neutral set + a warm-core set for the brightest (lobe) photons.
const MAIN_D = new Array(CHUNKS).fill('');
const WARM_D = new Array(CHUNKS).fill('');
(function buildField() {
  const rnd = mulberry32(20260708);
  let i = 0;
  let guard = 0;
  while (i < TOTAL && guard < TOTAL * 60) {
    guard += 1;
    const u = rnd() * 2 - 1;
    const v = rnd() * 2 - 1;
    if (u * u + v * v <= 1) { // circular aperture
      const I = intensity(u, v);
      if (rnd() < I / 1.9) {
        const x = (OX + (u * 0.5 + 0.5) * SIDE).toFixed(1);
        const y = (OY + (v * 0.5 + 0.5) * SIDE).toFixed(1);
        const c = Math.min(CHUNKS - 1, Math.floor(i / CHUNK_SIZE));
        if (I > 1.05) WARM_D[c] += `M${x} ${y}h0.01`;
        else MAIN_D[c] += `M${x} ${y}h0.01`;
        i += 1;
      }
    }
  }
}());

const CORNER = 10;
const CORNERS = [
  [OX, OY], [OX + SIDE - CORNER, OY], [OX, OY + SIDE - CORNER], [OX + SIDE - CORNER, OY + SIDE - CORNER],
];

export const meta = {
  name: 'PhotonQuantalRain',
  referent:
    'Shot-noise image formation: light is quantized, so a captured frame emerges from noise as N photons accumulate, with signal-to-noise scaling as sqrt(N). The N and sqrt(N) readouts and the shot-noise/emerging/resolved regimes are the real content; the scene the photons build is an illustrative test target (declared in-render), not the brand mark and not a measured field.',
  selfAssessment:
    'Converted and verified by reading, not by a shot: the photon field is seeded and built once in arrival order, progress only sets how many are revealed, so it is pure in progress and any static frame is coherent (p=0 empty sensor, p=1 the full resolved target); the demo\'s breath vignette is dropped and the fresh-photon flash is now a progress-gated brightening of the newest chunk only. Honest doubts: to stay SVG (not canvas) I merge each arrival chunk into one path and fade the boundary chunk as a whole, so the newest photons appear as a faint band rather than truly one-by-one, an approximation; and the sqrt(N) SNR law is real but the scene is invented, so I leaned on the in-render "illustrative test target" label to keep it honest and distinct from DotfieldCoalesce.',
};

export default function PhotonQuantalRain({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const dose = ease(p);
  const N = Math.round(TOTAL * dose);
  const boundary = Math.min(CHUNKS - 1, Math.floor(N / CHUNK_SIZE));

  const regime = dose < 0.15 ? 'shot-noise limited' : dose < 0.6 ? 'signal emerging' : 'resolved irradiance';

  // per-chunk reveal opacity: full below N, partial at the boundary, hidden above
  const chunkOpacity = (c) => {
    const lo = c * CHUNK_SIZE;
    if (lo + CHUNK_SIZE <= N) return 1;
    if (lo >= N) return 0;
    return clamp01((N - lo) / CHUNK_SIZE);
  };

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
        aria-label={`A shot-noise image forming from ${N} accumulated photons; signal-to-noise scales as the square root of N.`}
        style={{ display: 'block', inlineSize: '100%', blockSize: 'auto', fontFamily: 'var(--mono)' }}
      >
        {/* sensor frame + corner ticks (hard z=0 HUD) */}
        <rect x={OX} y={OY} width={SIDE} height={SIDE} fill="none" stroke="var(--line)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        {CORNERS.map(([x, y], k) => (
          <rect key={k} x={x} y={y} width={CORNER} height={CORNER} fill="none" stroke="var(--frame)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        ))}

        {/* accumulated photons, chunk by chunk in arrival order */}
        {MAIN_D.map((d, c) => {
          const o = chunkOpacity(c);
          if (o <= 0.001 || !d) return null;
          const fresh = c === boundary ? 1.4 : 1;
          return (
            <path
              key={`m${c}`}
              d={d}
              stroke="var(--txt)"
              strokeWidth={3}
              strokeLinecap="square"
              vectorEffect="non-scaling-stroke"
              opacity={Math.min(1, 0.5 * o * fresh).toFixed(3)}
            />
          );
        })}
        {WARM_D.map((d, c) => {
          const o = chunkOpacity(c);
          if (o <= 0.001 || !d) return null;
          return (
            <path
              key={`w${c}`}
              d={d}
              stroke="var(--orange)"
              strokeWidth={3.4}
              strokeLinecap="square"
              vectorEffect="non-scaling-stroke"
              opacity={(0.75 * o).toFixed(3)}
            />
          );
        })}

        {/* HUD readout (right) */}
        <text x={HX} y={70} fontSize={11} fill="var(--txt-dim)" style={{ letterSpacing: '0.14em' }}>LIGHT IS QUANTIZED</text>
        <line x1={HX} y1={84} x2={1120} y2={84} stroke="var(--line)" strokeWidth={1} vectorEffect="non-scaling-stroke" />

        <text x={HX} y={128} fontSize={12} fill="var(--txt-dim)">PHOTONS N</text>
        <text x={1120} y={128} fontSize={22} textAnchor="end" fill="var(--orange)" style={{ fontVariantNumeric: 'tabular-nums' }}>{N}</text>

        <text x={HX} y={172} fontSize={12} fill="var(--txt-dim)">SNR &#8730;N</text>
        <text x={1120} y={172} fontSize={22} textAnchor="end" fill="var(--orange)" style={{ fontVariantNumeric: 'tabular-nums' }}>{Math.sqrt(N).toFixed(1)}</text>

        <text x={HX} y={216} fontSize={12} fill="var(--txt-dim)">EXPOSURE</text>
        <text x={1120} y={216} fontSize={22} textAnchor="end" fill="var(--txt)" style={{ fontVariantNumeric: 'tabular-nums' }}>{dose.toFixed(2)}</text>

        <text x={HX} y={260} fontSize={12} fill="var(--txt-dim)">REGIME</text>
        <text x={1120} y={260} fontSize={15} textAnchor="end" fill="var(--txt)">{regime}</text>

        <line x1={HX} y1={286} x2={1120} y2={286} stroke="var(--line)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        <text x={HX} y={314} fontSize={11} fill="var(--txt-dim)">signal-to-noise scales as &#8730;N (real)</text>
        <text x={HX} y={334} fontSize={11} fill="var(--txt-dim)">scene = illustrative test target</text>

        {/* provenance caption */}
        <text x={OX} y={OY + SIDE + 22} fontSize={10} fill="var(--txt-dim)" opacity={0.9}>
          photons accumulate in arrival order; the picture emerges from shot noise
        </text>
      </svg>
    </div>
  );
}
