import React from 'react';
import PanelPicker from '../components/PanelPicker.jsx';
const sp = (n) => `var(--cds-spacing-${n})`;

/* VARIANT K panels "Coherence": refined dark hero, then the reusable Joovv selector. */
export default function PanelsK() {
  return (
    <>
      <section className="section no-rule" style={{ paddingTop: sp('09') }}>
        <div className="wrap">
          <p className="eyebrow">Recover · the panels</p>
          <h1 className="k-h1">One band, six <b>instruments.</b></h1>
          <p className="lead k-lead">Every panel sits on the same warm band, 660 nm red and 850 nm near-infrared in a fixed 1.3 : 1 ratio. They differ only in how much of it they deliver and how you control it. Choose one to read its real measured numbers.</p>
        </div>
      </section>
      <PanelPicker />
    </>
  );
}
