import React, { useId } from 'react';

/* LAB CONTRACT (src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1). No clocks, no rAF, no CSS animation/transition driving
   state; a coherent static frame at ANY progress value. The Lab owns time.

   DOMAIN: vasomotion + release (the vasocomputation story).

   MECHANIC. One vessel, seen along its length, going from SUSTAINED CLENCH to
   one open breath. At progress 0 the wall is a chain of tight constrictions:
   nine narrow throats with small bulges between them (a latched "string of
   beads", high-frequency and choppy), the interior streamlines pinched at every
   throat. Progress is read as the exhale that releases the clench: the many
   throats melt away, the frequency collapses from nine to one, and the vessel
   DILATES into a single slow, wide, symmetric swell with smooth laminar flow.
   The latch points (square markers on each throat) dissolve as they unlatch.

   REFERENT & HONESTY. This renders the brand's formal backbone (CANON's valence
   theory: QRI vasocomputation) as geometry: a stricture pattern annealing into a
   single low-tension breath. The "breath" is depicted as a SPATIAL width
   envelope, not animated, so the component stays a pure function of progress.
   It claims NO measured numbers, so it imports nothing from realdata.js; the
   geometry is illustrative and is LABELLED as such in-render. Motion is
   translate + opacity only (wall reshape, marker fade); no rotation, no flash. */

const TWO_PI = Math.PI * 2;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ss = (t) => { const u = clamp01(t); return u * u * u * (u * (u * 6 - 15) + 10); };

const VB_W = 1000, VB_H = 420;
const X0 = 64, X1 = 936, MIDY = 200;
const N_THROATS = 9;   // constrictions under clench
const SAMP = 200;      // wall samples => smooth walls at any progress

// clench width: nine tight throats (7 px) with 37 px bulges between
const WC_MIN = 7, WC_BULGE = 30;
// release width: one slow symmetric swell, wide (dilated)
const WO_MIN = 46, WO_MAX = 168;

const xAt = (u) => X0 + u * (X1 - X0);
const wClench = (u) => WC_MIN + WC_BULGE * (0.5 - 0.5 * Math.cos(TWO_PI * N_THROATS * u));
const wRelease = (u) => WO_MIN + (WO_MAX - WO_MIN) * (0.5 - 0.5 * Math.cos(TWO_PI * u));
const widthAt = (u, e) => (1 - e) * wClench(u) + e * wRelease(u);

const FRACS = [-0.62, -0.31, 0.31, 0.62]; // interior streamline fractions of the half-width

export const meta = {
  name: 'BreathVesselDilate',
  referent:
    'The brand’s formal backbone rendered as geometry (CANON valence theory: QRI’s vasocomputation hypothesis). Sustained clench = a vessel held as a repeating chain of tight constrictions (a high-frequency stricture "string of beads"); release = the scroll read as an exhale that dilates the vessel into one slow, wide, symmetric breath, the frequency collapsing from many latch points to a single laminar channel. Illustrative brand geometry, labelled in-render; it claims no measured numbers so it imports nothing from realdata.js.',
  selfAssessment:
    'Judged by construction, not by a shot: pure in progress (no clock/rAF/CSS animation), coherent as a still at any p (walls stay inside the frame, widths interpolate monotonically clench->release, throat markers fade to zero at release), translate + opacity only, no rotation, nothing that can flash under a 20 s scrub. Deliberately distinct from ClenchLatticeRelease (this is a 1-D width-profile FREQUENCY-COLLAPSE + dilation of a single vessel, not a 2-D lattice shear-release) and from the coherence/spectrum sets (no interference, no wavelength axis, nothing from realdata.js). Honest doubts, unseen by me: the nine throats may read as decorative ripples rather than "clench" at stage scale, the pinched interior streamlines could crowd into a smudge at p=0, and framing the scroll itself as "the exhale" is a chosen metaphor: the breath is depicted spatially, never animated, which is the honest cost of staying pure in progress.',
};

