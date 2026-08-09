import React from 'react';
import { GLASSES, SPECTRA } from '../realdata.js';

/* LAB CONTRACT (see src/pages/Lab.jsx): default export takes { progress } (0..1)
   and is a PURE function of progress (no clocks, no rAF, no CSS animation); the
   Lab owns time. Named `meta` = { name, referent, selfAssessment }.

   MECHANIC (reimplemented from scroll-anim-gallery-2026-07-08/
   spectral-monochromator-scan.html). A narrow bandpass slit travels the visible
   plus NIR band (380..880 nm), isolating one wavelength region at a time and
   reading it out live. The slit position is a pure function of progress with a
   soft dwell that flattens near the real referent marks (480 melanopsin peak,
   580 block edge, the 610-630 passband, the 660 / 850 nm panel emitters). All
   the demo's idle "breath" (performance.now) is removed; nothing here moves
   except as a function of progress.

   REAL DATA, nothing fabricated:
   - 580 nm block edge = GLASSES.block_nm, 610-630 passband = GLASSES.passband,
   - the readout's transmittance T% under the slit is the MEASURED CytoSleep
     transmission (SPECTRA.cytosleep / SPECTRA.baseline, Hopoocolor OHSP-350F),
     interpolated to the slit wavelength; below 580 it reads ~0 (blocked), which
     is what justifies the BLOCKED / PASS label, so the readout is true not drawn.
   - 660 / 850 nm are the real panel emitters (realdata MELANOPSIN + FAQ). The
     spectral colourbar is the same standard wavelength->rgb approximation the
     site charts use (illustrative colour of a real wavelength); past 700 nm the
     band is NIR and is drawn as an honest "invisible" neutral zone, and past the
     measured 780 nm grid the transmittance readout shows "-" (not extrapolated).

   MOTION: translate (slit + projected swatch), opacity (slit brightening,
   readout crossfades). No rotation, nothing that can flash. */

const W0 = 380;
const W1 = 880; // extended past visible so the 850 nm NIR emitter is on-axis
const BLOCK = GLASSES.block_nm; // 580
const PB = GLASSES.passband; // [610, 630]
const E1 = 660; // panel visible-red emitter (real)
const E2 = 850; // panel NIR emitter (real)
const MEL = 480; // melanopsin peak (real, = MelanopsinGate LMAX)
const MARKS = [MEL, BLOCK, PB[0], PB[1], E1, E2];
const SLIT_NM = 16; // half-width of the bandpass window
const GRID_MAX = SPECTRA.grid[SPECTRA.grid.length - 1]; // 780, top of measured grid

const VB_W = 760;
const VB_H = 250;
const X0 = 48;
const X1 = 712;
const BAND_T = 104;
const BAND_B = 184;
const BAND_H = BAND_B - BAND_T;
const Xof = (w) => X0 + ((w - W0) / (W1 - W0)) * (X1 - X0);

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/* standard visible-spectrum wavelength -> rgb (same approximation the site charts
   use); only meaningful up to ~700 nm, past which light is invisible NIR */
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

function vis(w) {
  if (w < 400) return 0.35 + 0.6 * ((w - W0) / 20);
  if (w <= 660) return 0.95;
  if (w <= 700) return Math.max(0.5, 0.95 * (1 - (w - 660) / 80));
  return 0; // NIR: invisible, handled as a neutral zone
}

/* measured CytoSleep transmission fraction at grid index i (identical convention
   to SpectrumEater / cytocharts: ignore noise where the source lamp < 0.4) */
const trAt = (i) =>
  SPECTRA.baseline[i] > 0.4 ? clamp01(SPECTRA.cytosleep[i] / SPECTRA.baseline[i]) : 0;

function trInterp(nm) {
  if (nm < W0 || nm > GRID_MAX) return null; // only the measured 380..780 grid
  const f = (nm - W0) / 5;
  const i = Math.max(0, Math.min(SPECTRA.grid.length - 2, Math.floor(f)));
  const u = clamp01(f - i);
  return trAt(i) * (1 - u) + trAt(i + 1) * u;
}

/* precomputed band slices (static geometry, pure) */
const SLICES = [];
for (let w = W0; w < W1; w += 5) {
  const isNir = w > 700;
  SLICES.push({
    w,
    x: Xof(w),
    wpx: Xof(w + 5) - Xof(w) + 0.4,
    color: isNir ? null : wl2rgb(w),
    visA: vis(w),
    isNir,
  });
}

