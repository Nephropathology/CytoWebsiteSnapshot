import React, { useRef, useEffect } from 'react';

/* ScrollVideo (round-8): scroll-SCRUBBED footage, currentTime is driven by a 0..1
   `progress` prop (from the section's scroll position), applied via rAF so seeking
   stays smooth and never fights React renders. The clip is paused (we only seek).
   Reduced-motion → static poster, no scrub. preload=auto so seeking is responsive. */
export default function ScrollVideo({ src, webm, poster, progress = 0, className = '', style }) {
  const ref = useRef(null);
  const prog = useRef(progress);
  prog.current = progress;
  useEffect(() => {
    const v = ref.current; if (!v) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf, last = -1;
    /* R4 fallback tier (Sol #1): stills mode also stops the per-frame seek
       loop (the clip is paused anyway, but seeking every rAF still decodes) */
    const tick = () => {
      if (document.documentElement.getAttribute('data-video') === 'still') {
        raf = requestAnimationFrame(tick);
        return;
      }
      const d = v.duration;
      if (d && !isNaN(d)) {
        const t = Math.max(0, Math.min(0.999, prog.current)) * d;
        if (Math.abs(t - last) > 0.02) { try { v.currentTime = t; last = t; } catch (_) {} }
      }
      raf = requestAnimationFrame(tick);
    };
    const start = () => { try { v.pause(); } catch (_) {} cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
    if (v.readyState >= 1) start(); else v.addEventListener('loadedmetadata', start, { once: true });
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <video ref={ref} className={'scrubvid ' + className} style={style} poster={poster}
      muted playsInline preload="metadata" aria-hidden="true">
      {/* mp4 (h264) FIRST: it seeks far better than VP9 webm for frame-accurate scrubbing */}
      <source src={src} type="video/mp4" />
      {webm && <source src={webm} type="video/webm" />}
    </video>
  );
}
