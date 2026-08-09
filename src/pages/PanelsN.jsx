import React from 'react';
import PanelPicker from '../components/PanelPicker.jsx';
const sp = (n) => `var(--cds-spacing-${n})`;

/* VARIANT N panels "Cytology": the cell hero, then the reusable Joovv selector with real data. */
export default function PanelsN() {
  return (
    <>
      <section className="section no-rule n-hero" style={{ paddingTop: sp('09') }}>
        <div className="wrap">
          <p className="eyebrow">The sun line · the panels</p>
          <h1 className="n-h1">Deliver the <b>band.</b></h1>
          <p className="lead n-lead">Every panel emits the same warm band the research follows toward the cell, 660 nm red and 850 nm near-infrared in a fixed 1.3 : 1 ratio. They differ only in how much of it they deliver and how you control it. Pick one to read its real measured numbers.</p>
        </div>
      </section>
      <PanelPicker />
    </>
  );
}
