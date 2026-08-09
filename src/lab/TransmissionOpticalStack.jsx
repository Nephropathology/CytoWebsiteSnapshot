import React from 'react';
import { GLASSES } from '../realdata.js';

/* LAB MECHANIC (2026-07-08): TRANSMISSION · OPTICAL STACK (Beer-Lambert).
   Reimplemented from scroll-anim-gallery-2026-07-08/transmission-optical-stack.html.
   The mechanic is the Beer-Lambert law: stacking n identical absorbing layers
   multiplies transmittance, T(λ) = t(λ)^n. A partial per-layer transmittance that
   is low in blue and high in amber therefore CRUSHES blue as n grows while amber
   survives -- the physics behind why a tinted lens can block short wavelengths and
   keep the warm band. `progress` replaces the original scroll: n = 1 + p*(MAXL-1),
   so p=0 is a single layer (curve == ghost reference) and p=1 is the full stack.

   DATA HONESTY. The per-layer transmittance here is ILLUSTRATIVE, not measured: an
   idealized absorbing acetate (0.50 at 400 nm rising to ~0.985 at 650 nm). It is
   labelled "illustrative" in-render. It is NOT CytoLED's measured lens, because the
   real CytoSleep lens already blocks blue to essentially zero in ONE engineered
   layer (measured flat block to GLASSES.block_nm = 580 nm), so it would show no
   stacking dynamic. This station demonstrates the LAW that motivates that lens; the
   real 580 nm block edge is drawn as the annotated reference the single engineered
   layer already achieves.

   Distinct from SpectrumEater (a measured moving edge eating one band) and
   MelanopsinGate (a biological shutter): the idea unique to this station is the
   MULTIPLICATIVE / exponential stack, T = t^n, and the blue-dies / amber-lives split.

   Contract: pure function of `progress`. No clocks, no rAF, no CSS animation (the
   original's performance.now() "breath" opacity is removed). Coherent at any static
   p. Motion = vertical scale / opacity / draw-on only; no rotation, no flash. */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;

const WMIN = 400, WMAX = 700, MAXL = 8;
const BLOCK = GLASSES.block_nm; // 580 nm, the real measured block edge (annotation only)
const BLUE = 450, AMBER = 640;  // conceptual blue / amber probe wavelengths

/* ILLUSTRATIVE single-layer transmittance of an idealized absorbing acetate (NOT measured) */
function t1(wl) {
  const x = clamp01((wl - 400) / (650 - 400));
  const s = x * x * (3 - 2 * x);
  return lerp(0.50, 0.985, s) * (wl > 650 ? lerp(1, 0.99, (wl - 650) / 50) : 1);
}
const T = (wl, n) => Math.pow(t1(wl), n);

/* wavelength -> approx visible color (same standard ramp as the other stations) */
function wl2rgb(wl) {
  let r = 0, g = 0, b = 0;
  if (wl >= 380 && wl < 440) { r = -(wl - 440) / 60; b = 1; }
  else if (wl < 490) { g = (wl - 440) / 50; b = 1; }
  else if (wl < 510) { g = 1; b = -(wl - 510) / 20; }
  else if (wl < 580) { r = (wl - 510) / 70; g = 1; }
  else if (wl < 645) { r = 1; g = -(wl - 645) / 65; }
  else if (wl <= 780) { r = 1; }
  return `rgb(${(r * 255) | 0},${(g * 255) | 0},${(b * 255) | 0})`;
}

/* plot geometry (viewBox units) */
const VB_W = 900, VB_H = 360;
const X0 = 64, X1 = 864, PT = 62, PB = 250;
const X = (wl) => X0 + ((wl - WMIN) / (WMAX - WMIN)) * (X1 - X0);
const Y = (v) => PB - clamp01(v) * (PB - PT);
const NS = 150; // spectral sample count

const PURPLE = '#7a52ff';  // blue-probe + stacked-glass identity (cool)
const ORANGE = '#ff6a2c';  // amber-probe identity (warm)
const TICKS = [400, BLUE, 520, BLOCK, AMBER, 700];

