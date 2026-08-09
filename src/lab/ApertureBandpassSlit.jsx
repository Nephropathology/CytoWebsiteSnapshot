import React from 'react';
import { SPECTRA, GLASSES } from '../realdata.js';

/* ApertureBandpassSlit (lab contract, see src/pages/Lab.jsx):
   A spectrometer entrance slit sweeps 380 -> 780 nm; wherever it has passed it
   paints the MEASURED CytoSleep transmission: the spectrum strip lights up in
   proportion to the real transmitted fraction, and the transmission curve
   draws on behind the slit. Everything is a PURE function of `progress`
   (no clocks, no rAF, no CSS animation; the demo's 0.1 Hz breath is removed).

   Real data, nothing fabricated (the source demo used an invented piecewise
   T(lambda); this reimplementation replaces it entirely):
   - transmission fraction = SPECTRA.cytosleep[i] / SPECTRA.baseline[i]
     (Hopoocolor OHSP-350F, realdata.js), same noise convention as the site
     charts: where the source lamp is below 0.4 mW/m2/nm the fraction reads 0,
     which in practice means everything below ~420 nm (stated in-render),
   - the 580 nm stop marker is GLASSES.block_nm,
   - the 610-630 nm bracket is GLASSES.passband.

   Motion channels: translate (the slit), draw-on (the curve + the lit strip
   frontier, a 5 nm smoothed edge). No rotation, no flash: at the lab auto
   rate (0.05 progress/s) the slit crosses the frame in 20 s and the only
   luminance change is the strip lighting behind a slow frontier. */

export const meta = {
  name: 'ApertureBandpassSlit',
  referent:
    'The Hopoocolor OHSP-350F measurement of the CytoSleep lens, replayed as the instrument would make it: an entrance slit scans 380-780 nm and paints the MEASURED transmission fraction (SPECTRA.cytosleep / SPECTRA.baseline, realdata.js) as it goes - flat zero to 580 nm (GLASSES.block_nm), open through the 610-630 nm passband (GLASSES.passband) and the red/NIR beyond.',
  selfAssessment:
    'The demo\'s invented piecewise T(lambda) is replaced by the real measured series, its time-based breath is removed, and the slit is pure translate + draw-on in progress; judged by construction, not shot by me. Doubts: it shares its dataset with SpectrumEater (this one plays the data as a measurement scan, SpectrumEater plays it as consumption - distinct mechanics, same truth) and curation may still call that a duplicate; also below ~420 nm the source lamp is too dim to resolve, so the strip honestly shows 0 there by the charts\' convention.',
};

/* ---------- constants and precomputed geometry (module scope, static) ---------- */

const W0 = 380;
const W1 = 780;
const BLOCK = GLASSES.block_nm; // 580
const PB = GLASSES.passband; // [610, 630]
const NEARBLACK = '#0b0912';

const VB_W = 760;
const VB_H = 320;
const X0 = 48;
const X1 = 712;
const CURVE_T = 52;
const CURVE_B = 176;
const CURVE_H = CURVE_B - CURVE_T;
const STRIP_T = 192;
const STRIP_B = 240;
const X = (w) => X0 + ((w - W0) / (W1 - W0)) * (X1 - X0);

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ramp = (v, a, b) => clamp01((v - a) / (b - a));

/* visible-spectrum color for a wavelength (same standard approximation the
   site charts and SpectrumEater use) */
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

/* perceptual visibility fade at the spectrum ends (display honesty only) */
function vis(w) {
  if (w < 400) return 0.35 + 0.6 * ((w - W0) / 20);
  if (w <= 660) return 0.95;
  return Math.max(0.22, 0.95 * (1 - (w - 660) / 120));
}

/* measured transmission fraction at grid index i (charts convention: ignore
   noise where the source lamp itself is below 0.4 mW/m2/nm) */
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

const CURVPTS = SPECTRA.grid.map((w, i) => ({ w, tr: trAt(i) }));
const TICKS = [W0, 480, BLOCK, PB[0], PB[1], 660, 700, W1];

const ARIA =
  'A spectrometer entrance slit scans from 380 to 780 nanometers; behind it the measured CytoSleep transmission is painted: blocked flat to 580 nanometers, open through the 610 to 630 nanometer passband and the red beyond.';

