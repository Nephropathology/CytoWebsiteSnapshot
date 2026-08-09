import React from 'react';
import Pinned from './Pinned.jsx';

/* DISTINCT pinned animation #3, TRANSMISSION CURVE BUILDING (A/instrument glasses).
   As you scroll, the CytoSleep transmission curve DRAWS IN left→right (stroke-dashoffset),
   the blocked region (≤580 nm) fills slate, the warm pass band fills, and a measured
   readout climbs. Mechanic = a plot being drawn, congruent with the Instrument variant. */
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const X580 = 62.5;   // 580 nm as % of the 380–700 axis

export default function PinnedTransmission({ height = '320vh' }) {
  return (
    <Pinned height={height} className="pin-trans" label="How the lens transmits light">
      {(p) => {
        const prog = clamp(p);
        const drawn = X580 + prog * (100 - X580);     // curve drawn out to this x
        const nm = Math.round(380 + Math.min(1, prog / 0.6) * 200);
        return (
          <div className="ptr">
            <div className="ptr-copy">
              <span className="eyebrow">Measured · Hopoocolor OHSP-350F</span>
              <h2>Zero below 580. <b>Open above it.</b></h2>
              <p className="lead">Watch the measured transmission curve build: flat-zero through the wakeful blue and green, then opening into the warm band you can still see by.</p>
              <div className="ptr-readout">Blocking flat to <b className="tnum">{nm} nm</b></div>
            </div>
            <div className="ptr-plot">
              <svg viewBox="0 0 100 62" preserveAspectRatio="none" aria-hidden="true">
                {/* blocked region fill ≤580 */}
                <rect x="0" y="0" width={X580} height="62" fill="rgba(40,46,66,0.16)" />
                {/* warm pass fill, revealed with progress */}
                <clipPath id="ptrClip"><rect x="0" y="0" width={drawn} height="62" /></clipPath>
                <path d="M0,58 L62.5,58 C66,58 70,9 75,7 L100,6 L100,62 L0,62 Z" fill="rgba(255,90,42,0.16)" clipPath="url(#ptrClip)" />
                {/* the curve, drawn in */}
                <path d="M0,58 L62.5,58 C66,58 70,9 75,7 L100,6" fill="none" stroke="var(--accent-vivid)" strokeWidth="2.5" vectorEffect="non-scaling-stroke"
                  pathLength="1" style={{ strokeDasharray: 1, strokeDashoffset: 1 - prog }} />
                <line x1={X580} y1="0" x2={X580} y2="62" stroke="var(--cds-text-secondary)" strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
              </svg>
              <div className="ptr-axis"><span>380 nm</span><span>580 · cutoff</span><span>700 nm</span></div>
            </div>
          </div>
        );
      }}
    </Pinned>
  );
}
