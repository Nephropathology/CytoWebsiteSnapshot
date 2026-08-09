import React from 'react';
import Pinned from './Pinned.jsx';

/* Variant K "Coherence" signature animation: scatter resolving into a coherent rhythm.
   As you scroll, scattered points converge onto a clean symmetric 12-fold ring while the
   coherent geometry fades in, the idea being your circadian system locking into rhythm.
   Crisp VECTOR only (dots + lines), no blur, deterministic seed (no Math.random). */
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const N = 24;
const SEED = Array.from({ length: N }, (_, i) => ({ a: i * 2.39996, r: 44 + (i % 7) * 24 }));
const BEATS = [
  { h: 'A scattered signal.', p: 'Light reaches your system at every hour and every wavelength, with no order to it.' },
  { h: 'It finds resonance.', p: 'Give the body the right wavelengths at the right time, 660 and 850 nm to recover and darkness to sleep, and the parts begin to line up.' },
  { h: 'A coherent rhythm.', p: 'Day and night stop fighting. The whole pattern settles into one clean, repeating cycle.' },
];

export default function PinnedCoherence({ height = '360vh' }) {
  return (
    <Pinned height={height} className="pin-coh" label="Scattered light resolving into a coherent rhythm">
      {(p) => {
        const o = clamp(p);
        const beat = o < 0.4 ? 0 : o < 0.72 ? 1 : 2;
        const cx = 160, cy = 160, tr = 112;
        const dots = SEED.map((s, i) => {
          const ta = (i / N) * Math.PI * 2;
          const a = s.a + (ta - s.a) * o, r = s.r * 1.25 + (tr - s.r * 1.25) * o;
          return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
        });
        return (
          <div className="coh" style={{ '--o': o.toFixed(3) }}>
            <svg className="coh-svg" viewBox="0 0 320 320" aria-hidden="true">
              <g style={{ opacity: o }}>
                <circle cx={cx} cy={cy} r={tr} fill="none" stroke="var(--accent-vivid)" strokeWidth="1" strokeOpacity="0.45" />
                {Array.from({ length: N / 2 }).map((_, i) => { const a = (i / (N / 2)) * Math.PI * 2; return <line key={i} x1={(cx + Math.cos(a) * tr).toFixed(1)} y1={(cy + Math.sin(a) * tr).toFixed(1)} x2={(cx - Math.cos(a) * tr).toFixed(1)} y2={(cy - Math.sin(a) * tr).toFixed(1)} stroke="var(--accent-vivid)" strokeWidth="0.5" strokeOpacity={0.16 * o} />; })}
              </g>
              {dots.map((d, i) => <circle key={i} cx={d.x.toFixed(1)} cy={d.y.toFixed(1)} r="2.4" fill="var(--accent-vivid)" opacity={(0.45 + o * 0.55).toFixed(2)} />)}
              <circle cx={cx} cy={cy} r={(2 + o * 5).toFixed(1)} fill="#ffffff" opacity={(0.35 + o * 0.65).toFixed(2)} />
            </svg>
            <div className="coh-copy">
              {BEATS.map((b, i) => (<div key={i} className="coh-beat" style={{ opacity: beat === i ? 1 : 0 }} aria-hidden={beat !== i}><h2>{b.h}</h2><p className="lead">{b.p}</p></div>))}
            </div>
          </div>
        );
      }}
    </Pinned>
  );
}
