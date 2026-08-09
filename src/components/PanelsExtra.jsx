import React from 'react';
import Chart from './Chart.jsx';
import Reviews from './Reviews.jsx';
import { SCIENCE, RESEARCH, INTERVIEWS, BENEFITS } from '../sitecontent.js';
const sp = (n) => `var(--cds-spacing-${n})`;

/* Shared real-content tail for the panels pages (Turn 68: panels ran short, pad to homes
   density with REAL cytoled.com content, not whitespace). Uses generic classes so it picks
   up each variant's palette. Pass `benefits` to include the benefits grid (skip where the
   page already shows it). */
export default function PanelsExtra({ benefits = true }) {
  return (
    <>
      {/* WHY TWO WAVELENGTHS */}
      <section className="section"><div className="wrap split" style={{ alignItems: 'start' }}>
        <div className="stack-05">
          <p className="eyebrow">Two wavelengths, two depths</p>
          <h2>{SCIENCE[1].h}</h2>
          <p className="lead">{SCIENCE[1].p}</p>
          <p>{SCIENCE[0].p}</p>
        </div>
        <div className="membrane" style={{ padding: sp('05'), borderRadius: 14 }}>
          <Chart kind="melanopsin" title="Melanopsin sensitivity" unit="400 to 700 nm · linear" />
        </div>
      </div></section>

      {/* BENEFITS by category */}
      {benefits && (
        <section className="section"><div className="wrap">
          <p className="eyebrow">What the panels are used for</p>
          <h2>The benefits, <b>by category.</b></h2>
          <div className="px-ben">{BENEFITS.map((b) => (
            <div key={b.group} className="px-ben-card membrane"><h3>{b.group}</h3><ul>{b.items.map((it) => <li key={it}>{it}</li>)}</ul></div>
          ))}</div>
          <p className="cite" style={{ marginTop: sp('05') }}>Mechanisms and reported effects; individual results vary. No clinical claims.</p>
        </div></section>
      )}

      {/* RESEARCH */}
      <section className="section"><div className="wrap split" style={{ alignItems: 'center' }}>
        <div className="stack-05"><p className="eyebrow">The evidence base</p><h2>{RESEARCH.h}</h2><p className="lead">{RESEARCH.p}</p></div>
        <div className="membrane" style={{ padding: sp('08'), borderRadius: 16, textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--serif)', fontWeight: 300, fontSize: 'clamp(3rem,7vw,5rem)', color: 'var(--accent-ink)', lineHeight: 1 }}>{RESEARCH.stat}</div>
          <div style={{ font: '600 .8rem var(--mono)', color: 'var(--cds-text-secondary)', marginTop: '.5rem' }}>{RESEARCH.statLabel}</div>
        </div>
      </div></section>

      {/* REVIEWS */}
      <section className="section"><div className="wrap">
        <p className="eyebrow">What owners say</p><h2>In their words.</h2><Reviews />
      </div></section>

      {/* INTERVIEWS */}
      <section className="section"><div className="wrap">
        <p className="eyebrow">Articles &amp; interviews</p><h2>We talk to the people who <b>study this.</b></h2>
        <div className="px-int">{INTERVIEWS.map((it) => (<div key={it.name} className="px-int-card membrane"><h3>{it.name}</h3><p>{it.note}</p></div>))}</div>
      </div></section>
    </>
  );
}
