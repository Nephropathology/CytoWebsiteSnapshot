import React, { useEffect, useState } from 'react';
import Pinned from './Pinned.jsx';
import SectionVideo from './SectionVideo.jsx';
import { DAY_STEPS, VIDEO } from '../realdata.js';

/* #9: "A day on the dial" as a scroll-scrubbed day-journey (was a static IO-reveal
   list Maurits called "a bit boring"). The pin drives: the timeline filling top to
   bottom, each moment igniting in turn, REAL footage per moment (the transcoded
   promotional-shoot clips in forge-assets/video/overnight), and the ambient panel
   light shifting warm morning -> deep night as the day advances.
   Stage upgrade (2026-07-11): the four stills stay as the crossfading base layer,
   and ON TOP only the ACTIVE moment's short loop is mounted (keyed by src, so
   leaving a moment unmounts its <video> entirely; at most one exists). SectionVideo
   supplies muted/loop/playsInline/poster + in-view-only play; the poster is the
   exact frame the still below fades to, so the mount never flashes. Reduced motion:
   no video mounts at all, the stills swap untransitioned (scss reduce block). */

/* brief 30: each moment carries a short HUMAN caption - what someone is doing
   at that hour - instead of production provenance ("real footage from the
   shoot" read "as if there's fake footage").
   Maurits 2026-07-23: FOOTAGE DECIDED - the former set "d" (V4) is THE set:
   every panel moment clipped from the approved chf3 t-minus master, the
   glasses night step stays the real jordan footage (the shoot has no glasses
   scenes). The a/b/c raw-shoot sets and the VID picker are deleted. */
const MOMENTS = [
  { ...VIDEO.tmOutdoor, alt: 'A CytoLED panel out on the deck in morning daylight', cap: 'out in the morning light' },
  { ...VIDEO.tmLedMacro, alt: 'The lit 660 and 850 nm LED array up close', cap: 'the warm band at work' },
  { ...VIDEO.tmRedProfile, alt: 'An evening panel session, lit in red', cap: 'an evening session, winding down' },
  { ...VIDEO.bedGlasses, alt: 'Reading in bed with the CytoSleep glasses on', cap: 'reading, glasses on, before sleep' },
];

/* ambient wash per step is driven from CSS via data-phase (morning -> midday ->
   evening -> night), so DAY and NIGHT each get their own palette: brief 6 - the
   old shared warm-tan morning tone screen-blended over the dark night ground read
   as muddy BROWN; night now uses saturated pre-dawn ORANGE that glows instead. */

const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// true when the OS asks for minimised motion; kept live so a mid-session toggle is honoured
function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

export default function PinnedDayDial({ height = '300svh', mobileHeight = '220svh' }) {
  const n = DAY_STEPS.length;
  const reduced = useReducedMotion();
  return (
    <Pinned height={height} mobileHeight={mobileHeight} className="pin-daytl" label="A day on the dial">
      {(p) => {
        // each step owns an equal slice of the scrub; a step is "lit" once the
        // fill line has reached it, "active" while inside its slice
        const fill = clamp(p * 1.06); // small overshoot so step 4 fully lands pre-unpin
        const active = Math.min(n - 1, Math.floor(fill * n));
        const cur = MOMENTS[active];
        return (
          <div className="pdd" data-phase={active}>
            <div className="pdd-copy">
              <span className="eyebrow">A day on the dial</span>
              <h2>Two lights, <b>one rhythm.</b></h2>
              <p className="lead">You don't think about it. The panels go on when you want the energising end of the spectrum; the glasses go on when you want the wakeful end gone. Scroll through a normal day.</p>
            </div>
            <div className="pdd-grid">
              <ol className="pdd-steps">
                <span className="pdd-rail" aria-hidden="true"><span className="pdd-rail-fill" style={{ blockSize: `${(fill * 100).toFixed(1)}%` }} /></span>
                {DAY_STEPS.map((s, i) => {
                  const lit = fill * n >= i + 0.5;
                  return (
                    <li key={s.time} className={'pdd-step' + (lit ? ' is-lit' : '') + (active === i ? ' is-active' : '')}>
                      <span className="pdd-dot" aria-hidden="true" />
                      <span className="pdd-time tnum">{s.time}</span>
                      <div className="pdd-body">
                        <h3>{s.h}</h3>
                        <p>{s.p}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
              <figure className="pdd-stage" aria-hidden="true">
                {MOMENTS.map((m, i) => (
                  <img key={m.poster} src={m.poster} alt="" loading="lazy" className={active === i ? 'is-on' : ''} />
                ))}
                {!reduced && cur.mp4 && (
                  <SectionVideo key={cur.mp4} src={cur.mp4} webm={cur.webm} poster={cur.poster} className="pdd-vid" />
                )}
                <figcaption className="pdd-cap">{DAY_STEPS[active].time} · {cur.cap}</figcaption>
              </figure>
            </div>
          </div>
        );
      }}
    </Pinned>
  );
}