export default function ApertureBandpassSlit({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const slitNm = W0 + p * (W1 - W0);
  const slitX = X(slitNm);
  const tNow = trInterp(slitNm);
  const state = tNow < 0.1 ? 'BLOCKED' : tNow < 0.6 ? 'SHOULDER' : 'PASS';
  const stateFill =
    state === 'PASS' ? 'var(--orange)' : state === 'SHOULDER' ? 'var(--txt)' : 'var(--txt-dim)';

  /* measured curve, drawn on up to the slit, tip interpolated at the exact edge */
  let pts = '';
  for (const q of CURVPTS) {
    if (q.w <= slitNm) {
      pts += `${X(q.w).toFixed(1)},${(CURVE_B - q.tr * CURVE_H).toFixed(1)} `;
    }
  }
  pts += `${slitX.toFixed(1)},${(CURVE_B - tNow * CURVE_H).toFixed(1)}`;
  const showCurve = slitNm > W0 + 4;
  const fillD = showCurve
    ? `M ${X0},${CURVE_B} L ${pts.trim().split(' ').join(' L ')} L ${slitX.toFixed(1)},${CURVE_B} Z`
    : '';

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
        style={{ display: 'block', inlineSize: '100%', blockSize: 'auto', fontFamily: 'var(--mono)' }}
      >
        {/* top readouts */}
        <text x={X0} y={28} fontSize={9} fill="var(--txt-dim)" style={{ letterSpacing: '0.12em' }}>
          SLIT
        </text>
        <text x={X0 + 44} y={29} fontSize={14} fill="var(--txt)" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {Math.round(slitNm)} nm
        </text>
        <text x={X0 + 148} y={29} fontSize={12} fill="var(--txt-dim)" style={{ fontVariantNumeric: 'tabular-nums' }}>
          T {Math.round(tNow * 100)} %
        </text>
        <text x={X1} y={29} fontSize={12} fill={stateFill} textAnchor="end" style={{ letterSpacing: '0.1em' }}>
          {state}
        </text>

        {/* curve panel grid: 0/25/50/75/100 percent guides */}
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <line
            key={f}
            x1={X0}
            y1={CURVE_B - f * CURVE_H}
            x2={X1}
            y2={CURVE_B - f * CURVE_H}
            stroke="var(--frame)"
            strokeWidth={1}
            opacity={f === 0 || f === 1 ? 0.9 : 0.35}
          />
        ))}
        <text x={X0 + 4} y={CURVE_T + 11} fontSize={9} fill="var(--txt-dim)">100%</text>
        <text x={X0 + 4} y={CURVE_B - 4} fontSize={9} fill="var(--txt-dim)">0%</text>

        {/* passband bracket, real GLASSES.passband */}
        <path
          d={`M ${X(PB[0])} ${CURVE_T - 4} L ${X(PB[0])} ${CURVE_T - 10} L ${X(PB[1])} ${CURVE_T - 10} L ${X(PB[1])} ${CURVE_T - 4}`}
          fill="none"
          stroke="var(--txt-dim)"
          strokeWidth={1}
          opacity={0.7}
        />
        <text
          x={(X(PB[0]) + X(PB[1])) / 2}
          y={CURVE_T - 14}
          fontSize={9}
          fill="var(--txt-dim)"
          textAnchor="middle"
        >
          pass {PB[0]}-{PB[1]}
        </text>

        {/* the measured transmission curve, draw-on behind the slit */}
        {showCurve && <path d={fillD} fill="var(--orange)" opacity={0.08} />}
        {showCurve && (
          <polyline
            points={pts}
            fill="none"
            stroke="var(--orange)"
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
        )}
        <rect x={X0} y={CURVE_T} width={X1 - X0} height={CURVE_H} fill="none" stroke="var(--frame)" strokeWidth={1} />

        {/* spectrum strip: lit behind the slit in proportion to MEASURED transmission */}
        <rect x={X0} y={STRIP_T} width={X1 - X0} height={STRIP_B - STRIP_T} fill={NEARBLACK} />
        {SEGS.map((s) => {
          const sf = ramp(slitNm - s.mid, -2.5, 2.5); // 5 nm smoothed frontier
          const op = s.vis * (0.06 + sf * (0.04 + 0.9 * s.tr));
          return (
            <rect
              key={s.w0}
              x={s.x}
              y={STRIP_T}
              width={s.wpx}
              height={STRIP_B - STRIP_T}
              fill={s.color}
              opacity={op.toFixed(3)}
            />
          );
        })}
        <rect x={X0} y={STRIP_T} width={X1 - X0} height={STRIP_B - STRIP_T} fill="none" stroke="var(--frame)" strokeWidth={1} />

        {/* 580 nm block marker, spanning curve and strip */}
        <line
          x1={X(BLOCK)}
          y1={CURVE_T - 4}
          x2={X(BLOCK)}
          y2={STRIP_B + 4}
          stroke="var(--txt-dim)"
          strokeWidth={1}
          strokeDasharray="2 5"
          opacity={0.5}
        />

        {/* the slit itself: purple (the night product doing the measuring), square, 1px */}
        <rect
          x={slitX - 5}
          y={CURVE_T - 6}
          width={10}
          height={STRIP_B - CURVE_T + 12}
          fill="var(--purple)"
          opacity={0.07}
        />
        <rect
          x={slitX - 5}
          y={CURVE_T - 6}
          width={10}
          height={STRIP_B - CURVE_T + 12}
          fill="none"
          stroke="var(--purple)"
          strokeWidth={1}
          opacity={0.85}
        />
        <line x1={slitX} y1={CURVE_T - 6} x2={slitX} y2={STRIP_B + 6} stroke="var(--txt)" strokeWidth={1} opacity={0.9} />

        {/* wavelength ticks */}
        {TICKS.map((w) => (
          <g key={w}>
            <line x1={X(w)} y1={STRIP_B + 6} x2={X(w)} y2={STRIP_B + 12} stroke="var(--frame)" strokeWidth={1} />
            <text
              x={X(w)}
              y={STRIP_B + 26}
              fontSize={10}
              textAnchor="middle"
              fill={w === BLOCK ? 'var(--txt)' : 'var(--txt-dim)'}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {w}
            </text>
          </g>
        ))}

        {/* provenance captions: measured, plus the low-end noise convention */}
        <text x={X0} y={VB_H - 12} fontSize={9} fill="var(--txt-dim)" opacity={0.9}>
          measured: CytoSleep / baseline, Hopoocolor OHSP-350F (source lamp too dim below ~420 nm; shown as 0)
        </text>
        <text x={X1} y={VB_H - 12} fontSize={9} fill="var(--txt-dim)" textAnchor="end" opacity={0.9}>
          {W0}-{W1} nm
        </text>
      </svg>
    </div>
  );
}