export const meta = {
  name: 'TransmissionOpticalStack',
  referent:
    'The Beer-Lambert law, T = t(λ)^n: stacking n identical absorbing layers multiplies transmittance, so a per-layer curve that is low in blue and high in amber crushes blue while amber survives -- the physics of why a tinted lens blocks short wavelengths and passes the warm band. The per-layer transmittance is ILLUSTRATIVE (an idealized acetate, not measured); the real CytoSleep lens reaches full block to the measured 580 nm edge in one engineered layer, drawn here as the reference.',
  selfAssessment:
    'Verified by reading the code, not a shot: pure in progress (no clock, no rAF, no CSS animation; the original performance.now() breath opacity is removed), and coherent at any static p because n = 1 + p*(MAXL-1) and every mark is a function of n only. The exponential T = t^n is exact and the blue-collapses / amber-survives split is real physics. Honest caveats: (1) the per-layer transmittance is FABRICATED/illustrative and is labelled as such in-render and in the referent -- I could not wire it to the measured SPECTRA without killing the mechanic, since the real lens already zeroes blue in one layer; (2) this is the third spectral-transmission-curve station (with SpectrumEater and MelanopsinGate), so it earns its place only through the distinct exponential-stacking idea, not novelty of the chart form; (3) the depth-stacked glass glyph is decorative reinforcement of the layer count, kept minimal (square, 1px, no rotation); (4) not yet seen rendered in either theme, so blue-column contrast on a light background is an open question.',
};

