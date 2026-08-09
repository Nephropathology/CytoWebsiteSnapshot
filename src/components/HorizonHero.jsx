import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@carbon/react';
import { ArrowRight } from '@carbon/icons-react';
import { useCircadian } from '../circadian.jsx';

/* VARIANT B HERO, a HORIZON, not an instrument. A sun (day) or moon (night)
   sits on an arc and tracks the REAL time of day (driven by --sun-x/--sun-y from
   the circadian engine). The sky shifts hue with --amb along the dusk path. No
   logo-mark, no orbs, no dial, a fundamentally different idea from Variant A.
   The celestial body only moves when the time changes (CSS-transitioned), so it
   never strobes. */
export default function HorizonHero({
  eyebrow, title, lead, primary, secondary, compact = false,
}) {
  const c = useCircadian();
  const nav = useNavigate();
  return (
    <section className={'vb-hero' + (compact ? ' vb-hero--compact' : '')}>
      <div className="vb-sky" aria-hidden="true" />
      <div className={'vb-celestial ' + (c.isDay ? 'is-sun' : 'is-moon')} aria-hidden="true" />
      <div className="vb-haze" aria-hidden="true" />
      <div className="vb-ground" aria-hidden="true" />
      <div className="wrap vb-hero-copy">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {(primary || secondary) && (
          <div className="actions">
            {primary && <Button size="lg" renderIcon={ArrowRight} onClick={() => nav(primary.to)}>{primary.label}</Button>}
            {secondary && <Button size="lg" kind="tertiary" renderIcon={ArrowRight} onClick={() => nav(secondary.to)}>{secondary.label}</Button>}
          </div>
        )}
        <p className="vb-clock"><b>{c.label}</b> · {c.isDay ? 'Daytime' : 'Night'} · light follows your real clock</p>
      </div>
    </section>
  );
}