export default function BreathVesselDilate({ progress = 0 }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const p = clamp01(Number(progress) || 0);
  const e = ss(p);
  const tension = 1 - e;

  // sample the two walls
  const top = [];
  const bot = [];
  for (let s = 0; s <= SAMP; s += 1) {
    const u = s / SAMP;
    const x = xAt(u);
    const half = widthAt(u, e) / 2;
    top.push([x, MIDY - half]);
    bot.push([x, MIDY + half]);
  }
  const topPath = top.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const botPath = bot.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  // closed fill between the walls
  const fillPath = topPath + bot.slice().reverse().map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join('') + 'Z';

  // interior laminar streamlines
  const streamlines = FRACS.map((f) => {
    let d = '';
    for (let s = 0; s <= SAMP; s += 1) {
      const u = s / SAMP;
      const half = widthAt(u, e) / 2;
      d += (s ? 'L' : 'M') + xAt(u).toFixed(1) + ' ' + (MIDY + f * half).toFixed(1);
    }
    return d;
  });

  // latch markers on each throat, dissolving on release
  const throats = Array.from({ length: N_THROATS + 1 }, (_, k) => xAt(k / N_THROATS));
  const markOpacity = (0.65 * tension).toFixed(3);
  const pct = Math.round(tension * 100);

  return (
    <div style={{ inlineSize: '100%', display: 'flex', justifyContent: 'center' }}>
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`Vasomotion clench to release: a vessel at ${pct} percent latch tension dilating from a chain of constrictions into one open breath`}
        style={{ inlineSize: '100%', blockSize: 'auto', maxBlockSize: '300px', display: 'block' }}
      >
        <defs>
          <linearGradient id={`${uid}-fill`} x1="0" y1={MIDY - WO_MAX / 2} x2="0" y2={MIDY + WO_MAX / 2}
            gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: 'var(--accent)' }} stopOpacity="0.03" />
            <stop offset="0.5" style={{ stopColor: 'var(--accent)' }} stopOpacity="0.16" />
            <stop offset="1" style={{ stopColor: 'var(--accent)' }} stopOpacity="0.03" />
          </linearGradient>
        </defs>

        {/* eyebrow / state */}
        <text x={X0} y="30" fontFamily="var(--mono)" fontSize="13" letterSpacing="0.08em"
          style={{ fill: 'var(--accent-ink)' }}>VASOMOTION &middot; CLENCH &rarr; RELEASE</text>
        <text x={X1} y="30" textAnchor="end" fontFamily="var(--mono)" fontSize="12.5"
          style={{ fill: 'var(--txt-dim)' }}>SCROLL = THE EXHALE</text>

        {/* vessel fill */}
        <path d={fillPath} fill={`url(#${uid}-fill)`} />

        {/* dashed centreline */}
        <line x1={X0} y1={MIDY} x2={X1} y2={MIDY} style={{ stroke: 'var(--line)' }}
          strokeWidth="1" strokeDasharray="2 5" />

        {/* interior laminar streamlines */}
        <g fill="none" style={{ stroke: 'var(--accent-vivid)' }} strokeWidth="1.25" opacity="0.55">
          {streamlines.map((d, i) => <path key={i} d={d} />)}
        </g>

        {/* the two vessel walls */}
        <g fill="none" style={{ stroke: 'var(--accent-vivid)' }} strokeWidth="2" strokeLinejoin="round">
          <path d={topPath} />
          <path d={botPath} />
        </g>

        {/* latch markers on the throats, dissolving as they unlatch */}
        <g style={{ fill: 'var(--accent)' }} opacity={markOpacity}>
          {throats.map((x, k) => (
            <rect key={k} x={(x - 2.6).toFixed(1)} y={MIDY - 2.6} width="5.2" height="5.2" />
          ))}
        </g>

        {/* footer: constriction count collapse + tension bar + honesty label */}
        <text x={X0} y={VB_H - 30} fontFamily="var(--mono)" fontSize="12"
          style={{ fill: 'var(--txt)' }}>{N_THROATS} constrictions &rarr; 1 breath</text>
        <text x={X1} y={VB_H - 30} textAnchor="end" fontFamily="var(--mono)" fontSize="12"
          style={{ fill: 'var(--txt-dim)' }}>LATCH {pct}%</text>
        <rect x={X0} y={VB_H - 20} width={X1 - X0} height="5" fill="none"
          style={{ stroke: 'var(--line)' }} strokeWidth="1" />
        <rect x={X0} y={VB_H - 20} width={((X1 - X0) * tension).toFixed(1)} height="5"
          style={{ fill: 'var(--accent)' }} opacity="0.7" />
        <text x={(X0 + X1) / 2} y={VB_H - 4} textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5"
          letterSpacing="0.06em" style={{ fill: 'var(--txt-dim)' }}>
          ILLUSTRATIVE BRAND GEOMETRY &middot; NOT MEASURED DATA
        </text>
      </svg>
    </div>
  );
}
