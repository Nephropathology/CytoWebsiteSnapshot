import React, { useEffect, useRef, useState } from 'react';
import { useCircadian } from '../circadian.jsx';

/* Brief 16 transition keepers integrated as the DAY<->NIGHT toggle transition, in
   their natural home (the day/night moment). The toggle ROTATES between the two
   translucent keepers so the swap has variety without forcing decorative
   placements elsewhere:
     - tessellate-in (Maurits's favorite, "the best one I've seen"): a honeycomb of
       hexagonal tiles blooms centre-out over the page in the incoming brand tint,
       each cell flashing a warm-to-cool beat as it locks.
     - concentric-rings ("quite nice"): luminous warm rings ripple out from centre,
       the hue rotating orange(front) -> violet(settled) as the wavefront travels,
       inverse-square falloff - the light itself performing the day->night beat.
   (eclipse-swap, the sun=panels / moon=glasses jewel, is reserved for a deliberate
   brand moment, not a random toggle variant.)

   Brief 16 rule: the "Your day / Panels on" placeholder labels are GONE from both -
   pure geometric bloom / ripple over the real page, no fake scenes, no copy. Each
   plays ONCE per toggle (never a repeating/strobing flash), stays translucent (the
   page shows through), and prefers-reduced-motion skips the overlay entirely
   (instant swap). Motion-safety: single ~900ms pass, gentle single luminance swing. */

const DURATION = 900; // ms, one-shot
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const smoother = (t) => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
const backOut = (t) => { const x = clamp(t); const c1 = 1.18, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };

/* ----------------------------------------------------------- tessellate honeycomb */
const REFW = 1600, REFH = 900;
const HEXES = (() => {
  const list = [];
  const R = 132;
  const cStep = 1.5 * R;
  const rStep = Math.sqrt(3) * R;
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
        cxPct: (x / REFW) * 100,
        cyPct: (y / REFH) * 100,
        clip: `polygon(${verts.map((v) => `${((v.x / REFW) * 100).toFixed(2)}% ${((v.y / REFH) * 100).toFixed(2)}%`).join(', ')})`,
        d: Math.min(1, dist / maxD),
        dir: { x: dx / dist, y: dy / dist },
        h,
      });
      idx += 1;
    }
  }
  return list;
})();

const SPREAD = 0.58, PUSH = 220, SWIRL = 30;
function tileState(t, p) {
  const s0 = t.d * SPREAD;
  const lt = ss(s0, s0 + (1 - SPREAD), p);
  const inv = 1 - smoother(lt);
  const push = inv * PUSH * (0.5 + 0.9 * t.d) * (0.88 + 0.24 * t.h);
  const tx = (t.dir.x * push) / REFW * 100;
  const ty = (t.dir.y * push) / REFH * 100;
  const rot = inv * (SWIRL * (0.6 + 0.7 * t.d) + (t.h - 0.5) * 14);
  const scl = 0.62 + backOut(lt) * 0.38;
  const op = ss(0, 0.55, lt);
  const beat = clamp(ss(0.56, 0.82, lt) * (1 - ss(0.9, 1.0, lt))) * 0.9;
  return { op, beat, transform: `translate(${tx.toFixed(2)}%, ${ty.toFixed(2)}%) rotate(${rot.toFixed(1)}deg) scale(${scl.toFixed(3)})` };
}
function beatColor(d, night) {
  let hue = 34 - d * 124;
  if (hue < 0) hue += 360;
  return `hsl(${hue.toFixed(0)} 92% ${night ? 66 : 56}%)`;
}

