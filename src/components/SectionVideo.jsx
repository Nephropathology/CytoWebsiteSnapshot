import React, { useRef, useEffect } from 'react';

/* SectionVideo: a muted/looped clip that autoplays RELIABLY on first load, and pauses
   only when it scrolls fully out of view (perf) or the tab is hidden. reduced-motion →
   poster only.

   2026-06-29 critique fix (A#5 / A#5-update / B1 / C1 — the highest-frequency bug):
   the previous version had a MODULE-LEVEL "only ONE video may play at a time" manager
   (a shared `CURRENT`). Whenever two clips were visible at once — the home "personal
   sun" + "protect your night" cards, B's two hero panels — both IntersectionObserver
   callbacks fired and the later one paused the other, so "sometimes the left looped,
   sometimes the right, sometimes neither", non-deterministically, and the second clip
   never looped. That global manager is GONE: each clip plays independently when visible.
   First-load reliability: play() is driven by the IntersectionObserver (which fires an
   initial callback for the in-view clip) and RETRIED on `canplay`/`loadeddata` (the old
   IO-only play() rejected before the element was ready and never retried, so it stayed
   frozen until a manual refresh). Play is gated to in-view only — no bare autoPlay
   attribute — so off-screen clips never start (perf). NOTE: <video> needs a server that
   honours HTTP Range (206) + correct video MIME, or the browser stalls before playing;
   the Shopify CDN does, but a plain `python -m http.server` does NOT. */
export default function SectionVideo({ src, webm, poster, className = '', style, ratio }) {
  const ref = useRef(null);
  const reduce = typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    const v = ref.current; if (!v || reduce) return;
    // Play ONLY while in view (sanity-review note: tryPlay must be gated by viewport, or
    // the canplay/visibility/mount retries — and a bare autoPlay attribute — would start
    // off-screen clips). inView is owned by the IntersectionObserver; the ready-event
    // retries cover first-load reliability for whatever is in view on load.
    let inView = false;
    /* R4 fallback tier (Sol #1): the VIDEO=stills lab switch outranks every
       play path - IO, ready events, tab visibility, late mounts */
    const still = () => document.documentElement.getAttribute('data-video') === 'still';
    const tryPlay = () => { if (still() || !inView || document.hidden) return; const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    const onTier = () => { if (still()) { try { v.pause(); } catch (_) {} } else tryPlay(); };
    window.addEventListener('cyto-videotier', onTier);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        inView = e.isIntersecting && e.intersectionRatio >= 0.12;
        if (inView) tryPlay(); else { try { v.pause(); } catch (_) {} }
      }
    }, { threshold: [0, 0.12, 0.5] });
    io.observe(v);
    v.addEventListener('canplay', tryPlay);
    v.addEventListener('loadeddata', tryPlay);
    const onVis = () => { if (document.hidden) { try { v.pause(); } catch (_) {} } else tryPlay(); };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      window.removeEventListener('cyto-videotier', onTier);
      v.removeEventListener('canplay', tryPlay);
      v.removeEventListener('loadeddata', tryPlay);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [reduce]);
  return (
    <video ref={ref} className={'secvid ' + className} style={{ aspectRatio: ratio, ...style }}
      poster={poster} muted loop playsInline preload="metadata" aria-hidden="true">
      {webm && <source src={webm} type="video/webm" />}
      <source src={src} type="video/mp4" />
    </video>
  );
}
