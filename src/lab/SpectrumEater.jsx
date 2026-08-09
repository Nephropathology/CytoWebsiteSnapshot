import React from 'react';
import { SPECTRA, GLASSES } from '../realdata.js';

/* SpectrumEater (lab contract, see src/pages/Lab.jsx):
   The CytoSleep lens edge eats the 380-780 nm spectrum band from the left.
   Everything is a PURE function of `progress` (no clocks, no CSS animation).

   Real data, nothing fabricated:
   - the stop at 580 nm is GLASSES.block_nm (measured flat-block limit),
   - the 610-630 nm bracket is GLASSES.passband,
   - the purple residue line is the MEASURED CytoSleep transmission fraction
     (SPECTRA.cytosleep / SPECTRA.baseline, Hopoocolor OHSP-350F), which is
     virtually flat zero up to 580 nm. The consumed band collapses down onto
     that measured line.

   Motion channels: translate (edge), vertical scale (slice collapse),
   opacity (crossfades + one completion pulse), draw-on (residue line).
   No rotation anywhere. The completion pulse is a single half-sine spread
   over the last 10 percent of progress (one event; at the lab auto rate of
   0.05 progress/s that is a lone approx 0.3 s-per-phase swell, far under
   the 3 Hz flash cap, and its area is only the 610-630 slice of the band). */

export const meta = {
  name: 'SpectrumEater',
  referent:
    'Measured CytoSleep lens transmission (Hopoocolor OHSP-350F, SPECTRA in realdata): the lens edge consumes the wakeful 380-580 nm band out of the visible spectrum, leaves the real near-zero transmission as a thin purple residue line, stops exactly at 580 nm (GLASSES.block_nm), and the open 610-630 nm passband (GLASSES.passband) answers with one soft pulse at completion.',
  selfAssessment:
    'Not shot by me (verify agent will): phase math verified on paper and by an external GPT-5.5 review (edge lands exactly on 580 nm at p=0.85, the 575-580 segment collapses while 580-585 stays open, the single half-sine pulse spans p 0.90 to 1.00, a lone roughly 2 s swell at the lab auto rate, and any static p is a coherent frame; build, stylelint, copy and motion gates all pass). Doubts: the deep-red 700-780 tail is deliberately faded for visual honesty and could read as already eaten; the pulse peaks at 0.16 overlay opacity and may be too quiet; at p=1 the pulse has decayed to zero, so completion is remembered only by the status readout, not a held highlight.',
};

/* ---------- constants and precomputed geometry (module scope, all static) ---------- */

const W0 = 380;
const W1 = 780;
const BLOCK = GLASSES.block_nm; // 580
const PB = GLASSES.passband; // [610, 630]
const EAT_END = 0.85; // progress at which the edge reaches 580 nm
const FEATHER = 14; // nm, width of the crush front while eating
const NEARBLACK = '#0b0912';
const PURPLE = 'var(--purple)';

const VB_W = 760;
const VB_H = 260;
const X0 = 48;
const X1 = 712;
const BAND_T = 92;
const BAND_B = 192;
const BAND_H = BAND_B - BAND_T;
const X = (w) => X0 + ((w - W0) / (W1 - W0)) * (X1 - X0);

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ramp = (v, a, b) => clamp01((v - a) / (b - a));

/* visible-spectrum color for a wavelength; the same standard approximation the
   site charts use for their wavelength colorbars (cytocharts.js wl2rgb) */
function wl2rgb(wl) {
  let r = 0;
  let g = 0;
  let b = 0;
  if (wl >= 380 && wl < 440) { r = -(wl - 440) / 60; b = 1; }
  else if (wl < 490) { g = (wl - 440) / 50; b = 1; }
  else if (wl < 510) { g = 1; b = -(wl - 510) / 20; }
  else if (wl < 580) { r = (wl - 510) / 70; g = 1; }
  else if (wl < 645) { r = 1; g = -(wl - 645) / 65; }
  else if (wl <= 780) { r = 1; }
  return `rgb(${(r * 255) | 0},${(g * 255) | 0},${(b * 255) | 0})`;
}

/* perceptual visibility fade at the spectrum ends (display honesty only; the
   axis still runs the full 380-780). Same idea as the charts' stripFade. */
function vis(w) {
  if (w < 400) return 0.35 + 0.6 * ((w - W0) / 20);
  if (w <= 660) return 0.95;
  return Math.max(0.22, 0.95 * (1 - (w - 660) / 120));
}

