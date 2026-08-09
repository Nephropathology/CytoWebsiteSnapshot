import React from 'react';
import Pinned from './Pinned.jsx';

/* Variant J "Almanac" signature animation: the arc of a real circadian day. As you
   scroll, the sun travels its arc from sunrise to sunset, then the moon rises; the two
   CytoLED windows light up on the timeline below: the evening RECOVER window (660/850 nm
   panels) and the night PROTECT window (CytoSleep glasses). The motion IS the idea, where
   each product belongs in a day of light. Reduced-motion: progress still resolves the
   beats, so meaning never depends on the animation. */
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const BEATS = [
  { h: 'A day is a curve of light.', p: 'Bright and blue at noon, warm and low by evening, gone at night. Your body reads every part of it.' },
  { h: 'Evening: recover.', p: 'As the sun drops, red and near-infrared (660 and 850 nm) fit the wind-down. They do not suppress melatonin, so the recovery light belongs here.' },
  { h: 'Night: protect.', p: 'After dark, CytoSleep removes the wakeful blue and green your screens still throw, flat to 580 nm, so the dark stays dark.' },
];

export default function SunArc({ height = '360vh' }) {
  return (
    <Pinned height={height} className="pin-arc" label="The arc of a circadian day">
      {(p) => {
        const o = clamp(p);
        const cx = 210, R = 150, hor = 162;
        const sunT = clamp(o / 0.58);
        const theta = sunT * Math.PI;
        const sx = cx - R * Math.cos(theta), sy = hor - R * Math.sin(theta);
        const arcD = `M${cx - R} ${hor} A ${R} ${R} 0 0 1 ${sx.toFixed(1)} ${sy.toFixed(1)}`;
        const moonT = clamp((o - 0.6) / 0.4);
        const mx = 70 + moonT * 280, my = hor - Math.sin(moonT * Math.PI) * 64 - 10;
        const beat = o < 0.4 ? 0 : o < 0.72 ? 1 : 2;
        return (
          <div className="arc" style={{ '--o': o.toFixed(3) }}>
            <svg className="arc-svg" viewBox="0 0 420 200" aria-hidden="true">
              <defs>
                <radialGradient id="arcSun" cx="50%" cy="45%" r="55%"><stop offset="0%" stopColor="#ffdca6" /><stop offset="60%" stopColor="#ff9a4c" /><stop offset="100%" stopColor="#e2540a" /></radialGradient>
                <linearGradient id="arcWin" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="rgba(226,84,10,.45)" /><stop offset="100%" stopColor="rgba(226,84,10,0)" /></linearGradient>
              </defs>
              <line x1="22" y1={hor} x2="398" y2={hor} stroke="var(--frame)" strokeWidth="1.4" />
              <path d={`M${cx - R} ${hor} A ${R} ${R} 0 0 1 ${cx + R} ${hor}`} fill="none" stroke="var(--line)" strokeWidth="1.2" strokeDasharray="2 6" />
              <path d={arcD} fill="none" stroke="var(--accent-ink)" strokeWidth="2.4" opacity="0.85" />
              <rect x={cx + R - 74} y={hor - 44} width="68" height="44" fill="url(#arcWin)" opacity={beat >= 1 ? 1 : 0.34} />
              <text x={cx + R - 40} y={hor + 17} textAnchor="middle" fontSize="9" letterSpacing="0.08em" fontWeight="700" fill="var(--accent-ink)" opacity={beat >= 1 ? 1 : 0.62}>RECOVER</text>
              <rect x={cx + R + 8} y={hor - 30} width="58" height="30" fill="rgba(110,60,255,.16)" opacity={beat >= 2 ? 1 : 0.3} />
              <text x={cx + R + 37} y={hor + 17} textAnchor="middle" fontSize="9" letterSpacing="0.08em" fontWeight="700" fill="#7a52ff" opacity={beat >= 2 ? 1 : 0.55}>PROTECT</text>
              {sunT < 1 && <circle cx={sx} cy={sy} r="13" fill="url(#arcSun)" />}
              {moonT > 0 && <g opacity={moonT}><circle cx={mx} cy={my} r="9" fill="#e6ebff" /><circle cx={mx + 3.5} cy={my - 2} r="7.5" fill="var(--surface)" /></g>}
            </svg>
            <div className="arc-copy">
              {BEATS.map((b, i) => (<div key={i} className="arc-beat" style={{ opacity: beat === i ? 1 : 0 }} aria-hidden={beat !== i}><h2>{b.h}</h2><p className="lead">{b.p}</p></div>))}
            </div>
          </div>
        );
      }}
    </Pinned>
  );
}
