import React from 'react';
import Pinned from './Pinned.jsx';

/* Variant L "Storefront" signature animation: the measured figures reveal. As you scroll,
   the real headline numbers rise + fade in one by one, reinforcing "measured, never
   marketed". Real data only (peak input power, the therapy wavelengths, the block edge,
   the research count). Clean Carbon type, staggered transform, reduced-motion still resolves. */
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const STATS = [
  { n: '506', u: 'W', l: 'Peak input power, the Pentaplex' },   // input watts at the wall, never "output"
  { n: '660 + 850', u: 'nm', l: 'The measured therapy wavelengths' },
  { n: '580', u: 'nm', l: 'CytoSleep blocks flat below this' },
  { n: '~9,000', u: '', l: 'Photobiomodulation studies, 1990 to 2025' },
];

export default function PinnedStats({ height = '320vh' }) {
  return (
    <Pinned height={height} className="pin-stats" label="The measured figures">
      {(p) => {
        const o = clamp(p);
        return (
          <div className="lstats">
            <p className="eyebrow">Measured, never marketed</p>
            <h2 className="lstats-h">The numbers are <b>real.</b></h2>
            <div className="lstats-grid">
              {STATS.map((s, i) => {
                const t = clamp((o - i * 0.16) / 0.24);
                return (
                  <div key={i} className="lstat" style={{ opacity: t, transform: `translateY(${((1 - t) * 18).toFixed(1)}px)` }}>
                    <div className="lstat-n tnum">{s.n}{s.u && <em>{s.u}</em>}</div>
                    <div className="lstat-l">{s.l}</div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }}
    </Pinned>
  );
}