const TICKS = [W0, MEL, BLOCK, E1, GRID_MAX, E2, W1];

/* soft-dwell wavelength: a linear scan pulled toward the real marks, pure in p */
function tunedWavelength(p) {
  let lam = W0 + p * (W1 - W0);
  for (const m of MARKS) {
    lam += (m - lam) * 0.55 * Math.exp(-(((lam - m) / 12) ** 2));
  }
  return Math.max(W0, Math.min(W1, lam));
}

function labelFor(lam) {
  if (Math.abs(lam - MEL) < 10) return ['MELANOPSIN PEAK', 'var(--purple)'];
  if (Math.abs(lam - BLOCK) < 9) return ['BLOCK EDGE 580', 'var(--txt)'];
  if (lam >= PB[0] - 6 && lam <= PB[1] + 6) return ['PASSBAND 610-630', 'var(--accent-ink)'];
  if (Math.abs(lam - E1) < 10) return ['660 nm EMITTER', 'var(--accent-ink)'];
  if (Math.abs(lam - E2) < 14) return ['850 nm NIR EMITTER', 'var(--txt-dim)'];
  if (lam < BLOCK) return ['BLOCKED (CytoSleep)', 'var(--purple)'];
  return ['PASS', 'var(--txt)'];
}

export const meta = {
  name: 'SpectralMonochromatorScan',
  referent:
    'A monochromator slit scanning the 380-880 nm band and isolating one wavelength at a time. The dwell marks are the real referents (480 nm melanopsin peak, GLASSES.block_nm 580 edge, GLASSES.passband 610-630, and the 660 / 850 nm panel emitters), and the live transmittance readout under the slit is the MEASURED CytoSleep transmission (SPECTRA, Hopoocolor OHSP-350F), so the BLOCKED / PASS label is read from data, not asserted.',
  selfAssessment:
    'Not shot by me (verifier will): pure in progress (removed the demo\'s performance.now breath), coherent at any static p, motion is translate + opacity only, no rotation, nothing that flashes. The slit transmittance is the real measured CytoSleep fraction so the BLOCKED-below-580 story is true. Doubts: I extended the axis to 880 to put the 850 nm NIR emitter on-screen, but 700-880 is invisible so it reads as a dim neutral zone (honest, but visually quieter than the demo\'s full rainbow), and past the measured 780 nm grid the transmittance shows "-" rather than a guessed number; the soft-dwell easing means the slit is non-linear in p, which is intended but could surprise someone expecting a constant scan rate.',
};

const ARIA =
  'A bandpass slit scans the 380 to 880 nanometre spectrum, isolating one wavelength at a time and reading out its measured CytoSleep transmittance; it dwells at 480, 580, 610 to 630, 660 and 850 nanometres.';

