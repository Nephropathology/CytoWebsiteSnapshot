import React, { useEffect, useRef, useState } from 'react';
const sp = (n) => `var(--cds-spacing-${n})`;

/* 2026-07-08: generic scroll-scrub mount for lab mechanics (Directive 2 deployment).
   Pins a stage for `viewports` of scroll and maps section progress 0..1 onto any
   pure-progress mechanic component. Reduced-motion renders the completed frame
   statically (no pin). The mechanic itself stays a pure function of progress. */
/* B-L1 (deep audit 2026-07-23): scenes can tune desktop and phone track
   lengths separately (opt-in, same contract as Pinned.mobileHeight) */
function useMobileTrack() {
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

export default function PinnedMech({ mech: Mech, kicker, title, caption, viewports: viewportsProp = 2.2, mobileViewports = null, mechProps = {}, controls = null }) {
  const isMobileTrack = useMobileTrack();
  const viewports = isMobileTrack && mobileViewports ? mobileViewports : viewportsProp;
  const ref = useRef(null);
  const wrapRef = useRef(null);
  const [p, setP] = useState(0);
  const [rm, setRm] = useState(false);
  const [headerH, setHeaderH] = useState(0);
  const [tuck, setTuck] = useState(0);

  /* 2026-07-11: the pin offset was a fixed 4.75rem, but below 820px the header is a
     two-row flex (measured 115.5px at 768w, 149.5px at 390w), so the pinned kicker and
     title slid under it. Measure the real header instead of guessing per breakpoint. */
  useEffect(() => {
    const el = document.querySelector('.site-header');
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => setHeaderH(Math.ceil(el.getBoundingClientRect().height));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setRm(mq.matches);
    const onMq = (e) => setRm(e.matches);
    mq.addEventListener('change', onMq);
    if (mq.matches) return () => mq.removeEventListener('change', onMq);

    let raf = 0;
    const lastP = { v: 0 };
    const dims = { w: window.innerWidth, h: window.innerHeight };
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const total = r.height - window.innerHeight;
        const t = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
        lastP.v = t;
        /* pre-resize pinned state - see the B4-1 note in Pinned.jsx */
        lastP.pinned = r.top <= 0 && r.bottom >= window.innerHeight;
        setP(t);
      });
    };
    /* Codex v2 B4-1 (same cure as Pinned.jsx): a real resize/orientation flip
       mid-scrub re-anchors the window scroll to the pre-resize normalized
       progress - immediately AND after the breakpoint re-render settles.
       Small height-only deltas (phone URL bar) never re-anchor; user input
       cancels the settle pass. */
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
            const span2 = Math.max(1, r2.height - window.innerHeight);
            window.scrollTo(window.scrollX, window.scrollY + r2.top + target * span2);
          };
          apply();
          cancelAnchor();
          anchorT = setTimeout(() => { anchorT = 0; apply(); onScroll(); }, 250);
        }
      }
      onScroll();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('wheel', cancelAnchor, { passive: true });
    window.addEventListener('touchmove', cancelAnchor, { passive: true });
    onScroll();
    return () => {
      cancelAnchor();
      window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize);
      window.removeEventListener('wheel', cancelAnchor); window.removeEventListener('touchmove', cancelAnchor);
      mq.removeEventListener('change', onMq); if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* brief 54, REWORKED 2026-07-19 (Maurits: the next section "flows into" the
     chart): the old fix pulled the next section up with a negative margin,
     which was correct only while the stage was PINNED - once the sticky wrap
     DOCKS at the track's end it scrolls with the page, and the tucked-up
     neighbour overlapped its real content by the full tuck (measured 311px of
     photo over the family chart). The measured leftover now SHORTENS THE
     TRACK instead: the wrap docks exactly where the next section begins, so
     the boundary is tight in every state and nothing can ever overlap. */
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || rm || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => {
      const leftover = window.innerHeight - headerH - el.getBoundingClientRect().height;
      // never shorten the track below ~1.1 viewports, so the pin always engages
      const cap = Math.min(window.innerHeight * 0.38, (viewports - 1.1) * window.innerHeight);
      setTuck(leftover > 0 ? Math.round(Math.max(0, Math.min(leftover, cap))) : 0);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, [rm, headerH, viewports]);

  const stage = (
    <div className="pmech-stage">
      <div className="pmech-head">
        {kicker && <p className="eyebrow">{kicker}</p>}
        {title && <h2>{title}</h2>}
        {controls}
      </div>
      <div className="pmech-frame"><Mech progress={rm ? 1 : p} {...mechProps} /></div>
      {caption && <p className="pmech-cap">{caption}</p>}
    </div>
  );

  if (rm) {
    return <section className="section pmech pmech--static"><div className="wrap">{stage}</div></section>;
  }
  return (
    <section
      className="section no-rule pmech"
      ref={ref}
      style={{
        blockSize: tuck
          ? `calc(${Math.round(viewports * 100)}svh - ${tuck}px)`
          : `${Math.round(viewports * 100)}svh`,
        ...(headerH ? { '--header-h': `${headerH}px` } : null),
      }}
    >
      <div className="pmech-pin"><div className="wrap" ref={wrapRef} style={{ paddingBlock: sp('07') }}>{stage}</div></div>
    </section>
  );
}
