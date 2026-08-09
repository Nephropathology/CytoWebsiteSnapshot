import React from 'react';
import { GLASSES } from '../realdata.js';

/* LAB CONTRACT (see src/pages/Lab.jsx): default export takes { progress } (0..1)
   and is a PURE function of progress (no clocks, no rAF, no CSS animation); the
   Lab owns time. Named `meta` = { name, referent, selfAssessment }.

   MECHANIC (reimplemented from scroll-anim-gallery-2026-07-08/
   spectral-prism-fan.html). A single neutral beam enters a prism and disperses
   into the 380-780 nm spectrum. In the demo the beam fanned as an ANGULAR sweep;
   to stay inside this lab's motion laws (translate / scale / opacity / draw-on,
   NO rotation sweeps) it is re-expressed as a spread onto the horizontal 380-780
   axis: every wavelength's landing point TRANSLATES from the collimated centre
   out to its true axis position as progress runs 0..1, the rays drawing on with
   it. At p=0 all landings coincide (one white beam hitting one point); at p=1 the
   full spectrum lands across the bar. The demo's idle breath (performance.now) is
   removed.

   REAL DATA: 580 nm block edge = GLASSES.block_nm, 610-630 = GLASSES.passband,
   660 nm = the real panel visible-red emitter (850 nm NIR is noted off-axis, it
   does not disperse visibly). The colourbar is the standard wavelength->rgb
   approximation the site charts use (illustrative colour of a real wavelength).

   MOTION: horizontal translate of the landing points + draw-on/opacity of the
   rays. No object rotates; the rays are straight segments from a fixed apex to
   translating endpoints, so the fan opens as a bounded one-way spread whose
   angular rate is trivially under the 0.2 rad/s cap over any lab scrub. */

const W0 = 380;
const W1 = 780;
const BLOCK = GLASSES.block_nm; // 580
const PB = GLASSES.passband; // [610, 630]
const E1 = 660; // panel visible-red emitter (real)

const VB_W = 760;
const VB_H = 300;
const X0 = 48;
const X1 = 712;
const AX = (X0 + X1) / 2; // prism apex x (centre)
const AY = 46; // apex y
const BAR_Y = 234; // spectrum bar (landing plane)
const CENTER = (X0 + X1) / 2;
const Xof = (w) => X0 + ((w - W0) / (W1 - W0)) * (X1 - X0);

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ramp = (v, a, b) => clamp01((v - a) / (b - a));
const easeIO = (v) => (v < 0.5 ? 2 * v * v : 1 - ((-2 * v + 2) ** 2) / 2);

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
  return Math.max(0.22, 0.95 * (1 - (w - 660) / 120));
}

/* rays at 5 nm; landing X interpolates centre -> true axis position */
const RAYS = [];
for (let w = W0; w <= W1; w += 5) {
  RAYS.push({ w, target: Xof(w), color: wl2rgb(w), visA: vis(w) });
}
const TICKS = [W0, 480, BLOCK, E1, 700, W1];

export const meta = {
  name: 'SpectralPrismFan',
  referent:
    'Prism dispersion: one neutral beam refracting into the 380-780 nm spectrum, landing on the axis at its real referent marks (480 nm melanopsin peak, GLASSES.block_nm 580, GLASSES.passband 610-630, the 660 nm panel emitter). It is the "white light carries both the wakeful and the warm bands" idea (realdata MELANOPSIN) shown as a physical split.',
  selfAssessment:
    'Not shot by me (verifier will): pure in progress (removed the demo\'s performance.now breath), coherent at any static p, no idle motion. I deliberately re-expressed the demo\'s angular fan as a horizontal spread onto the 380-780 axis so the animated quantity is a translate of landing points (rays draw on with them) rather than a rotation sweep; the rays are straight lines to a fixed apex so they still change angle, but there is no spinning object and the spread is bounded, one-way and far under 0.2 rad/s across a 20 s scrub. Doubts: at p=0 the overlapping coloured rays sum to a roughly neutral beam rather than a truly white one; the 850 nm NIR emitter cannot disperse visibly so it is only a caption, not a ray; the colourbar is the standard illustrative wavelength approximation, not a measurement.',
};

const ARIA =
  'A single beam disperses through a prism and fans onto the 380 to 780 nanometre spectrum bar, with the 480, 580, 610 to 630 and 660 nanometre marks landing in place.';