function TessellateLayer({ p, night }) {
  const tileBg = night
    ? 'linear-gradient(168deg, rgba(28,20,54,0.82) 0%, rgba(20,13,40,0.82) 100%)'
    : 'linear-gradient(168deg, rgba(255,220,170,0.7) 0%, rgba(255,180,120,0.7) 100%)';
  const seam = night ? 'rgba(198,176,255,0.10)' : 'rgba(120,70,190,0.14)';
  return (
    <div style={{
      position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
      width: 'max(100vw, calc(100vh * 16 / 9))', height: 'max(100vh, calc(100vw * 9 / 16))',
    }}>
      {HEXES.map((t) => {
        const st = tileState(t, p);
        if (st.op <= 0.003) return null;
        return (
          <div key={t.idx} style={{
            position: 'absolute', inset: 0, opacity: st.op,
            transformOrigin: `${t.cxPct}% ${t.cyPct}%`, transform: st.transform, willChange: 'transform, opacity',
          }}>
            <div style={{ position: 'absolute', inset: 0, clipPath: t.clip, backgroundImage: tileBg, boxShadow: `inset 0 0 0 1px ${seam}` }} />
            {st.beat > 0.004 && (
              <div style={{
                position: 'absolute', inset: 0, clipPath: t.clip, mixBlendMode: 'screen',
                background: `radial-gradient(circle at ${t.cxPct}% ${t.cyPct}%, ${beatColor(t.d, night)} 0%, rgba(0,0,0,0) 62%)`,
                opacity: st.beat.toFixed(3),
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------- concentric rings */
const ease = (t) => smoother(t);
function ringColor(nightness, night) {
  const hue = ((28 - clamp(nightness) * 120) + 360) % 360; // 28 orange -> 268 violet
  const light = (night ? 60 : 48) + clamp(nightness) * 5;
  return `hsl(${hue.toFixed(1)}, 82%, ${light.toFixed(1)}%)`;
}
function RingsLayer({ p, night }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const W = window.innerWidth, H = window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const cx = W * 0.5, cy = H * 0.45;
    const maxR = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
    const F = ease(clamp(p)) * 1.18;
    const endFade = ss(0, 0.06, p) * ss(0, 0.08, 1 - p);
    const fband = 0.14;
    // additive so the rings are luminous strokes over the page (page shows through)
    ctx.globalCompositeOperation = 'lighter';
    const dr = 1 / 9;
    for (let r = dr; r <= 1.24; r += dr) {
      const rp = r * maxR;
      const nightness = ss(-0.02, 0.42, F - r);
      const ignite = Math.exp(-Math.pow((r - F) / fband, 2));
      const standing = 0.12 / (1 + Math.pow(r * 2.3, 2));
      const aBase = (standing + ignite * 0.8) * endFade;
      if (aBase <= 0.004) continue;
      const col = ringColor(nightness, night);
      ctx.globalAlpha = clamp(aBase * 0.45);
      ctx.strokeStyle = col;
      ctx.lineWidth = 9 + ignite * 10;
      ctx.beginPath(); ctx.arc(cx, cy, rp, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = clamp(aBase);
      ctx.lineWidth = 1.4 + ignite * 2.2;
      ctx.beginPath(); ctx.arc(cx, cy, rp, 0, Math.PI * 2); ctx.stroke();
    }
    // leading warm crest on the front
    if (endFade > 0.01 && F > 0.02 && F < 1.2) {
      const rp = F * maxR;
      ctx.globalAlpha = clamp(0.5 * endFade);
      ctx.strokeStyle = ringColor(0, night);
      ctx.lineWidth = 13;
      ctx.beginPath(); ctx.arc(cx, cy, rp, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = clamp(0.85 * endFade);
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(cx, cy, rp, 0, Math.PI * 2); ctx.stroke();
    }
    // central source glow, warm early -> violet late
    const srcHue = ((28 - ease(clamp(p)) * 120) + 360) % 360;
    const rad = maxR * (0.10 + 0.05 * Math.sin(Math.PI * clamp(p)));
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    const a = 0.32 * (0.35 + 0.65 * Math.sin(Math.PI * clamp(p))) * endFade;
    g.addColorStop(0, `hsla(${srcHue.toFixed(1)}, 88%, ${night ? 72 : 60}%, ${clamp(a).toFixed(3)})`);
    g.addColorStop(1, `hsla(${srcHue.toFixed(1)}, 88%, 60%, 0)`);
    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }, [p, night]);
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
}

/* ---------------------------------------------------------------- the overlay */
export default function ThemeTransition() {
  const { isDay } = useCircadian();
  // dev-only static preview: ?xition=tessellate|rings&xp=0..1 renders one renderer at a
  // fixed progress so a probe can screenshot a clean peak frame. Gated to DEV builds so
  // it can never be a production backdoor that leaves the overlay stuck (sanity flag).
  const dbg = (() => {
    if (!import.meta.env.DEV) return null;
    const q = new URLSearchParams(window.location.search);
    const w = q.get('xition');
    if (!w) return null;
    return { which: w === 'rings' ? 1 : 0, p: parseFloat(q.get('xp') || '0.4'), night: q.get('mode') === 'night' };
  })();
  const prev = useRef(isDay);
  const count = useRef(0);
  const raf = useRef(0);
  const [play, setPlay] = useState(null); // { p, night, which } while animating

  useEffect(() => {
    if (prev.current === isDay) return undefined;
    prev.current = isDay;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const night = !isDay;
    const which = count.current % 2; // rotate: 0 = tessellate, 1 = rings
    count.current += 1;
    let start = 0;
    const step = (ts) => {
      if (!start) start = ts;
      const p = (ts - start) / DURATION;
      if (p >= 1) { setPlay(null); raf.current = 0; return; }
      setPlay({ p, night, which });
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); raf.current = 0; };
  }, [isDay]);

  const active = dbg || play;
  if (!active) return null;
  const { p, night, which } = active;
  // shared curtain envelope: quick rise, early dissolve, capped for a gentle swing
  const curtain = dbg ? 0.82 : ss(0, 0.18, p) * (1 - ss(0.58, 0.94, p)) * 0.82;

  return (
    <div aria-hidden="true" data-transition={which === 0 ? 'tessellate' : 'rings'} style={{
      position: 'fixed', inset: 0, zIndex: 9000, pointerEvents: 'none', overflow: 'hidden',
      opacity: curtain.toFixed(3),
    }}>
      {which === 0 ? <TessellateLayer p={p} night={night} /> : <RingsLayer p={p} night={night} />}
    </div>
  );
}