export default function TransmissionOpticalStack({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const n = 1 + p * (MAXL - 1); // continuous layer count 1..8

  // spectral fill columns: height = T, color = wavelength, alpha fades as T crushes
  const bars = [];
  for (let i = 0; i < NS; i += 1) {
    const wl = lerp(WMIN, WMAX, i / (NS - 1));
    const tr = T(wl, n);
    bars.push({ wl, x: X(wl), w: (X1 - X0) / (NS - 1) + 1, yv: Y(tr), c: wl2rgb(wl), a: 0.12 + 0.62 * tr });
  }

  // stacked transmission curve
  let curve = '';
  for (let i = 0; i <= NS; i += 1) {
    const wl = lerp(WMIN, WMAX, i / NS);
    curve += `${i ? 'L' : 'M'}${X(wl).toFixed(1)} ${Y(T(wl, n)).toFixed(1)} `;
  }
  // single-layer ghost reference
  let ghost = '';
  for (let i = 0; i <= NS; i += 1) {
    const wl = lerp(WMIN, WMAX, i / NS);
    ghost += `${i ? 'L' : 'M'}${X(wl).toFixed(1)} ${Y(t1(wl)).toFixed(1)} `;
  }

  const tb = T(BLUE, n) * 100;
  const ta = T(AMBER, n) * 100;

  // depth-stack glyph: ceil(n) receding squares, top (arriving) layer fades by frac
  const layers = Math.max(1, Math.ceil(n - 1e-9));
  const frac = n - Math.floor(n);
  const gx = X0 + 52, gy = PT + 58, side = 26;
  const panels = [];
  for (let k = layers - 1; k >= 0; k -= 1) {
    const a = (k === layers - 1 && frac > 0.0001) ? frac : 1;
    const sc = 1 - 0.05 * k;
    panels.push({ k, a, ox: gx - k * 5, oy: gy - k * 5, s: side * sc });
  }

  const probes = [[BLUE, PURPLE, tb], [AMBER, ORANGE, ta]];

  return (
    <div style={{ inlineSize: '100%', maxInlineSize: '48rem', marginInline: 'auto', paddingInline: 'var(--cds-spacing-03)' }}>
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`Beer-Lambert stack of ${n.toFixed(1)} illustrative absorbing layers. Blue transmission at 450 nm is ${tb.toFixed(0)} percent; amber at 640 nm is ${ta.toFixed(0)} percent.`}
        style={{ display: 'block', inlineSize: '100%', blockSize: 'auto', fontFamily: 'var(--mono)' }}
      >
        {/* eyebrow + readouts */}
        <text x={X0} y="24" fontSize="12.5" letterSpacing="0.06em" fill="var(--txt-dim)">OPTICAL STACK &middot; T = t(&#955;)&#8319;</text>
        <text x={X1} y="20" textAnchor="end" fontSize="26" fill="var(--txt)" style={{ fontVariantNumeric: 'tabular-nums' }}>{n.toFixed(1)}</text>
        <text x={X1} y="36" textAnchor="end" fontSize="10" fill="var(--txt-dim)">layers</text>

        {/* plot frame + horizontal grid */}
        <rect x={X0} y={PT} width={X1 - X0} height={PB - PT} fill="none" stroke="var(--line)" strokeWidth="1" />
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <line x1={X0} y1={Y(v)} x2={X1} y2={Y(v)} stroke="var(--line)" strokeOpacity="0.7" strokeWidth="1" />
            <text x={X0 - 9} y={Y(v) + 4} textAnchor="end" fontSize="11" fill="var(--txt-dim)">{v * 100}</text>
          </g>
        ))}

        {/* spectral transmission columns */}
        {bars.map((b) => (
          <rect key={b.wl} x={b.x} y={b.yv} width={b.w} height={PB - b.yv} fill={b.c} opacity={b.a} />
        ))}

        {/* 580 nm measured block edge (the real reference) */}
        <line x1={X(BLOCK)} y1={PT} x2={X(BLOCK)} y2={PB} stroke="var(--txt-dim)" strokeOpacity="0.6" strokeWidth="1" strokeDasharray="2 5" />
        <text x={X(BLOCK) + 5} y={PT + 12} fontSize="9.5" fill="var(--txt-dim)">580 nm &middot; real block edge</text>

        {/* single-layer ghost + stacked curve */}
        <path d={ghost} fill="none" stroke="var(--txt-dim)" strokeOpacity="0.5" strokeWidth="1" strokeDasharray="2 4" />
        <path d={curve} fill="none" stroke="var(--txt)" strokeWidth="2" strokeLinejoin="round" />

        {/* probe wavelengths: dashed line + dot at current transmittance */}
        {probes.map(([wl, col]) => (
          <g key={wl}>
            <line x1={X(wl)} y1={PT} x2={X(wl)} y2={PB} stroke={col} strokeOpacity="0.5" strokeWidth="1" strokeDasharray="3 4" />
            <circle cx={X(wl)} cy={Y(T(wl, n))} r="3.5" fill={col} />
          </g>
        ))}

        {/* depth-stack glyph reinforcing the layer count */}
        {panels.map((pn) => (
          <rect
            key={pn.k}
            x={pn.ox - pn.s / 2}
            y={pn.oy - pn.s / 2}
            width={pn.s}
            height={pn.s}
            fill={PURPLE}
            fillOpacity={0.1 * pn.a}
            stroke={PURPLE}
            strokeOpacity={0.5 * pn.a}
            strokeWidth="1"
          />
        ))}

        {/* wavelength ticks */}
        {TICKS.map((w) => (
          <g key={w}>
            <line x1={X(w)} y1={PB} x2={X(w)} y2={PB + 6} stroke="var(--frame)" strokeWidth="1" />
            <text x={X(w)} y={PB + 20} textAnchor="middle" fontSize="11" fill={w === BLOCK ? 'var(--txt)' : 'var(--txt-dim)'} style={{ fontVariantNumeric: 'tabular-nums' }}>{w}</text>
          </g>
        ))}
        <text x={(X0 + X1) / 2} y={PB + 36} textAnchor="middle" fontSize="11" fill="var(--txt-dim)">Wavelength &middot; nm</text>

        {/* probe readouts + illustrative caption */}
        <g fontSize="11">
          <circle cx={X0 + 6} cy={VB_H - 26} r="3.5" fill={PURPLE} />
          <text x={X0 + 16} y={VB_H - 22} fill="var(--txt-dim)">T@450 <tspan fill="var(--txt)" style={{ fontVariantNumeric: 'tabular-nums' }}>{tb.toFixed(tb < 10 ? 1 : 0)}%</tspan> blue</text>
          <circle cx={X0 + 210} cy={VB_H - 26} r="3.5" fill={ORANGE} />
          <text x={X0 + 220} y={VB_H - 22} fill="var(--txt-dim)">T@640 <tspan fill="var(--txt)" style={{ fontVariantNumeric: 'tabular-nums' }}>{ta.toFixed(0)}%</tspan> amber</text>
        </g>
        <text x={X0} y={VB_H - 6} fontSize="9.5" fill="var(--txt-dim)">Illustrative per-layer transmittance (not measured) &middot; Beer-Lambert. The real lens reaches full block to 580 nm in one engineered layer.</text>
      </svg>
    </div>
  );
}
