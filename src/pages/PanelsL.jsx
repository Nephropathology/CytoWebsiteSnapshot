import React from 'react';
import PanelPicker from '../components/PanelPicker.jsx';
const sp = (n) => `var(--cds-spacing-${n})`;

/* VARIANT L panels "Storefront": minimal commerce hero, then the reusable Joovv selector
   as the hero of the page (the fastest path from "which one?" to add-to-cart). */
export default function PanelsL() {
  return (
    <>
      <section className="section no-rule" style={{ paddingTop: sp('09') }}>
        <div className="wrap">
          <p className="eyebrow">Shop the panels</p>
          <h1 className="l-h1">Pick your <b>panel.</b></h1>
          <p className="lead l-lead">Six models on the same measured 660 + 850 nm band. Choose one to see its price, specs and real irradiance.</p>
        </div>
      </section>
      <PanelPicker />
    </>
  );
}
