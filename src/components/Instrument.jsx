import React, { useRef, useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useCircadian } from '../circadian.jsx';
import { ASSETS, MARK } from '../realdata.js';

const NAV = [
  { label: 'Panels', to: '/panels', x: 75.5, y: 20 },
  { label: 'Glasses', to: '/glasses', x: 91, y: 50 },
  { label: 'Articles', to: '/', x: 75.5, y: 80 },
];
const CX = 500, CY = 500, R = 395;
const ang = (yf) => ((270 - yf * 180) * Math.PI) / 180;
const pt = (yf) => [CX + R * Math.cos(ang(yf)), CY + R * Math.sin(ang(yf))];
const arc = (a, b) => { const p = pt(a), q = pt(b); return `M ${p[0].toFixed(1)} ${p[1].toFixed(1)} A ${R} ${R} 0 ${b - a > 0.5 ? 1 : 0} 0 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; };

export default function Instrument() {
  const c = useCircadian();
  const root = useRef(null), svgRef = useRef(null), dragging = useRef(false);
  const vidRef = useRef(null);
  useEffect(() => {  // KEEP: mouse parallax on the instrument
    function mv(e) { if (!root.current) return; const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      root.current.style.transform = `translate(${(-x * 14).toFixed(1)}px, ${(-y * 10).toFixed(1)}px)`; }
    window.addEventListener('pointermove', mv); return () => window.removeEventListener('pointermove', mv);
  }, []);
  /* v10 self-audit F2: same multi-MB portal clip as the homepage hero, same
     cure (HeroScene v9 H-02/Sol pattern verbatim): poster is the first paint,
     playback starts after idle, pauses offscreen, and obeys the stills/motion
     tier via cyto-videotier - the global resume path skips non-autoplay
     videos, so this listener is the only thing that starts it. */
  useEffect(() => {
    const v = vidRef.current;
    if (!v) return undefined;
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
  const setFromY = (cy) => { const r = svgRef.current.getBoundingClientRect(); const yf = Math.min(1, Math.max(0, (cy - r.top) / r.height)); c.setOverride(Math.round(yf * 1440)); };
  const yf = ((c.effMin / 1440) % 1 + 1) % 1, h = pt(yf), srY = c.sunrise / 24, ssY = c.sunset / 24;

  return (
    <div className="instrument" ref={root} aria-label="CytoLED circadian instrument">
      <div className="portal"><video ref={vidRef} src={ASSETS.portalVideo} poster={ASSETS.portalPoster} muted loop playsInline preload="none" /></div>
      <svg className="mark" viewBox="0 0 1000 1000" aria-hidden="true"><g transform="translate(21.74,21.74)"><path d={MARK.crescent} /><path d={MARK.halfdisc} opacity="0.18" /></g></svg>
      <svg className="mark" viewBox="0 0 1000 1000" aria-hidden="true" style={{ zIndex: 3 }}><line x1="500" y1="231" x2="500" y2="769" stroke="var(--accent)" strokeWidth="2" opacity="0.5" /></svg>
      <svg className="circ" ref={svgRef} viewBox="0 0 1000 1000" onPointerDown={(e) => { if (e.target.classList.contains('handle')) return; setFromY(e.clientY); }}>
        <path d={arc(0, 1)} fill="none" stroke="var(--frame)" strokeWidth="3" />
        <path d={arc(srY, ssY)} fill="none" stroke="var(--orange)" strokeWidth="3" opacity="0.9" />
        <path d={arc(0, srY)} fill="none" stroke="var(--purple)" strokeWidth="3" opacity="0.85" />
        <path d={arc(ssY, 1)} fill="none" stroke="var(--purple)" strokeWidth="3" opacity="0.85" />
        <circle cx={h[0]} cy={h[1]} r="20" fill="none" stroke="var(--accent)" strokeWidth="1.5" opacity="0.45" />
        <circle className="handle" cx={h[0]} cy={h[1]} r="14" fill="var(--accent)" stroke="#fff" strokeWidth="2"
          onPointerDown={(e) => { dragging.current = true; try { e.target.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); }}
          onPointerMove={(e) => { if (dragging.current) setFromY(e.clientY); }}
          onPointerUp={() => { dragging.current = false; }} />
      </svg>
      {NAV.map((n) => (
        <RouterLink key={n.label} to={n.to} className="navdot" style={{ left: n.x + '%', top: n.y + '%' }} aria-label={n.label}>
          <span>{n.label}</span>
        </RouterLink>
      ))}
    </div>
  );
}
