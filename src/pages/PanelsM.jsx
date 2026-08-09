import React from 'react';
import PanelPicker from '../components/PanelPicker.jsx';
const sp = (n) => `var(--cds-spacing-${n})`;

/* VARIANT M panels "Orrery": the sun-line hero, then the reusable Joovv selector with real data. */
export default function PanelsM() {
  return (
    <>
      <section className="section no-rule m-hero" style={{ paddingTop: sp('09') }}>
        <div className="wrap">
          <p className="eyebrow">The sun line · the panels</p>
          <h1 className="m-h1">The sun half of <b>your day.</b></h1>
          <p className="lead m-lead">Six panels on one warm band, 660 nm red and 850 nm near-infrared in a fixed 1.3 : 1 ratio. They differ only in how much of it they deliver and how you control it. Pick one to read its real measured numbers.</p>
        </div>
      </section>
      <PanelPicker />
    </>
  );
}
