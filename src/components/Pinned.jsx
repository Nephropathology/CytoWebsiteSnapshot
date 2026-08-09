import React, { useRef, useState, useEffect } from 'react';

/* ROUND 9 #2, reusable scroll-pinned scrollytelling primitive (the glasses-cutoff
   pattern, generalised). The section is a tall TRACK; while you scroll through it the
   inner stage PINS (sticky) and exposes progress 0..1 to a render-prop child that
   animates/scrubs; then it releases. Use many of these, interspersed with normal
   sections, for the "scrolling through a movie" rhythm. Reduced-motion → progress
   snaps so content is still reachable (no motion dependency for meaning).

   2026-07-19 OVERLAP POST-MORTEM: two generations of measured-whitespace margin
   tucks (brief 54 exit, Codex-QA entry) are GONE. They assumed the stage child is
   static and centred - but pieces change height mid-scrub (the spectrum lead-in
   measures 448px, later beats far more), children can be absolutely positioned,
   and adjacent pinned tracks collapse unequal margins - every one of which made
   real content slide over neighbouring sections. Boundary tightening now lives in
   index.scss as a FIXED, bounded tuck (clamp'd to the neighbour's padding band),
   which is safe by construction for any content size. The stage itself stays
   pointer-transparent (index.scss) so that overlap band never swallows clicks. */
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/* Maurits 2026-07-23: on phones every scrub cost ~2.8 visible screens of
   thumb-scrolling ("a chore"). Tracks are sized in svh (so real phones match
   the emulated math) and each scene passes a SHORTER mobile track; the good
   reference feel is the family chart's ~0.8 screens. */
function useMobileTrack() {
  /* GPT-5.6 sanity: landscape phones (844x390) need the short tracks too -
     the compact switch keys on EITHER a narrow OR a short viewport */
  const MQ = '(max-width: 720px), (max-height: 500px)';
  const [mobile, setMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(MQ).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(MQ);
    const on = () => setMobile(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return mobile;
}

/* mobileHeight is OPT-IN (GPT-5.6 sanity: a default would silently shorten
   every legacy caller's track) - scenes that pass it get the short mobile
   scrub, everyone else keeps their authored height everywhere. */
export default function Pinned({ height = '300svh', mobileHeight = null, className = '', label, children }) {
  const ref = useRef(null);
  const mobile = useMobileTrack();
  const [p, setP] = useState(0);
  useEffect(() => {
    let ticking = false;
    const lastP = { v: 0 };
    const dims = { w: window.innerWidth, h: window.innerHeight };
    const onScroll = () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const el = ref.current;
        if (el) {
          const r = el.getBoundingClientRect();
          const v = clamp((-r.top) / Math.max(1, el.offsetHeight - window.innerHeight));
          lastP.v = v;
          /* remembered for onResize: by the time the resize handler runs, the
             synchronous CSS reflow has already moved the track, so "was I
             pinned?" can only be answered from the pre-resize scroll state */
          lastP.pinned = r.top <= 0 && r.bottom >= window.innerHeight;
          setP(v);
        }
        ticking = false;
      });
    };
    /* Codex v2 B4-1: a live resize/orientation flip mid-scrub kept the OLD
       absolute scroll position against NEW track geometry, teleporting the
       scene to a different beat (and copy under the sticky header). If this
       track is pinned when a REAL resize lands, scroll so the pre-resize
       normalized progress is restored - once immediately, and again after the
       breakpoint re-render settles (the mobile header/hero/svh tracks all
       reflow AFTER the resize event, which invalidated the first anchor).
       Phone URL-bar collapse fires resize with small height deltas while the
       user is scrolling - those must NOT re-anchor (that fight caused the
       07-23 flicker class), so only a width change or a >20% height change
       counts, and any user input cancels the settle pass. */
    let anchorT = 0;
    const cancelAnchor = () => { if (anchorT) { clearTimeout(anchorT); anchorT = 0; } };
    const onResize = () => {
      const w = window.innerWidth; const h = window.innerHeight;
      const real = w !== dims.w || Math.abs(h - dims.h) > dims.h * 0.2;
      dims.w = w; dims.h = h;
      const el = ref.current;
      if (real && el) {
        if (lastP.pinned) {
          const target = lastP.v;
          const apply = () => {
            const el2 = ref.current; if (!el2) return;
            const r2 = el2.getBoundingClientRect();
            const span2 = Math.max(1, el2.offsetHeight - window.innerHeight);
            window.scrollTo(window.scrollX, window.scrollY + r2.top + target * span2);
          };
          apply();
          cancelAnchor();
          anchorT = setTimeout(() => { anchorT = 0; apply(); onScroll(); }, 250);
        }
      }
      onScroll();
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('wheel', cancelAnchor, { passive: true });
    window.addEventListener('touchmove', cancelAnchor, { passive: true });
    return () => {
      cancelAnchor();
      window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize);
      window.removeEventListener('wheel', cancelAnchor); window.removeEventListener('touchmove', cancelAnchor);
    };
  }, []);

  return (
    <section ref={ref} className={'pinned ' + className} style={{ height: mobile && mobileHeight ? mobileHeight : height }} aria-label={label}>
      <div className="pin-stage">{typeof children === 'function' ? children(p) : children}</div>
    </section>
  );
}
