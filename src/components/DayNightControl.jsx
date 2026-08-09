import React from 'react';
import { Light, Asleep } from '@carbon/icons-react';
import { useCircadian, beginThemeScrub, endThemeScrub } from '../circadian.jsx';

/* The day/night control (round-5: the Carbon Slider was unusable, wouldn't drag
   horizontally). This uses a NATIVE input[type=range] (bulletproof horizontal drag)
   for fine time-of-day, plus an explicit Day/Night toggle so switching modes is one
   click. Lives in the header so it propagates site-wide.

   Codex deep-responsive audit 2026-07-21, finding 3: the phone header must not
   present every control at once. `variant` splits the control - "seg" is just
   the Day/Night toggle (stays in the compact bar), "dial" is the fine time
   slider + clock + Now (lives in the mobile menu); "full" is the desktop bar. */
export default function DayNightControl({ tone = 'dark', variant = 'full' }) {
  const c = useCircadian();
  /* Maurits 2026-07-23: the phone header uses ONE flip toggle instead of the
     two-square seg - shows the CURRENT mode's icon, tap switches to the
     other. Plain state swap, no transition overlay (the standing ruling). */
  if (variant === 'one') {
    return (
      <div className={'dnc dnc--' + tone + ' dnc--one'}>
        <button
          type="button"
          className="dnc-one"
          onClick={() => c.setOverride(c.isDay ? 23 * 60 : 12 * 60)}
          aria-label={c.isDay ? 'Switch to night mode' : 'Switch to day mode'}
          aria-pressed={!c.isDay}
        >
          {c.isDay ? <Light size={20} /> : <Asleep size={20} />}
        </button>
      </div>
    );
  }
  return (
    <div className={'dnc dnc--' + tone + (variant === 'full' ? '' : ' dnc--' + variant)}>
      {variant !== 'dial' && (
        <div className="dnc-toggle" role="group" aria-label="Day or night">
          <button type="button" className={'dnc-seg' + (c.isDay ? ' is-on' : '')} aria-pressed={c.isDay} onClick={() => c.setOverride(12 * 60)}>
            <Light size={16} /><span>Day</span>
          </button>
          <button type="button" className={'dnc-seg' + (!c.isDay ? ' is-on' : '')} aria-pressed={!c.isDay} onClick={() => c.setOverride(23 * 60)}>
            <Asleep size={16} /><span>Night</span>
          </button>
        </div>
      )}
      {variant !== 'seg' && (
        <>
          {/* Maurits 2026-07-28: the track gradient must MAP the day - the
              old static orange->violet showed peak orange at midnight
              (leftmost). Violet night at both ends, orange between the
              viewer's REAL sunrise and sunset. */}
          {/* v8 L-01: step 5 made max=1439 unreachable (last aligned stop
              was 23:55). Step is 1 so End/drag reach 23:59; arrows keep
              the ergonomic 5-minute stride via onKeyDown. */}
          {/* v10 M-04: announce clock time, not the raw minute integer - same
              aria-valuetext the hero dial already carries (c.label). */}
          <input className="dnc-range" type="range" min="0" max="1439" step="1"
            style={{ '--sr': `${((c.sunrise / 24) * 100).toFixed(1)}%`, '--ss': `${((c.sunset / 24) * 100).toFixed(1)}%` }}
            value={Math.round(c.effMin)} aria-label="Time of day" aria-valuetext={c.label}
            onKeyDown={(e) => {
              const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
              if (d != null) { e.preventDefault(); c.setOverride((Math.round(c.effMin) + d + 1440) % 1440); }
            }}
            onPointerDown={beginThemeScrub}
            onPointerUp={endThemeScrub}
            onPointerCancel={endThemeScrub}
            onLostPointerCapture={endThemeScrub}
            onBlur={endThemeScrub}
            onChange={(e) => c.setOverride(+e.target.value)} />
          <span className="dnc-clock"><b>{c.label}</b></span>
          {c.hasOverride && <button type="button" className="dnc-now" onClick={c.clearOverride}>Now</button>}
        </>
      )}
    </div>
  );
}
