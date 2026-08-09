import React from 'react';
import PanelPicker from '../components/PanelPicker.jsx';
const sp = (n) => `var(--cds-spacing-${n})`;

/* VARIANT J panels "Almanac": warm editorial hero, then the reusable Joovv selector. */
export default function PanelsJ() {
  return (
    <>
      <section className="section no-rule" style={{ paddingTop: sp('09') }}>
        <div className="wrap">
          <p className="eyebrow">The sun line · the panels</p>
          <h1 className="j-h1">The panel <b>family.</b></h1>
          <p className="lead j-lead">Six panels on one warm band, 660 nm red and 850 nm near-infrared in a fixed 1.3 : 1 ratio. They differ only in how much of it they deliver and how you control it. Pick one to read its real measured numbers.</p>
        </div>
      </section>
      <PanelPicker />
    </>
  );
}
