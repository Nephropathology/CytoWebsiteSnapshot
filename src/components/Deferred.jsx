import React, { useEffect, useRef, useState } from 'react';

/* SNAPSHOT perf (2026-08-10): below-the-fold sections mount lazily. The
   whole home tree rendered as ONE ~1.5s long task on 4x-throttled mobile
   (the Lighthouse TBT pole). Each Deferred block mounts when it approaches
   the viewport (generous 800px margin - scrolling never catches a hole), or
   on a staggered idle fallback so the full page always materializes even
   without scrolling. The placeholder reserves height so mounting below the
   viewport can never shift visible content (CLS 0 stays 0). */
let stagger = 0;
export default function Deferred({ minHeight = 520, children }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (on) return undefined;
    const go = () => setOn(true);
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) go(); }, { rootMargin: '800px' });
    if (ref.current) io.observe(ref.current);
    const delay = 3500 + 400 * (stagger = (stagger + 1) % 8);
    const t = setTimeout(go, delay);
    return () => { io.disconnect(); clearTimeout(t); };
  }, [on]);
  return on ? children : <div ref={ref} style={{ minHeight }} aria-hidden="true" />;
}
