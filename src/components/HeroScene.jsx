import React, { useRef, useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useCircadian, beginThemeScrub, endThemeScrub, clearThemeScrub } from '../circadian.jsx';
import { mountOrbGL } from '../orbgl.js';
import { useLab } from '../variantlab.js';
import { ASSETS, MARK } from '../realdata.js';

/* Maurits 2026-07-23 ORB REBUILD - the fifth round ends the CSS-keyframe era.
   Four rounds of separate position/depth/reflection animations could drift
   and snap; the orbit is now ONE JS clock per frame deriving EVERYTHING from
   each moon's angle theta:
     position  x = A·R·cos(theta), y = B·R·sin(theta)   (A > 1: the flip
                 happens beyond the sphere's limb, so front/back can never
                 pop mid-face - geometrically impossible, not just tuned)
     depth     f = sin(theta): z-order, scale, brightness, opacity
     glint     the glass shows a squashed, dimmer mirror of the moon at
                 k·(x,y) on its surface, opacity ∝ f, only while in front.
   Moons are VALUE-contrast shades of their OWN sphere's colour (orange /
   violet / silver - Maurits: match the sphere, don't go all-chrome).
   Periods 36-58s → max angular velocity 0.175 rad/s, under the 0.2 motion
   law. Reduced motion: frozen spread (one front, one side, one behind). */
const MOONS = [
  { A: 1.45, B: 0.50, T: 36, phi: 0.9, size: 0.15 },
  { A: 1.28, B: 0.42, T: 46, phi: 3.6, size: 0.125 },
  /* A 1.26 (was 1.16): GPT-5.6 sanity - the innermost moon's soft shadow
     could still brush the limb during its z-flip at 0.055R clearance */
  { A: 1.26, B: 0.34, T: 58, phi: 5.3, size: 0.105 },
];
const RM_THETAS = [0.25 * Math.PI, Math.PI, 1.4 * Math.PI];

/* VARIANT A HERO, "The Instrument" (round 9, the recurring #1 done RIGHT, matching
   concepts2026/hero-B-video_pre-overnight-backup-2026-06-04.html):
   - The video is masked into the REAL cyto-mark shape (inner circle + C-crescent) so
     it FORMS the logo, not a plain circle (the round-8 mistake). (mask in index.scss)
   - markrim = the half-disc + crescent OUTLINES (the logo edge), glowing.
   - The 3 nav orbs sit on the mark's REAL dot positions (nd1/nd2/nd3 from the
     reference) and ARE the nav. No stray dots, no overlapping buttons.
   - Mark is MASSIVE (fills the hero). Draggable circadian dial kept. */
const CXc = 478.26, CYc = 478.26, R = 478.26;
const A = (h) => ((90 + (h / 24) * 180) * Math.PI) / 180;
const P = (h, r) => [CXc + r * Math.cos(A(h)), CYc + r * Math.sin(A(h))];
const arc = (h0, h1, r) => { const a = P(h0, r), b = P(h1, r); return `M ${a[0].toFixed(1)} ${a[1].toFixed(1)} A ${r} ${r} 0 0 1 ${b[0].toFixed(1)} ${b[1].toFixed(1)}`; };
// orbs on the cyto-mark's REAL dot geometry (verbatim from the gold reference)
const NAV = [
  { label: 'Panels', to: '/panels', cls: 'nd2' },   // upper dot
  { label: 'Glasses', to: '/glasses', cls: 'nd1' },  // right dot
  { label: 'Science', to: '/science', cls: 'nd3' },   // lower dot -> the articles hub
];