export default function SpectralPrismFan({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const e = easeIO(p);
  const landOf = (target) => CENTER + (target - CENTER) * e;
  const markOp = ramp(p, 0.15, 0.5); // marks resolve as the fan opens

  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '47rem', marginInline: 'auto', paddingInline: 'var(--cds-spacing-03)' }}>
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        role="img"
        aria-label={ARIA}
        style={{ display: 'block', inlineSize: '100%', blockSize: 'auto', fontFamily: 'var(--mono)' }}
      >
        <text x={X0} y={20} fontSize={9} fill="var(--txt-dim)" style={{ letterSpacing: '0.12em' }}>
          PRISM DISPERSION
        </text>

        {/* input beam into the apex */}
        <line x1={AX} y1={14} x2={AX} y2={AY} stroke="var(--txt-dim)" strokeWidth={2} opacity={0.7} />
        {/* prism: a hard 1px triangle at the apex (zero radius) */}
        <path d={`M ${AX - 22} ${AY + 26} L ${AX} ${AY - 2} L ${AX + 22} ${AY + 26} Z`} fill="none" stroke="var(--frame)" strokeWidth={1} />

        {/* dispersion rays: apex -> translating landing point */}
        {RAYS.map((r) => {
          const lx = landOf(r.target);
          const a = 0.4 * r.visA * (0.55 + 0.45 * p);
          return <line key={r.w} x1={AX} y1={AY + 26} x2={lx} y2={BAR_Y} stroke={r.color} strokeWidth={2} opacity={a} />;
        })}

        {/* 660 nm emitter ray drawn proud */}
        <line x1={AX} y1={AY + 26} x2={landOf(Xof(E1))} y2={BAR_Y} stroke="var(--accent)" strokeWidth={2.6} opacity={0.5 + 0.45 * p} />

        {/* landing spectrum bar: colour ticks appear at the landing points */}
        {RAYS.map((r) => {
          const lx = landOf(r.target);
          return <rect key={r.w} x={lx - 1.4} y={BAR_Y} width={2.8} height={16} fill={r.color} opacity={(0.85 * r.visA) * ramp(p, 0.05, 0.6)} />;
        })}
        <rect x={X0} y={BAR_Y} width={X1 - X0} height={16} fill="none" stroke="var(--frame)" strokeWidth={1} />

        {/* passband bracket 610-630 on the bar (settles with the fan) */}
        <path
          d={`M ${landOf(Xof(PB[0]))} ${BAR_Y - 3} L ${landOf(Xof(PB[0]))} ${BAR_Y - 8} L ${landOf(Xof(PB[1]))} ${BAR_Y - 8} L ${landOf(Xof(PB[1]))} ${BAR_Y - 3}`}
          fill="none"
          stroke="var(--accent-ink)"
          strokeWidth={1}
          opacity={0.7 * markOp}
        />

        {/* 480 melanopsin + 580 block marks resolve into place */}
        {markOp > 0.01 && (
          <g opacity={markOp}>
            <line x1={landOf(Xof(480))} y1={BAR_Y - 7} x2={landOf(Xof(480))} y2={BAR_Y + 20} stroke="var(--purple)" strokeWidth={1} />
            <text x={landOf(Xof(480))} y={BAR_Y + 32} fontSize={10} textAnchor="middle" fill="var(--purple)">480</text>
            <line x1={landOf(Xof(BLOCK))} y1={BAR_Y - 7} x2={landOf(Xof(BLOCK))} y2={BAR_Y + 20} stroke="var(--txt)" strokeWidth={1} />
            <text x={landOf(Xof(BLOCK))} y={BAR_Y + 32} fontSize={10} textAnchor="middle" fill="var(--txt)">580</text>
            <line x1={landOf(Xof(E1))} y1={BAR_Y - 7} x2={landOf(Xof(E1))} y2={BAR_Y + 20} stroke="var(--accent-ink)" strokeWidth={1} />
            <text x={landOf(Xof(E1))} y={BAR_Y + 32} fontSize={10} textAnchor="middle" fill="var(--accent-ink)">660</text>
          </g>
        )}

        {/* readout */}
        <text x={X1} y={20} fontSize={11} textAnchor="end" fill="var(--txt-dim)" style={{ fontVariantNumeric: 'tabular-nums' }}>
          dispersion {Math.round(p * 100)}% {'·'} 380-780 nm
        </text>
        <text x={X0} y={VB_H - 8} fontSize={9} fill="var(--txt-dim)" opacity={0.9}>
          850 nm NIR panel emitter is invisible and does not disperse (off-axis)
        </text>
      </svg>
    </div>
  );
}
