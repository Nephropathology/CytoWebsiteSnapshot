import React from 'react';
import Pinned from './Pinned.jsx';

/* DISTINCT pinned animation #1, DOSE vs DISTANCE (A/instrument). As you scroll the
   pinned stage, the panel-to-skin distance sweeps 5→60 cm: a beam cone widens, the
   target dims, and the relative-dose readout falls off by the inverse-square law.
   Mechanic = a measured gauge sweeping, congruent with the Instrument variant.
   Honest: 1/d² physics, anchored to the One Plus 1 cm / 200 cm Sanwa readings. */
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const D0 = 10; // reference distance (cm) where relative dose = 100%

export default function PinnedDose({ height = '320vh' }) {
  return (
    <Pinned height={height} className="pin-dose" label="Dose falls off with distance">
      {(p) => {
        const d = Math.round(5 + clamp(p) * 55);            // 5 → 60 cm
        const rel = Math.round((D0 / d) ** 2 * 100);         // % of the dose at 10 cm
        const bright = Math.max(0.06, Math.min(1, (D0 / d) ** 2));
        const coneW = 18 + clamp(p) * 60;                    // cone widens with distance (%)
        return (
          <div className="pdose">
            <div className="pdose-copy">
              <span className="eyebrow">Measured · inverse-square</span>
              <h2>Distance is the <b>dose dial.</b></h2>
              <p className="lead">Move the panel closer and the light on your skin climbs fast; move it back and it falls just as fast, by the square of the distance. Scroll to sweep it.</p>
            </div>
            <div className="pdose-rig" aria-hidden="true">
              <div className="pdose-panel"><i /><i /><i /><i /><i /><i /></div>
              <div className="pdose-beam" style={{ '--w': coneW + '%', '--a': bright }} />
              <div className="pdose-skin" style={{ '--glow': bright }}><span className="pdose-d tnum">{d} cm</span></div>
            </div>
            <div className="pdose-readout">
              <div className="pdose-num tnum" style={{ color: 'var(--accent-vivid)' }}>{rel}<em>%</em></div>
              <div className="pdose-bar"><i style={{ width: Math.min(100, rel) + '%' }} /></div>
              <p className="pdose-cap">relative dose vs. 10 cm · 1/d² model, anchored to the measured One Plus endpoints</p>
            </div>
          </div>
        );
      }}
    </Pinned>
  );
}