function useOrbMotion(rootRef, orbPreset, engine) {
  /* v7 finding 5: a reduced-motion toggle MID-SESSION must stop the
     engines - the media query is live state, not a mount-time constant */
  const [rm, setRm] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setRm(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const reduce = rm;
    /* 2026-07-24: the REAL 3D engine (per-sphere WebGL ray tracer, true
       occlusion + physical glass reflections - src/orbgl.js). The DOM moon
       loop below survives only as the no-WebGL fallback. */
    /* R4 fallback tier: ORB ENGINE 'dom' skips WebGL entirely - the DOM
       moon loop below IS the light version */
    if (engine !== 'dom') {
      try {
        const cleanupGL = mountOrbGL(root, { reduced: reduce, preset: orbPreset || 'o1' });
        if (cleanupGL) return cleanupGL;
      } catch (_) { /* fall through to the DOM engine */ }
    }
    const orbs = [...root.querySelectorAll('.hero-orb .orb3d')].map((o) => ({
      el: o,
      W: o.clientWidth || 64,
      moons: [...o.querySelectorAll('.orb-moon')],
      glints: [...o.querySelectorAll('.orb-glint')],
    }));
    if (!orbs.length) return undefined;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
      orbs.forEach((o) => { o.W = o.el.clientWidth || o.W; });
    }) : null;
    if (ro) orbs.forEach((o) => ro.observe(o.el));

    const place = (o, i, theta) => {
      const m = MOONS[i];
      const R = o.W / 2;
      const x = m.A * R * Math.cos(theta);
      const y = m.B * R * Math.sin(theta);
      const f = Math.sin(theta); // -1 behind .. +1 front
      const moon = o.moons[i];
      if (moon) {
        moon.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(1 + 0.26 * f).toFixed(3)})`;
        moon.style.zIndex = f > 0 ? 7 : 1;
        moon.style.opacity = (0.72 + 0.28 * f).toFixed(3);
        moon.style.filter = `brightness(${(1 + 0.15 * f).toFixed(3)})`;
      }
      const g = o.glints[i];
      if (g) {
        if (f > 0.05) {
          g.style.transform = `translate(-50%, -50%) translate(${(x * 0.42).toFixed(1)}px, ${(y * 0.42).toFixed(1)}px) scale(${(0.55 + 0.15 * f).toFixed(3)}, ${(0.3 + 0.1 * f).toFixed(3)})`;
          g.style.opacity = (0.65 * f).toFixed(3);
        } else {
          g.style.opacity = '0';
        }
      }
    };

    if (reduce) {
      orbs.forEach((o) => MOONS.forEach((_, i) => place(o, i, RM_THETAS[i])));
      return () => { if (ro) ro.disconnect(); };
    }
    let raf = 0;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const t = now / 1000;
      orbs.forEach((o, oi) => {
        MOONS.forEach((m, i) => place(o, i, m.phi + oi * 1.7 + (t * 2 * Math.PI) / m.T));
      });
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); if (ro) ro.disconnect(); };
  }, [rootRef, orbPreset, engine, rm]);
}

export default function HeroScene() {
  const c = useCircadian();
  const lab = useLab();
  const svgRef = useRef(null), dragging = useRef(false);
  const heroRef = useRef(null);
  useOrbMotion(heroRef, lab.orbs, lab.orbeng);
  function tFromEvt(e) { const r = svgRef.current.getBoundingClientRect(); const nx = ((e.clientX - r.left) / r.width) * 1000 - CXc, ny = ((e.clientY - r.top) / r.height) * 956.52 - CYc;
    let deg = Math.atan2(ny, nx) * 180 / Math.PI, t; if (deg >= 90) t = (deg - 90) / 180; else if (deg <= -90) t = 0.5 + (deg + 180) / 180; else t = deg > 0 ? 0 : 1; return Math.max(0, Math.min(1, t)); }
  /* Maurits 2026-07-23: theme-scrub while dragging suppresses the 700ms
     theme crossfade (crossing sunrise/sunset mid-drag strobed the page);
     ref-counted helpers + unmount cleanup per the GPT-5.6 sanity pass */
  const onDown = (e) => { if (!dragging.current) { dragging.current = true; beginThemeScrub(); } try { svgRef.current.setPointerCapture(e.pointerId); } catch (_) {} c.setOverride(Math.round(tFromEvt(e) * 1440)); e.preventDefault(); };
  const onMove = (e) => { if (dragging.current) c.setOverride(Math.round(tFromEvt(e) * 1440)); };
  const onUp = () => { if (dragging.current) { dragging.current = false; endThemeScrub(); } };
  useEffect(() => () => { if (dragging.current) clearThemeScrub(); }, []);
  /* release the hue-link target on unmount: navigating by CLICKING a hovered
     orb never fires pointerleave, and a stale target would keep the next
     page's background pulled toward this orb's family forever */
  useEffect(() => () => {
    window.__cytoHueTarget = null;
    window.dispatchEvent(new CustomEvent('cyto-bghue', { detail: { fam: null } }));
  }, []);
  /* Codex v2 D2-1: the dial carries role="slider" but had no keyboard
     semantics (pointer hits stay scoped to the handle per brief 24's
     anti-hot-flip rule). Arrows step 15 min, PageUp/Down an hour,
     Home/End midnight/23:59 - the full slider contract on the same element
     that owns the role. */
  /* v9 H-02: the 6.2MB hero clip must not compete with first paint - the
     poster IS the LCP visual; the clip starts just after idle (unless the
     stills tier is active, which keeps the poster). */
  const heroVidRef = useRef(null);
  useEffect(() => {
    const v = heroVidRef.current;
    if (!v) return undefined;
    /* Sol v9: lifecycle-aware - never loops offscreen, and a stills ->
       motion tier switch can restart it (the global resume path only
       targets autoplay videos, which this no longer is) */
    let visible = true, idled = false;
    const sync = () => {
      const still = document.documentElement.getAttribute('data-video') === 'still';
      if (idled && visible && !still) v.play().catch(() => { /* policy: poster stays */ });
      else v.pause();
    };
    const start = () => { idled = true; sync(); };
    const hasIdle = typeof window.requestIdleCallback === 'function';
    const id = hasIdle ? window.requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 300);
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((es) => { visible = es[0].isIntersecting; sync(); }) : null;
    if (io) io.observe(v);
    window.addEventListener('cyto-videotier', sync);
    return () => {
      if (hasIdle) window.cancelIdleCallback(id); else clearTimeout(id);
      if (io) io.disconnect();
      window.removeEventListener('cyto-videotier', sync);
    };
  }, []);
  const onKey = (e) => {
    const step = { ArrowRight: 15, ArrowUp: 15, ArrowLeft: -15, ArrowDown: -15, PageUp: 60, PageDown: -60 }[e.key];
    let next = null;
    if (step != null) next = (Math.round(c.effMin) + step + 1440) % 1440;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = 1439;
    if (next == null) return;
    e.preventDefault();
    c.setOverride(next);
  };
  const ticks = []; for (let h = 0; h <= 24; h++) { const maj = h % 6 === 0, med = !maj && h % 3 === 0, depth = maj ? 26 : med ? 18 : 12, a = A(h);
    ticks.push(<line key={h} className={'csl-tick' + (maj ? ' maj' : med ? ' med' : '')} x1={(CXc + (R - depth) * Math.cos(a)).toFixed(1)} y1={(CYc + (R - depth) * Math.sin(a)).toFixed(1)} x2={(CXc + R * Math.cos(a)).toFixed(1)} y2={(CYc + R * Math.sin(a)).toFixed(1)} />); }
  const ht = (c.effMin / 1440) % 1, hp = P(ht * 24, R);

  return (
    <section className="inst-hero inst-hero--big" ref={heroRef}>

      <div className="inst-aside">
        <span className="inst-eyebrow">Circadian lighting</span>
        <h1 className="inst-title">Read your day like an <b>instrument.</b></h1>
        <p className="inst-sub">Drag the dial through a day. The warm half is when the panels recover you; the cool half is when the glasses protect your night.</p>
        <div className="inst-readout"><span className="v">{c.label}</span><span className="t">{c.isDay ? 'DAY' : 'NIGHT'}</span><span className="hint">drag the dial</span></div>
      </div>
      <div className="inst-stage inst-stage--big">
        <div className="logomark">
          {/* video masked into the REAL mark shape (circle + crescent) → forms the logo */}
          <video ref={heroVidRef} className="inst-vid markvid" src={ASSETS.portalVideo} poster={ASSETS.portalPoster} muted loop playsInline preload="none" />
          {/* the logo edge: half-disc + crescent outlines */}
          <svg className="markrim" viewBox="0 0 1000 956.52" aria-hidden="true">
            <path d={MARK.halfdisc} />
            <path d={MARK.crescent} />
          </svg>
          {/* draggable circadian dial */}
          {/* brief 24 (night hot-flip): the bare track is NOT a click target any
              more - a stray click on the hero rim (e.g. reaching for the Science
              orb) used to rewrite the site time instantly and persist it. Only
              dragging the HANDLE (generous 46px hit circle) sets time now. */}
          <svg className="inst-dial" ref={svgRef} viewBox="0 0 1000 956.52" role="slider" tabIndex={0} aria-label="Time of day" aria-valuemin={0} aria-valuemax={1439} aria-valuenow={Math.round(c.effMin)} aria-valuetext={c.label} onKeyDown={onKey} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onLostPointerCapture={onUp}>
            <path className="csl-track" d="M478.26,0 A478.26,478.26 0 0 0 478.26,956.52" />
            <path className="csl-night" d={arc(0, c.sunrise, R)} /><path className="csl-night" d={arc(c.sunset, 24, R)} /><path className="csl-day" d={arc(c.sunrise, c.sunset, R)} />
            <g>{ticks}</g>
            <g transform={`translate(${hp[0].toFixed(1)},${hp[1].toFixed(1)})`} onPointerDown={onDown}><circle className="csl-hit" r="46" /><circle className="csl-ring" r="20" /><circle className="csl-dot" r="7" /></g>
          </svg>
          {/* nav orbs ON the real dot geometry. Maurits 2026-07-26 HUE LINK:
              hovering an orb gradually pulls the background's hue family
              toward that orb's identity (panels orange / glasses violet /
              science silver) while the theme's lightness register holds;
              BgField eases in/out and the lab switch gates it. Clicking a
              hovered orb navigates WITHOUT a pointerleave, so the unmount
              cleanup below releases the hue target (Sol-caught leak). */}
          {NAV.map((n) => (
            <RouterLink
              key={n.label}
              to={n.to}
              className={'hero-orb ' + n.cls}
              aria-label={n.label}
              onPointerEnter={() => {
                if (lab.huelink !== 'on') return;
                const fam = n.cls === 'nd2' ? 'orange' : n.cls === 'nd1' ? 'violet' : 'silver';
                window.dispatchEvent(new CustomEvent('cyto-bghue', { detail: { fam } }));
              }}
              onPointerLeave={() => window.dispatchEvent(new CustomEvent('cyto-bghue', { detail: { fam: null } }))}
            >
              {/* one JS clock drives moons + glints (useOrbMotion above) */}
              <span className="orb3d" aria-hidden="true">
                <span className="orb-ball" />
                <i className="orb-glint orb-glint--1" />
                <i className="orb-glint orb-glint--2" />
                <i className="orb-glint orb-glint--3" />
                <i className="orb-moon orb-moon--1" />
                <i className="orb-moon orb-moon--2" />
                <i className="orb-moon orb-moon--3" />
              </span>
              <b className="orb-label">{n.label}</b>
            </RouterLink>
          ))}
        </div>
      </div>
      <div className="scrollcue" aria-hidden="true"><span>Scroll</span><span className="ln" /></div>
    </section>
  );
}