/* measured transmission fraction through the CytoSleep lens at grid index i
   (identical convention to cytocharts.js: ignore noise where the source lamp
   itself is below 0.4 mW/m2/nm) */
const trAt = (i) =>
  SPECTRA.baseline[i] > 0.4
    ? clamp01(SPECTRA.cytosleep[i] / SPECTRA.baseline[i])
    : 0;

function trInterp(nm) {
  const f = (nm - W0) / 5;
  const i = Math.max(0, Math.min(SPECTRA.grid.length - 2, Math.floor(f)));
  const u = clamp01(f - i);
  return trAt(i) * (1 - u) + trAt(i + 1) * u;
}

const SEGS = [];
for (let i = 0; i < SPECTRA.grid.length - 1; i += 1) {
  const w0 = SPECTRA.grid[i];
  const w1 = SPECTRA.grid[i + 1];
  const mid = (w0 + w1) / 2;
  SEGS.push({
    w0,
    x: X(w0),
    wpx: X(w1) - X(w0) + 0.45, // slight overlap so no hairline seams
    mid,
    color: wl2rgb(mid),
    vis: vis(mid),
    tr: (trAt(i) + trAt(i + 1)) / 2,
  });
}
/* residue polyline base points: the measured transmission from 380 up to 580 */
const RESPTS = SPECTRA.grid
  .map((w, i) => ({ w, tr: trAt(i) }))
  .filter((q) => q.w <= BLOCK);

const TICKS = [W0, 480, BLOCK, PB[0], PB[1], W1];

const ARIA =
  'The measured CytoSleep lens edge consumes the visible spectrum from 380 nanometers up to exactly 580, leaving the measured near-zero transmission as a thin purple line; the 610 to 630 nanometer passband stays open and pulses once at completion.';

