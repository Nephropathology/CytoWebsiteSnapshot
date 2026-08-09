import React, { useRef, useEffect } from 'react';

/* HyperField (round-8): a restrained HYPERBOLIC-geometry background, a Poincaré-disk
   web of geodesics (chords that bow toward the centre = negative curvature), among
   slowly-rotating boundary points. Replaces the (now-forbidden) flat grid+dots.
   Time-of-day tinted via --amb (warm day / cool night). 60fps: few strokes, DPR
   capped, paused when hidden, frozen for prefers-reduced-motion. z<0 atmosphere.
   `tone`: 'dark' (Variant A) or 'light'. */
const K = 13;          // boundary points
const DPR_CAP = 1.25;
const LAYERS = 2;
export default function HyperField({ tone = 'dark' }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, dpr = 1, raf = 0, t = 0, last = 0, hidden = false, amb = 0.5, ai = 0;
    function readAmb() { const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--amb')); if (!isNaN(v)) amb = v; }
    /* Maurits 2026-07-23 (the phone flicker): same cure as BgField - buffer
       from the element's own 100lvh box (constant during URL-bar animation),
       same-size resize is a no-op, and NO inline style sizes (they would
       override the CSS lvh sizing). */
    function size() {
      const box = cv.getBoundingClientRect();
      const w = Math.max(1, Math.round(box.width || innerWidth));
      const h = Math.max(1, Math.round(box.height || innerHeight));
      dpr = Math.min(devicePixelRatio || 1, DPR_CAP);
      if (w === W && h === H && cv.width === Math.floor(w * dpr) && cv.height === Math.floor(h * dpr)) return;
      W = w; H = h;
      cv.width = Math.floor(w * dpr); cv.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    // hyperbolic geodesic between boundary pts a,b (unit disk) ≈ quadratic bowing to origin
    function geo(cx, cy, R, a, b, rot) {
      const ax = Math.cos(a + rot), ay = Math.sin(a + rot), bx = Math.cos(b + rot), by = Math.sin(b + rot);
      const mx = (ax + bx) / 2, my = (ay + by) / 2;                 // chord midpoint
      const k = 0.55;                                              // pull toward centre (curvature)
      const px = mx * (1 - k), py = my * (1 - k);                  // control point
      ctx.moveTo(cx + ax * R, cy + ay * R);
      ctx.quadraticCurveTo(cx + px * R, cy + py * R, cx + bx * R, cy + by * R);
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (hidden) { last = now; return; }
      const dt = Math.min((now - last) / 1000, 0.05); last = now; t += dt;
      if ((ai = (ai + 1) % 40) === 0) readAmb();
      ctx.clearRect(0, 0, W, H);
      const cx = W * 0.5, cy = H * 0.46, R = Math.max(W, H) * 0.72;
      // tint: day warm orange, night cool violet/cyan
      const day = [224, 72, 0], night = [150, 130, 255];
      const c = day.map((d, i) => Math.round(d + (night[i] - d) * amb));
      const baseA = tone === 'dark' ? 0.16 : 0.12;
      // a few rotating geodesic webs at slightly different speeds → ever-changing, never repeating
      for (let layer = 0; layer < LAYERS; layer++) {
        const rot = t * (0.018 + layer * 0.011) + layer * 1.3;
        const alpha = baseA * (1 - layer * 0.26);
        ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${alpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i < K; i++) {
          const a = (i / K) * Math.PI * 2;
          const b = ((i + 3 + layer) / K) * Math.PI * 2;   // skip-connect → curved-triangle web
          geo(cx, cy, R, a, b, rot);
        }
        ctx.stroke();
      }
      // boundary circle (the disk edge), faint
      ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${(baseA * 0.5).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.stroke();
    }
    readAmb(); size(); addEventListener('resize', size);
    const onVis = () => { hidden = document.hidden; if (!hidden) last = performance.now(); };
    document.addEventListener('visibilitychange', onVis);
    if (reduce) { last = 0; t = 6; frame(performance.now()); cancelAnimationFrame(raf); }
    else { last = performance.now(); raf = requestAnimationFrame(frame); }
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); document.removeEventListener('visibilitychange', onVis); };
  }, [tone]);
  return <canvas className="hyperfield" ref={ref} aria-hidden="true" />;
}
