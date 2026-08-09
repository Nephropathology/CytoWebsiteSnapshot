import React, { useRef, useEffect, useState } from 'react';

/* NEW scroll animation #2 (2026-07-06), the COUNT-UP. A figure counts from 0 to its
   real value the first time it scrolls into view, then holds. Distinct mechanic from
   the reveal (this animates the NUMBER itself, driven by rAF, not a CSS transition)
   and from every pinned scrub. Reduced-motion or no IntersectionObserver -> the final
   value renders immediately (no dependency on motion for meaning). `value` is the real
   number; `prefix`/`suffix` wrap it; `decimals` + `sep` format it (e.g. 9,000). */
export default function CountUp({ value, prefix = '', suffix = '', decimals = 0, sep = true, dur = 1100, className = '' }) {
  const ref = useRef(null);
  const [n, setN] = useState(0);
  const done = useRef(false);
  const fmt = (v) => {
    const s = v.toFixed(decimals);
    if (!sep) return s;
    const [i, d] = s.split('.');
    return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (d ? '.' + d : '');
  };
  useEffect(() => {
    const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) { setN(value); done.current = true; return undefined; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting && !done.current) {
          done.current = true;
          const t0 = performance.now();
          const tick = (t) => {
            const p = Math.min(1, (t - t0) / dur);
            const eased = 1 - Math.pow(1 - p, 3);  // easeOutCubic
            setN(value * eased);
            if (p < 1) requestAnimationFrame(tick); else setN(value);
          };
          requestAnimationFrame(tick);
          io.disconnect();
        }
      });
    }, { threshold: 0.5 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [value, dur]);
  return <span ref={ref} className={className}>{prefix}{fmt(n)}{suffix}</span>;
}
