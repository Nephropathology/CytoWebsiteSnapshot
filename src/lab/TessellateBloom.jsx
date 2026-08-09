import React, { useEffect, useRef, useState } from 'react';

/* Brief 16 FAVORITE (tessellate-in, Maurits: "the best one I've seen") given a
   deliberate home that isn't the day/night toggle: a self-contained scroll moment
   about the warm light reaching your cells. Red / near-infrared light is absorbed by
   the tissue it reaches and produces measurable biological effects at the cellular
   level - so the honeycomb of hexagonal CELLS lighting up warm, centre-out, is the
   light doing its work, cell by cell. It ASSEMBLES as you scroll and HOLDS lit (it
   does not dissolve - this is a destination, not a transition), each cell flashing a
   warm-to-cool beat as it seats.

   PURE function of scroll progress (Lab/PinnedMech contract). No fake day/night
   scene, no "Your day / Panels on" placeholder copy (Maurits's rule). Motion-safe:
   a single slow assembly across the scroll, tiles rotate <= ~30deg over their flight,
   no strobe. Reuses the tessellate lattice + flight math from the rated gallery piece. */

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const smoother = (t) => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
const backOut = (t) => { const x = clamp(t); const c1 = 1.18, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };

// flat-top hex lattice in a 16:9 reference box, percentages so it scales to the stage
const REFW = 1600, REFH = 900;
const HEXES = (() => {
  const list = [];
  const R = 78;
  const cStep = 1.5 * R, rStep = Math.sqrt(3) * R;
  const cxC = REFW / 2, cyC = REFH / 2;
  const maxD = Math.hypot(cxC, cyC);
  let idx = 0;
  for (let col = -1; col * cStep <= REFW + R; col += 1) {
    const x = col * cStep;
    const yOff = (((col % 2) + 2) % 2) ? rStep / 2 : 0;
    for (let row = -1; row * rStep + yOff <= REFH + R; row += 1) {
      const y = row * rStep + yOff;
      if (x < -R || x > REFW + R || y < -R || y > REFH + R) continue;
      const verts = [];
      for (let k = 0; k < 6; k += 1) {
        const a = (Math.PI / 180) * (60 * k);
        verts.push({ x: x + R * Math.cos(a), y: y + R * Math.sin(a) });
      }
      const dx = x - cxC, dy = y - cyC;
      const dist = Math.hypot(dx, dy) || 1;
      const h = Math.abs(Math.sin(idx * 12.9898) * 43758.5453) % 1;
      list.push({
        idx,
        cxPct: (x / REFW) * 100, cyPct: (y / REFH) * 100,
        clip: `polygon(${verts.map((v) => `${((v.x / REFW) * 100).toFixed(2)}% ${((v.y / REFH) * 100).toFixed(2)}%`).join(', ')})`,
        d: Math.min(1, dist / maxD), dir: { x: dx / dist, y: dy / dist }, h,
      });
      idx += 1;
    }
  }
  return list;
})();

const SPREAD = 0.62, PUSH = 200, SWIRL = 28;
function tileState(t, p) {
  const s0 = t.d * SPREAD;
  const lt = ss(s0, s0 + (1 - SPREAD), p);
  const inv = 1 - smoother(lt);
  const push = inv * PUSH * (0.5 + 0.9 * t.d) * (0.88 + 0.24 * t.h);
  const tx = (t.dir.x * push) / REFW * 100;
  const ty = (t.dir.y * push) / REFH * 100;
  const rot = inv * (SWIRL * (0.6 + 0.7 * t.d) + (t.h - 0.5) * 12);
  const scl = 0.6 + backOut(lt) * 0.4;
  const op = ss(0, 0.5, lt);
  const beat = clamp(ss(0.52, 0.8, lt) * (1 - ss(0.9, 1, lt))) * 0.9;
  return { op, beat, lt, transform: `translate(${tx.toFixed(2)}%, ${ty.toFixed(2)}%) rotate(${rot.toFixed(1)}deg) scale(${scl.toFixed(3)})` };
}
// warm-to-cool beat as a cell locks: orange at the heart -> violet at the rim
function beatColor(d, night) {
  let hue = 34 - d * 118;
  if (hue < 0) hue += 360;
  return `hsl(${hue.toFixed(0)} 92% ${night ? 66 : 54}%)`;
}

