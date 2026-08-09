import React, { useId } from 'react';
import { MARK } from '../realdata.js';
import './CircadianTerminatorGlobe.scss';

/* LAB CONTRACT (src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1); no internal clocks, no rAF, no CSS animation.

   CircadianTerminatorGlobe: the half-lit sphere that is literally inside the
   CytoLED mark, played as a world. progress = solar phase angle 0..180 deg;
   the day/night terminator is the TRUE orthographic shadow line of a sphere,
   a semi-ellipse whose minor axis is R*|cos(phi)| (the classic moon-phase
   construction), sweeping from full day (p=0) to full night (p=1). At p=0.5
   it stands exactly vertical through the disc centre: the logo state, proven
   by an inset that draws the REAL on-disk mark geometry (MARK paths from
   realdata.js). Day face orange (sun/panels), night face purple (moon/glasses).

   Deliberate deviations from the source demo (scroll-anim-gallery-2026-07-08/
   circadian-terminator-globe.html):
   - the demo's ROTATING lat/long graticule is dropped; the graticule here is
     STATIC (the lab motion law forbids rotation sweeps). Only the shading
     sweeps, which is a relight, not a rotation of any element.
   - the demo's 0.1 Hz breathing seam glow is dropped (no internal clocks).
   - per-pixel canvas shading is replaced by two radial gradients + the exact
     terminator ellipse; the gradients are an aesthetic relight (declared in
     the on-render caption), while the terminator curve and the lit-percent
     readout are the real geometry of the drawn sphere. */

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixHex = (a, b, t) => {
  const A = hx(a);
  const B = hx(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
};

const CX = 300;
const CY = 280;
const R = 232;
const RAD = Math.PI / 180;

/* Static graticule of the sphere (orthographic, poles up/down). Meridians
   project to semi-ellipses, parallels to horizontal chords. Fixed forever:
   no rotation, per the motion law. */
const MERIDIANS = [-60, -30, 30, 60].map((lon) => ({
  lon,
  rx: R * Math.sin(Math.abs(lon) * RAD),
  sweep: lon > 0 ? 1 : 0,
}));
const PARALLELS = [-60, -30, 0, 30, 60].map((lat) => ({
  lat,
  y: CY - R * Math.sin(lat * RAD),
  half: R * Math.cos(lat * RAD),
}));

const monoS = (size, extra) => ({ fontFamily: 'var(--mono)', fontSize: size, ...extra });

export const meta = {
  name: 'CircadianTerminatorGlobe',
  referent:
    'The half-lit sphere inside the real CytoLED mark (MARK paths from realdata.js, drawn in the inset): a world seen face-on, its day/night terminator the true orthographic shadow ellipse of a sphere. Progress sweeps solar phase 0 to 180 degrees; at 0.5 the terminator stands exactly vertical through the centre, the logo state. Day face orange (sun/panels), night face purple (moon/glasses): the brand day/night product axis as one spherical relight.',
  selfAssessment:
    'Judged by construction, not screenshot: the moon-phase arc math is standard and pure in progress, the graticule is static (the demo rotated it; the motion law forbids that, so the spin is deliberately gone and the piece is now relight-only), and the radial-gradient shading is a declared aesthetic stand-in for real Lambert falloff. Honest doubt: it shares the day/night-terminator family with the existing TerminatorSweep (flat line over the panel lineup); the sphere + logo-state anchor is what earns it a separate bench slot, and if the bench reads them as one concept this one should be the cut.',
};

export default function CircadianTerminatorGlobe({ progress = 0 }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const dayId = `ctg-day-${uid}`;
  const nightId = `ctg-night-${uid}`;
  const clipId = `ctg-nclip-${uid}`;

  const p = clamp01(Number(progress) || 0);
  const phi = p * Math.PI;
  const cosF = Math.cos(phi);
  const sinF = Math.sin(phi);
  const litFrac = (1 + cosF) / 2; // true lit fraction of the visible disc
  const rx = R * Math.abs(cosF); // terminator semi-minor axis
  const sweepT = cosF > 0 ? 1 : 0;
  const showNight = p > 0.002;

  /* night region = left limb semicircle + terminator semi-ellipse back up */
  const nightD = `M ${CX} ${CY - R} A ${R} ${R} 0 0 0 ${CX} ${CY + R} A ${rx.toFixed(2)} ${R} 0 0 ${sweepT} ${CX} ${CY - R} Z`;
  const seamD = `M ${CX} ${CY + R} A ${rx.toFixed(2)} ${R} 0 0 ${sweepT} ${CX} ${CY - R}`;
  const seamCol = mixHex('#ff8a3c', '#9a78ff', p);
  const seamOp = 0.25 + 0.65 * sinF;

  /* gradient foci track the (anti)solar point across the visible face */
  const dayFx = CX + R * Math.sin(Math.min(phi, Math.PI / 2));
  const nightFx = CX - R * (phi < Math.PI / 2 ? 1 : sinF);

  const logoAlign = clamp01(1 - Math.abs(p - 0.5) / 0.06);
  const isDay = litFrac >= 0.5;
  const tagCol = isDay ? '#ff6a2c' : '#9a78ff';

  return (
    <div className="ctglobe">
      <svg
        className="ctglobe-svg"
        viewBox="0 0 1000 560"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`Half-lit globe at solar phase ${(p * 180).toFixed(0)} degrees: ${(litFrac * 100).toFixed(0)} percent of the visible disc lit. At progress 0.5 the terminator is the vertical line of the CytoLED mark.`}
      >
        <defs>
          <radialGradient id={dayId} gradientUnits="userSpaceOnUse" cx={dayFx.toFixed(1)} cy={CY} r={2 * R}>
            <stop offset="0" stopColor="#f7d9b0" />
            <stop offset="0.55" stopColor="#ff8a3c" />
            <stop offset="1" stopColor="#e04800" />
          </radialGradient>
          <radialGradient id={nightId} gradientUnits="userSpaceOnUse" cx={nightFx.toFixed(1)} cy={CY} r={2 * R}>
            <stop offset="0" stopColor="#0c0716" />
            <stop offset="0.55" stopColor="#241a44" />
            <stop offset="1" stopColor="#7a52ff" />
          </radialGradient>
          {showNight && (
            <clipPath id={clipId}>
              <path d={nightD} />
            </clipPath>
          )}
        </defs>

        {/* z=0 square aperture around the round depth */}
        <rect x={CX - R - 30} y={CY - R - 30} width={2 * R + 60} height={2 * R + 60} fill="none" stroke="var(--frame)" strokeWidth="1" vectorEffect="non-scaling-stroke" />

        {/* day face, then the true night region over it */}
        <circle cx={CX} cy={CY} r={R} fill={`url(#${dayId})`} />
        {showNight && <path d={nightD} fill={`url(#${nightId})`} />}

        {/* STATIC graticule: warm on the day face, lavender re-inked on night */}
        <g stroke="#b23200" strokeOpacity="0.28" strokeWidth="1" fill="none">
          <line x1={CX} y1={CY - R} x2={CX} y2={CY + R} vectorEffect="non-scaling-stroke" />
          {MERIDIANS.map((m) => (
            <path key={m.lon} d={`M ${CX} ${CY - R} A ${m.rx.toFixed(2)} ${R} 0 0 ${m.sweep} ${CX} ${CY + R}`} vectorEffect="non-scaling-stroke" />
          ))}
          {PARALLELS.map((q) => (
            <line key={q.lat} x1={(CX - q.half).toFixed(1)} y1={q.y.toFixed(1)} x2={(CX + q.half).toFixed(1)} y2={q.y.toFixed(1)} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
        {showNight && (
          <g clipPath={`url(#${clipId})`} stroke="#b9a8ff" strokeOpacity="0.3" strokeWidth="1" fill="none">
            <line x1={CX} y1={CY - R} x2={CX} y2={CY + R} vectorEffect="non-scaling-stroke" />
            {MERIDIANS.map((m) => (
              <path key={m.lon} d={`M ${CX} ${CY - R} A ${m.rx.toFixed(2)} ${R} 0 0 ${m.sweep} ${CX} ${CY + R}`} vectorEffect="non-scaling-stroke" />
            ))}
            {PARALLELS.map((q) => (
              <line key={q.lat} x1={(CX - q.half).toFixed(1)} y1={q.y.toFixed(1)} x2={(CX + q.half).toFixed(1)} y2={q.y.toFixed(1)} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
        )}

        {/* the terminator seam itself, warming orange to purple across the day */}
        <path d={seamD} fill="none" stroke={seamCol} strokeWidth="1.5" strokeOpacity={seamOp.toFixed(3)} vectorEffect="non-scaling-stroke" />
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#b9a8ff" strokeOpacity="0.3" strokeWidth="1" vectorEffect="non-scaling-stroke" />

        {/* instrument column */}
        <text x="620" y="70" fill="var(--txt-dim)" style={monoS(13, { letterSpacing: '0.14em' })}>SOLAR PHASE</text>
        <text x="620" y="114" fill="var(--txt)" style={monoS(40)}>{(p * 180).toFixed(1)}&deg;</text>

        <text x="620" y="152" fill="var(--txt-dim)" style={monoS(12, { letterSpacing: '0.08em' })}>VISIBLE DISC LIT (drawn-sphere geometry)</text>
        <rect x="620" y="162" width="300" height="20" fill="none" stroke="var(--frame)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <rect x="620" y="162" width={(300 * litFrac).toFixed(1)} height="20" fill={isDay ? '#ff6a2c' : '#7a52ff'} />
        <text x="920" y="204" textAnchor="end" fill="var(--txt)" style={monoS(18)}>{(litFrac * 100).toFixed(1)} %</text>

        <rect x="620" y="226" width="160" height="34" fill="none" stroke={tagCol} strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <text x="700" y="248" textAnchor="middle" fill={tagCol} style={monoS(15, { letterSpacing: '0.1em' })}>{isDay ? 'DAY FACE' : 'NIGHT FACE'}</text>

        {/* the REAL mark from disk: this globe's p = 0.5 state */}
        <text x="620" y="306" fill="var(--txt-dim)" style={monoS(12, { letterSpacing: '0.08em' })}>THE MARK: this globe at p = .500</text>
        <g transform="translate(620 322) scale(0.155)">
          <path d={MARK.crescent} fill="var(--txt-dim)" opacity="0.4" />
          <path d={MARK.halfdisc} fill="#ff6a2c" opacity={(0.2 + 0.8 * logoAlign).toFixed(3)} />
        </g>

        <text x="620" y="506" fill="var(--txt-dim)" opacity="0.8" style={monoS(12)}>Shading gradients are an aesthetic relight; the terminator</text>
        <text x="620" y="524" fill="var(--txt-dim)" opacity="0.8" style={monoS(12)}>curve and lit % are the drawn sphere&apos;s real geometry.</text>
      </svg>
    </div>
  );
}