export default function SpectrumEater({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);

  /* phase 1 (0 .. EAT_END): the edge eats 380 -> 580 with easeInOutSine */
  const t = Math.min(1, p / EAT_END);
  const ease = 0.5 - 0.5 * Math.cos(Math.PI * t);
  const edgeNm = W0 + (BLOCK - W0) * ease; // never exceeds 580
  const edgeX = X(edgeNm);

  /* phase 2 (EAT_END .. 1): edge holds at 580; the crush front sharpens shut,
     then the passband pulses ONCE (half-sine, back to zero at p=1) */
  const k = p <= EAT_END ? 0 : (p - EAT_END) / (1 - EAT_END);
  const F = Math.max(0.5, FEATHER * (1 - ramp(k, 0, 0.4)));
  const pulse = Math.sin(Math.PI * ramp(k, 0.35, 1));

  const crush = (mid) => {
    const r = clamp01((edgeNm - mid) / F);
    return r * r * (3 - 2 * r); // smoothstep, biological ease, no snap
  };

  /* status readout crossfade, pure in p */
  const o1 = 1 - ramp(p, 0.02, 0.07);
  const o2 = ramp(p, 0.02, 0.07) * (1 - ramp(p, EAT_END - 0.04, EAT_END));
  const o3 = ramp(p, EAT_END, EAT_END + 0.07);

  /* residue line: draw-on behind the edge, tip interpolated at the exact edge */
  let res = '';
  for (const q of RESPTS) {
    if (q.w <= edgeNm) {
      res += `${X(q.w).toFixed(1)},${(BAND_B - q.tr * BAND_H).toFixed(1)} `;
    }
  }
  res += `${edgeX.toFixed(1)},${(BAND_B - trInterp(edgeNm) * BAND_H).toFixed(1)}`;
  const resOp = ramp(edgeNm, W0 + 3, W0 + 14);

  return (
    <div
      style={{
        inlineSize: '100%',
        maxInlineSize: '47rem',
        marginInline: 'auto',
        paddingInline: 'var(--cds-spacing-03)',
      }}
    >
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        role="img"
        aria-label={ARIA}
        style={{
          display: 'block',
          inlineSize: '100%',
          blockSize: 'auto',
          fontFamily: 'var(--mono)',
        }}
      >
        {/* top readouts */}
        <text x={X0} y={36} fontSize={9} fill="var(--txt-dim)" style={{ letterSpacing: '0.12em' }}>
          LENS EDGE
        </text>
        <text
          x={X0 + 92}
          y={37}
          fontSize={14}
          fill="var(--txt)"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {Math.round(edgeNm)} nm
        </text>
        {o1 > 0.01 && (
          <text x={X1} y={36} fontSize={10} fill="var(--txt-dim)" textAnchor="end" opacity={o1}>
            source spectrum 380-780 nm
          </text>
        )}
        {o2 > 0.01 && (
          <text x={X1} y={36} fontSize={10} fill="var(--txt-dim)" textAnchor="end" opacity={o2}>
            consuming 380 to 580 nm
          </text>
        )}
        {o3 > 0.01 && (
          <text x={X1} y={36} fontSize={10} fill="var(--txt)" textAnchor="end" opacity={o3}>
            blocked flat to 580 nm, 610-630 open
          </text>
        )}

        {/* passband bracket, real GLASSES.passband */}
        <path
          d={`M ${X(PB[0])} 86 L ${X(PB[0])} 78 L ${X(PB[1])} 78 L ${X(PB[1])} 86`}
          fill="none"
          stroke="var(--txt-dim)"
          strokeWidth={1}
          opacity={0.55 + 0.45 * pulse}
        />
        <text
          x={(X(PB[0]) + X(PB[1])) / 2}
          y={70}
          fontSize={9}
          fill="var(--txt-dim)"
          textAnchor="middle"
          opacity={0.75 + 0.25 * pulse}
        >
          pass {PB[0]}-{PB[1]}
        </text>

        {/* the band: consumed backdrop first, then the collapsing colored slices */}
        {SEGS.map((s) => {
          const c = crush(s.mid);
          const h = BAND_H * ((1 - c) + s.tr * c); // collapses to the MEASURED fraction
          return (
            <g key={s.w0}>
              {c > 0.004 && (
                <rect x={s.x} y={BAND_T} width={s.wpx} height={BAND_H} fill={NEARBLACK} opacity={c} />
              )}
              {h > 0.6 && (
                <rect x={s.x} y={BAND_B - h} width={s.wpx} height={h} fill={s.color} opacity={s.vis} />
              )}
            </g>
          );
        })}

        {/* single completion pulse over the open passband (small area, one event) */}
        {pulse > 0.004 && (
          <rect
            x={X(PB[0])}
            y={BAND_T}
            width={X(PB[1]) - X(PB[0])}
            height={BAND_H}
            fill="#ffffff"
            opacity={0.16 * pulse}
          />
        )}

        {/* thin purple residue line = the measured transmission, flat near zero */}
        {resOp > 0.01 && (
          <polyline
            points={res}
            fill="none"
            stroke={PURPLE}
            strokeWidth={1.5}
            strokeLinejoin="round"
            opacity={resOp}
          />
        )}

        {/* band frame + the 580 nm destination marker */}
        <rect x={X0} y={BAND_T} width={X1 - X0} height={BAND_H} fill="none" stroke="var(--frame)" strokeWidth={1} />
        <line
          x1={X(BLOCK)}
          y1={84}
          x2={X(BLOCK)}
          y2={206}
          stroke="var(--txt-dim)"
          strokeWidth={1}
          strokeDasharray="2 5"
          opacity={0.5}
        />

        {/* the lens edge: purple (the night product), square handle, no rotation */}
        <line x1={edgeX} y1={84} x2={edgeX} y2={206} stroke={PURPLE} strokeWidth={2} />
        <rect x={edgeX - 4} y={76} width={8} height={8} fill={PURPLE} stroke="var(--frame)" strokeWidth={1} />

        {/* wavelength ticks */}
        {TICKS.map((w) => (
          <g key={w}>
            <line x1={X(w)} y1={194} x2={X(w)} y2={200} stroke="var(--frame)" strokeWidth={1} />
            <text
              x={X(w)}
              y={214}
              fontSize={10}
              textAnchor="middle"
              fill={w === BLOCK ? 'var(--txt)' : 'var(--txt-dim)'}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {w}
            </text>
          </g>
        ))}

        {/* provenance caption: this is measured, not drawn */}
        <text x={X0} y={240} fontSize={9} fill="var(--txt-dim)" opacity={0.9}>
          residue line = measured CytoSleep transmission, Hopoocolor OHSP-350F
        </text>
        <text x={X1} y={240} fontSize={9} fill="var(--txt-dim)" textAnchor="end" opacity={0.9}>
          {W0}-{W1} nm
        </text>
      </svg>
    </div>
  );
}
