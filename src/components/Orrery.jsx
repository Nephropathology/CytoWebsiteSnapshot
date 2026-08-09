import React from 'react';
import Pinned from './Pinned.jsx';
import { DAY_STEPS } from '../realdata.js';

/* VARIANT M "Orrery" signature: the circadian day as a celestial instrument. A real Blender
   armillary (brass rings, orange sun = panels, purple moon = glasses) is the sticky centerpiece;
   scrolling advances through a real day (DAY_STEPS), lighting the matching moment. The day-step
   list is always in the DOM, so it reads with no scroll / reduced motion. */
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const HERO = '/forge-assets/blender/orrery/orrery-hero.png';

export default function Orrery({ height = '360vh' }) {
  const n = DAY_STEPS.length;
  return (
    <Pinned height={height} className="pin-orrery" label="A day on the circadian instrument">
      {(p) => {
        const active = Math.min(n - 1, Math.floor(clamp(p / 0.96) * n));
        // translate-only parallax (never rotation): no angular velocity, so no way to breach the
        // motion-safety cap on a fast scroll. The instrument reads as a fixed celestial object.
        const lift = (clamp(p) - 0.5) * 5;
        const step = DAY_STEPS[active];
        return (
          <div className="orr">
            <div className="orr-stage">
              <img className="orr-img" src={HERO} alt="A brass armillary instrument: an orange sun at the centre and a pale moon on an outer ring" style={{ transform: `translateY(${lift}px)` }} />
              <div className="orr-time tnum" aria-hidden="true">{step.time}</div>
            </div>
            <div className="orr-copy">
              <p className="eyebrow">A day on the instrument</p>
              <h2>The sun recovers. <b>The moon protects.</b></h2>
              <ol className="orr-list">
                {DAY_STEPS.map((s, i) => (
                  <li key={i} className={'orr-step' + (i === active ? ' on' : '')}>
                    <span className="orr-t tnum">{s.time}</span>
                    <div className="orr-step-body"><h3>{s.h}</h3><p>{s.p}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        );
      }}
    </Pinned>
  );
}
