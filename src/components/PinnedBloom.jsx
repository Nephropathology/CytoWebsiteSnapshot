import React from 'react';
import Pinned from './Pinned.jsx';

/* NEW distinct animation (variant H), THE HYPERBOLIC BLOOM. As you scroll the pinned
   stage, a symmetric petal/geodesic bloom unfolds from the centre (scale + rotate + a
   second counter-rotating ring), while the copy moves from "a signal" → "your system
   resonates" → "a coherent rhythm". The motion IS the idea: order emerging from light. */
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const N = 12;
const PETAL = 'M0,0 C16,-34 16,-66 0,-92 C-16,-66 -16,-34 0,0 Z';
const BEATS = [
  { h: 'Light is a signal.', p: 'Not just brightness, a specific set of wavelengths your cells are built to read.' },
  { h: 'Your system resonates.', p: 'Mitochondria respond to 660 and 850 nm; the circadian clock answers the cool end. The body is tuned to it.' },
  { h: 'A coherent rhythm.', p: 'Give it the right light at the right hour and the whole pattern locks in, recover by day, settle by night.' },
];

export default function PinnedBloom({ height = '360vh' }) {
  return (
    <Pinned height={height} className="pin-bloom" label="How light resonates through the body">
      {(p) => {
        const o = clamp(p);
        const beat = p < 0.4 ? 0 : p < 0.74 ? 1 : 2;
        return (
          <div className="bloom" style={{ '--o': o }}>
            <svg className="bloom-svg" viewBox="-110 -110 220 220" aria-hidden="true">
              <g style={{ transform: `rotate(${o * 24}deg) scale(${0.18 + o * 0.92})` }} className="bloom-ring">
                {Array.from({ length: N }).map((_, i) => (
                  <path key={i} d={PETAL} transform={`rotate(${(i / N) * 360})`} fill="url(#bloomG)" opacity={0.16 + o * 0.5} />
                ))}
              </g>
              <g style={{ transform: `rotate(${-o * 40}deg) scale(${0.1 + o * 0.55})` }} className="bloom-ring2">
                {Array.from({ length: N }).map((_, i) => (
                  <path key={i} d={PETAL} transform={`rotate(${(i / N) * 360 + 15})`} fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="0.8" opacity={o * 0.5} />
                ))}
              </g>
              <circle r={2 + o * 7} fill="#fff" opacity={0.5 + o * 0.5} />
              <defs><radialGradient id="bloomG" cx="50%" cy="20%" r="80%"><stop offset="0%" stopColor="#ff7ad0" /><stop offset="55%" stopColor="#9a6cff" /><stop offset="100%" stopColor="#3cf0d0" /></radialGradient></defs>
            </svg>
            <div className="bloom-copy">
              {BEATS.map((b, i) => (<div key={i} className="bloom-beat" style={{ opacity: beat === i ? 1 : 0 }} aria-hidden={beat !== i}><h2>{b.h}</h2><p className="lead">{b.p}</p></div>))}
            </div>
          </div>
        );
      }}
    </Pinned>
  );
}
