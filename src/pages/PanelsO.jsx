import React from 'react';
import PanelPicker from '../components/PanelPicker.jsx';
const sp = (n) => `var(--cds-spacing-${n})`;

/* VARIANT O panels "Exploded": the anatomy hero, then the reusable Joovv selector with real data. */
export default function PanelsO() {
  return (
    <>
      <section className="section no-rule o-hero" style={{ paddingTop: sp('09') }}>
        <div className="wrap">
          <p className="eyebrow">The sun line · the panels</p>
          <h1 className="o-h1">Same layers. <b>More of them.</b></h1>
          <p className="lead o-lead">Every panel is the same engineering, one front cover, an LED board on the 660 + 850 nm band in a fixed 1.3 : 1 ratio, a reflector, a driver, a back plate. The family scales from the 35 LED Zero to the 350 LED Pentaplex. Pick one to read its real measured numbers.</p>
          <img className="o-anatomy" src="/forge-assets/blender/exploded/panel-exploded-hero.png" alt="A CytoLED panel exploded into its layers" />
        </div>
      </section>
      <PanelPicker />
    </>
  );
}
