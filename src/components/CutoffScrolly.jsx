import React, { useState, useEffect, useRef } from 'react';
import ScrollVideo from './ScrollVideo.jsx';
import { VIDEO } from '../realdata.js';

/* The loved pinned CUTOFF animation, extracted so variants can compose it. Pin → the
   spectrum block sweeps up to 580 nm while real reading footage scrubs to dusk and the
   caption crossfades → release. (Distinct pinned animation; used cinematically on C.) */
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const band = (p, c, w) => clamp(1 - Math.abs(p - c) / w);
function wl2rgb(wl){ let r=0,g=0,b=0; if(wl>=380&&wl<440){r=-(wl-440)/60;b=1;} else if(wl<490){g=(wl-440)/50;b=1;} else if(wl<510){g=1;b=-(wl-510)/20;} else if(wl<580){r=(wl-510)/70;g=1;} else if(wl<645){r=1;g=-(wl-645)/65;} else if(wl<=780){r=1;} return `rgb(${(r*255)|0},${(g*255)|0},${(b*255)|0})`; }
const CAPS = [
  { h: <>Your evening light still glows <b>across the whole spectrum.</b></>, p: 'Screens and lamps emit blue and green as well as warm red, long after the sun is gone.' },
  { h: <>One pigment reads <b>480 nm</b> as daytime.</>, p: 'Melanopsin peaks in the cyan and holds your brain awake. It barely listens to red.' },
  { h: <>CytoSleep cuts it, <b>flat to 580 nm.</b></>, p: 'The wakeful blue and green are blocked. Only the warm 610 to 630 nm passes, so you can still see.' },
];

export default function CutoffScrolly() {
  const scrollyRef = useRef(null);
  const [st, setSt] = useState({ p: 0, mel: 0, blk: 0, warm: 0, cut: wl2rgb(380), ca: 1, cb: 0, cc: 0 });
  useEffect(() => {
    let ticking = false;
    function onScroll() {
      const el = scrollyRef.current; if (!el) return;
      const r = el.getBoundingClientRect(); const p = clamp((-r.top) / Math.max(1, el.offsetHeight - innerHeight));
      const blk = clamp((p - 0.46) / 0.42);
      setSt({ p, mel: clamp((p - 0.04) / 0.40), blk, warm: blk, cut: wl2rgb(380 + blk * 200),
        ca: band(p, 0.12, 0.16), cb: band(p, 0.50, 0.16), cc: band(p, 0.86, 0.16) });
    }
    function h() { if (!ticking) { requestAnimationFrame(() => { onScroll(); ticking = false; }); ticking = true; } }
    window.addEventListener('scroll', h, { passive: true }); onScroll();
    return () => window.removeEventListener('scroll', h);
  }, []);
  return (
    <section className="scrolly" ref={scrollyRef} aria-label="How CytoSleep shapes your evening light">
      <div className="stage" style={{ '--blk': st.blk, '--mel': st.mel, '--warm': st.warm, '--cutcol': st.cut }}>
        <ScrollVideo className="stage-scrub" src={VIDEO.readingScrub.mp4} poster={VIDEO.readingScrub.poster} progress={st.p} />
        <div className="glow" /><div className="warm" /><div className="cutorb" aria-hidden="true" />
        <div className="stage-inner">
          <div className="label">Your evening light</div>
          <div className="caps">
            <div className="cap" style={{ opacity: st.ca }}><h2>{CAPS[0].h}</h2><p>{CAPS[0].p}</p></div>
            <div className="cap" style={{ opacity: st.cb }}><h2>{CAPS[1].h}</h2><p>{CAPS[1].p}</p></div>
            <div className="cap" style={{ opacity: st.cc }}><h2>{CAPS[2].h}</h2><p>{CAPS[2].p}</p></div>
          </div>
          <div className="specbar-wrap" role="img" aria-label="The visible spectrum, with light up to 580 nm blocked by CytoSleep">
            <div className="specbar" />
            <svg className="melc" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path pathLength="1" d="M0,99 C9,97 18,40 31,16 C40,34 47,70 56,86 C66,95 80,98 100,99" />
            </svg>
            <div className="specblock" /><div className="specpass">passes 610–630</div>
          </div>
          <div className="spec-axis"><span>380 nm</span><span>480 · melanopsin peak</span><span>580</span><span>warm →</span></div>
        </div>
      </div>
    </section>
  );
}