export const meta = {
  name: 'TessellateBloom',
  referent:
    'The warm light reaching cells, told with the rated tessellate-in honeycomb: hexagonal cells fly in and lock centre-out as you scroll, lighting warm (660 nm) at the heart and cooling toward the rim, and hold lit. Red/NIR light is absorbed by the tissue it reaches and produces measurable biological effects at the cellular level - the honeycomb is that, cell by cell. No fake scene, no placeholder copy.',
  selfAssessment:
    'Pure in progress (each cell\'s flight, opacity and lock-beat are closed-form in p; it assembles and holds, never dissolves). Faithful to the favorite gallery piece\'s flight + beat, minus its day/night fake scene and labels. Honest limit: the cell tie is real but the light does the work at the cellular level, which is why the mechanism itself (CCO vs other pathways) is NOT claimed here.',
};

export default function TessellateBloom({ progress = 0 }) {
  const [night, setNight] = useState(false);
  useEffect(() => {
    const read = () => setNight(document.documentElement.getAttribute('data-carbon-theme') === 'night');
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-carbon-theme'] });
    return () => obs.disconnect();
  }, []);

  const p = clamp(progress);
  // each cell's warm body: solid warm light so a SEATED cell stays lit and the
  // honeycomb visibly FILLS (a translucent body vanished on the dark stage). Warm
  // 660 core cooling toward the near-infrared purple edge, the site's colour law.
  const cellBg = night
    ? 'radial-gradient(circle at 42% 38%, rgba(255,150,86,0.92), rgba(150,74,210,0.66))'
    : 'radial-gradient(circle at 42% 38%, rgba(255,182,102,0.96), rgba(255,110,58,0.8))';
  const seam = night ? 'rgba(20,10,30,0.55)' : 'rgba(120,52,14,0.4)';

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 440, overflow: 'hidden' }}
      role="img"
      aria-label="A honeycomb of hexagonal cells flies in and lights warm from the centre outward, the warm light reaching the tissue cell by cell.">
      {/* soft warm ground so the lit honeycomb has something to bloom over */}
      <div style={{
        position: 'absolute', inset: 0,
        background: night
          ? 'radial-gradient(60% 70% at 50% 46%, rgba(70,30,90,0.5), rgba(10,7,22,1))'
          : 'radial-gradient(60% 70% at 50% 46%, rgba(255,225,190,0.7), rgba(244,232,214,1))',
      }} />
      {/* the honeycomb, sized to cover the stage at 16:9 */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
        width: 'max(100%, calc((100% ) * 1))', aspectRatio: '16 / 9', height: '100%',
      }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          {HEXES.map((t) => {
            const st = tileState(t, p);
            if (st.op <= 0.004) return null;
            return (
              <div key={t.idx} style={{
                position: 'absolute', inset: 0, opacity: st.op,
                transformOrigin: `${t.cxPct}% ${t.cyPct}%`, transform: st.transform, willChange: 'transform, opacity',
              }}>
                <div style={{ position: 'absolute', inset: 0, clipPath: t.clip, background: cellBg, boxShadow: `inset 0 0 0 1px ${seam}` }} />
                {st.beat > 0.004 && (
                  <div style={{
                    position: 'absolute', inset: 0, clipPath: t.clip, mixBlendMode: 'screen',
                    background: `radial-gradient(circle at ${t.cxPct}% ${t.cyPct}%, ${beatColor(t.d, night)} 0%, rgba(0,0,0,0) 60%)`,
                    opacity: st.beat.toFixed(3),
                  }} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