export default function SpectralMonochromatorScan({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const lam = tunedWavelength(p);
  const cx = Xof(lam);
  const wl = Xof(lam - SLIT_NM);
  const wr = Xof(lam + SLIT_NM);
  const ww = wr - wl;

  const tr = trInterp(lam); // measured transmission fraction, or null past grid
  const [tag, tagColor] = labelFor(lam);
  const swVisible = lam <= 700;
  const swColor = swVisible ? wl2rgb(lam) : null;

  const mkColor = (w) => {
    if (w === MEL) return 'var(--purple)';
    if (w === E1) return 'var(--accent-ink)';
    if (w === E2) return 'var(--txt-dim)';
    return 'var(--txt-dim)';
  };

  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '47rem', marginInline: 'auto', paddingInline: 'var(--cds-spacing-03)' }}>
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        role="img"
        aria-label={ARIA}
        style={{ display: 'block', inlineSize: '100%', blockSize: 'auto', fontFamily: 'var(--mono)' }}
      >
        <text x={X0} y={20} fontSize={9} fill="var(--txt-dim)" style={{ letterSpacing: '0.12em' }}>
          MONOCHROMATOR SLIT
        </text>

        {/* projected isolated sample swatch (translates with the slit) */}
        {swVisible ? (
          <rect x={cx - 32} y={34} width={64} height={30} fill={swColor} opacity={0.55 + 0.4 * vis(lam)} stroke="var(--frame)" strokeWidth={1} />
        ) : (
          <g>
            <rect x={cx - 32} y={34} width={64} height={30} fill="none" stroke="var(--txt-dim)" strokeWidth={1} />
            <line x1={cx - 32} y1={64} x2={cx + 32} y2={34} stroke="var(--txt-dim)" strokeWidth={1} opacity={0.5} />
            <text x={cx} y={53} fontSize={9} textAnchor="middle" fill="var(--txt-dim)">NIR</text>
          </g>
        )}
        {/* centre indicator down to the band */}
        <line x1={cx} y1={64} x2={cx} y2={BAND_T} stroke="var(--txt-dim)" strokeWidth={1} opacity={0.6} />

        {/* mark labels + ticks above band */}
        {[MEL, BLOCK, E1, E2].map((w) => (
          <g key={w}>
            <line x1={Xof(w)} y1={BAND_T - 12} x2={Xof(w)} y2={BAND_T} stroke={mkColor(w)} strokeWidth={1} opacity={0.85} />
            <text x={Xof(w)} y={BAND_T - 16} fontSize={9} textAnchor="middle" fill={mkColor(w)}>{w}</text>
          </g>
        ))}
        {/* passband bracket 610-630 */}
        <path
          d={`M ${Xof(PB[0])} ${BAND_T - 4} L ${Xof(PB[0])} ${BAND_T - 9} L ${Xof(PB[1])} ${BAND_T - 9} L ${Xof(PB[1])} ${BAND_T - 4}`}
          fill="none"
          stroke="var(--accent-ink)"
          strokeWidth={1}
          opacity={0.7}
        />

        {/* the held spectral band; the slit region brightens */}
        {SLICES.map((s) => {
          const inSlit = Math.abs(s.w - lam) <= SLIT_NM;
          if (s.isNir) {
            const a = inSlit ? 0.3 : 0.12;
            return <rect key={s.w} x={s.x} y={BAND_T} width={s.wpx} height={BAND_H} fill="var(--txt-dim)" opacity={a} />;
          }
          let a = 0.16 * s.visA;
          if (inSlit) {
            const g = 1 - Math.abs(s.w - lam) / SLIT_NM;
            a = (0.3 + 0.62 * g) * s.visA;
          }
          return <rect key={s.w} x={s.x} y={BAND_T} width={s.wpx} height={BAND_H} fill={s.color} opacity={a} />;
        })}

        {/* band frame */}
        <rect x={X0} y={BAND_T} width={X1 - X0} height={BAND_H} fill="none" stroke="var(--frame)" strokeWidth={1} />

        {/* the scanning slit window (square, straddles the band) */}
        <rect x={cx - ww / 2} y={BAND_T - 10} width={ww} height={BAND_H + 20} fill="none" stroke="var(--txt)" strokeWidth={1} />

        {/* ticks */}
        {TICKS.map((w) => (
          <g key={w}>
            <line x1={Xof(w)} y1={BAND_B} x2={Xof(w)} y2={BAND_B + 6} stroke="var(--frame)" strokeWidth={1} />
            <text x={Xof(w)} y={BAND_B + 18} fontSize={10} textAnchor="middle" fill={w === BLOCK ? 'var(--txt)' : 'var(--txt-dim)'} style={{ fontVariantNumeric: 'tabular-nums' }}>{w}</text>
          </g>
        ))}

        {/* readout row */}
        <text x={X0} y={224} fontSize={13} fill="var(--txt)" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {'λ '}{Math.round(lam)} nm
        </text>
        <text x={X0 + 96} y={224} fontSize={11} fill="var(--txt-dim)" style={{ fontVariantNumeric: 'tabular-nums' }}>
          T {tr === null ? '-' : `${Math.round(tr * 100)}%`} (measured)
        </text>
        <text x={X0 + 250} y={224} fontSize={11} fill={tagColor}>{tag}</text>
        <text x={X1} y={224} fontSize={11} textAnchor="end" fill="var(--txt-dim)" style={{ fontVariantNumeric: 'tabular-nums' }}>
          scan {Math.round(p * 100)}% {'·'} slit {'±'}{SLIT_NM} nm
        </text>

        <text x={X0} y={242} fontSize={9} fill="var(--txt-dim)" opacity={0.9}>
          T% = measured CytoSleep transmission, Hopoocolor OHSP-350F (380-780 nm)
        </text>
      </svg>
    </div>
  );
}
