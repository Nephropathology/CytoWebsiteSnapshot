import React from 'react';

/* Variant K "Coherence" depth (z<0). A CRISP vector symmetric geometry behind the crisp
   Carbon data panels: concentric rings + 12-fold spokes + a flower-of-life lattice, all
   thin strokes at low opacity in ONE accent hue. NO blur, NO gradient mush. Static (a
   moving blurred SVG tanked FPS in D-I; a static crisp vector stays sharp and cheap).
   This is the disciplined version of the depth D-I botched: vector, never an upscaled bitmap. */
const N = 12;
export default function CoherenceField() {
  const cx = 500, cy = 430;
  const spokes = [], rings = [], petals = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    spokes.push(<line key={'s' + i} x1={cx} y1={cy} x2={(cx + Math.cos(a) * 640).toFixed(1)} y2={(cy + Math.sin(a) * 640).toFixed(1)} />);
    petals.push(<circle key={'p' + i} cx={(cx + Math.cos(a) * 150).toFixed(1)} cy={(cy + Math.sin(a) * 150).toFixed(1)} r="150" />);
  }
  for (let r = 75; r <= 600; r += 75) rings.push(<circle key={'r' + r} cx={cx} cy={cy} r={r} />);
  return (
    <svg className="kfield" viewBox="0 0 1000 860" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g className="kfield-petals">{petals}</g>
      <g className="kfield-rings">{rings}</g>
      <g className="kfield-spokes">{spokes}</g>
      <circle className="kfield-core" cx={cx} cy={cy} r="4" />
    </svg>
  );
}
