import React, { useMemo } from 'react';

/* z<0 DEPTH LAYER, the organic depth that lives BEHIND the rigid Carbon z=0 plane
   (hard constraint 2). Renders a softened hyperbolic field (Poincaré-disk geodesics)
   over an aurora glow, per-variant palette. Tasteful = soft, low-contrast, supportive.
   IMAGE-READY: pass `image` (a 4K gpt-image hyperbolic bg) and it renders that instead
   of the programmatic field, same z<0 slot, once an image-scoped key is available. */
const PALETTES = {
  d: { bg: ['#0a0820', '#05040f'], glow: ['#ffae5e', '#6e5cff', '#1a8cff'], line: 'rgba(180,170,255,0.5)' }, // observatory aurora
  e: { bg: ['#f6f1ea', '#efe7da'], glow: ['#ffd9a8', '#ffc0c8', '#cdb8ff'], line: 'rgba(120,90,70,0.28)' },   // editorial paper-light
  f: { bg: ['#f2f6fb', '#e7eef7'], glow: ['#bfe0ff', '#d6f0e6', '#cdd8ff'], line: 'rgba(60,90,130,0.30)' },   // clinical cool
  g: { bg: ['#1a0f0a', '#0d0805'], glow: ['#ff7a3c', '#ffb06a', '#7a3cff'], line: 'rgba(255,180,120,0.42)' }, // hearth warm
  h: { bg: ['#0c0618', '#06040f'], glow: ['#ff4fa3', '#7a5cff', '#3cf0d0'], line: 'rgba(220,160,255,0.55)' }, // resonance psychedelic
  i: { bg: ['#0e0e12', '#070709'], glow: ['#ff6a2c', '#5a6cff', '#222'], line: 'rgba(255,255,255,0.16)' },    // mono minimal
};

// soft Poincaré-disk geodesics: K boundary points, arcs bow toward the centre (k<1)
function geodesics(cx, cy, R, K, k) {
  const pts = Array.from({ length: K }, (_, i) => { const a = (i / K) * Math.PI * 2; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
  const out = [];
  for (let i = 0; i < K; i++) for (let j = i + 2; j < K; j++) {
    if (i === 0 && j === K - 1) continue;
    const [x1, y1] = pts[i], [x2, y2] = pts[j];
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const ctrlX = cx + (mx - cx) * k, ctrlY = cy + (my - cy) * k;
    out.push(`M${x1.toFixed(0)} ${y1.toFixed(0)} Q${ctrlX.toFixed(0)} ${ctrlY.toFixed(0)} ${x2.toFixed(0)} ${y2.toFixed(0)}`);
  }
  return out;
}

export default function DepthLayer({ variant = 'd', image, dim = 1 }) {
  const p = PALETTES[variant] || PALETTES.d;
  const W = 1600, H = 1000, cx = W / 2, cy = H / 2;
  const arcs = useMemo(() => [
    ...geodesics(cx, cy, 560, 18, 0.5),
    ...geodesics(cx, cy, 380, 12, 0.42),
  ], [cx, cy]);
  if (image) {
    return (
      <div className="depth-layer" aria-hidden="true" style={{ '--dim': dim }}>
        <img className="depth-img" src={image} alt="" />
      </div>
    );
  }
  return (
    <div className="depth-layer" aria-hidden="true" style={{ '--dim': dim }}>
      <svg className="depth-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id={`dg-${variant}`} cx="50%" cy="42%" r="75%">
            <stop offset="0%" stopColor={p.bg[0]} /><stop offset="100%" stopColor={p.bg[1]} />
          </radialGradient>
          <filter id={`db-${variant}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" /></filter>
        </defs>
        <rect width={W} height={H} fill={`url(#dg-${variant})`} />
        {/* aurora glows */}
        <g style={{ mixBlendMode: 'screen' }}>
          <circle cx={W * 0.2} cy={H * 0.22} r={420} fill={p.glow[0]} opacity="0.20" filter={`url(#db-${variant})`} />
          <circle cx={W * 0.82} cy={H * 0.78} r={460} fill={p.glow[1]} opacity="0.18" filter={`url(#db-${variant})`} />
          <circle cx={W * 0.6} cy={H * 0.15} r={300} fill={p.glow[2]} opacity="0.12" filter={`url(#db-${variant})`} />
        </g>
        {/* softened hyperbolic geodesics */}
        <g fill="none" stroke={p.line} strokeWidth="1.1" filter={`url(#db-${variant})`} className="depth-web">
          {arcs.map((d, i) => <path key={i} d={d} opacity={0.5 - (i % 5) * 0.06} />)}
        </g>
      </svg>
      <div className="depth-vignette" />
    </div>
  );
}
