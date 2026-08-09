import React from 'react';
import { Accordion, AccordionItem, ClickableTile } from '@carbon/react';
import { ArrowRight } from '@carbon/icons-react';
import Chart from '../components/Chart.jsx';
import Reviews from '../components/Reviews.jsx';
import PinnedStats from '../components/PinnedStats.jsx';
import { FAQ, PANELS, ASSETS } from '../realdata.js';
const sp = (n) => `var(--cds-spacing-${n})`;

/* VARIANT L "Storefront": premium-hardware commerce. Big real product imagery, fast path
   to shop, the measured-figures reveal (PinnedStats) as the signature. Bright Carbon grid,
   real data only, Affiliate labels, square. */
export default function HomeL() {
  const onePlus = PANELS.find((p) => p.id === 'one-plus');
  return (
    <>
      <section className="section no-rule" style={{ paddingTop: sp('09') }}>
        <div className="wrap">
          <p className="eyebrow">Circadian light, measured</p>
          <h1 className="l-h1">Recover by day. <b>Protect the night.</b></h1>
          <p className="lead l-lead">Red and near-infrared panels for daytime recovery, CytoSleep glasses to keep the night dark. Real measured spectra and irradiance on every product, never marketing numbers.</p>
          <div className="l-hero-grid">
            <ClickableTile className="l-card" href="#/l/panels">
              <div className="l-card-img"><img src={onePlus.photo} alt="CytoLED panels" loading="lazy" /></div>
              <div className="l-card-body">
                <h2>The panels</h2>
                <p>660 + 850 nm, from €299. Six models, real measured irradiance.</p>
                <span className="l-go">Shop panels <ArrowRight size={16} /></span>
              </div>
            </ClickableTile>
            <ClickableTile className="l-card" href="#/l/glasses">
              <div className="l-card-img"><img src={ASSETS.glassesProduct} alt="CytoSleep glasses" loading="lazy" /></div>
              <div className="l-card-body">
                <h2>CytoSleep glasses</h2>
                <p>€85. Blocks flat to 580 nm, measured on a real spectrometer.</p>
                <span className="l-go">Shop glasses <ArrowRight size={16} /></span>
              </div>
            </ClickableTile>
          </div>
        </div>
      </section>

      <PinnedStats />

      <section className="section">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="stack-05">
            <p className="eyebrow">The science, measured</p>
            <h2>Why the warm end is the <b>safe end.</b></h2>
            <p className="lead">Melanopsin, the eye's clock pigment, peaks near 480 nm. CytoLED works at the opposite warm end (660 and 850 nm), far from that signal; the glasses remove everything below 580 nm.</p>
          </div>
          <Chart kind="melanopsin" title="Melanopsin sensitivity" unit="400 to 700 nm · linear" />
        </div>
      </section>

      <section className="section">
        <div className="wrap" style={{ maxWidth: '56rem' }}>
          <p className="eyebrow">Questions, answered honestly</p>
          <h2>Before you <b>buy.</b></h2>
          <Accordion size="lg" style={{ marginTop: sp('06') }}>
            {FAQ.map((f, i) => (<AccordionItem key={i} title={f.q}>{f.a}</AccordionItem>))}
          </Accordion>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="eyebrow">What people say</p>
          <h2>Real people, real use.</h2>
          <Reviews count={6} />
          <p className="cite" style={{ marginTop: sp('06') }}>Affiliate reviewers; quotes verbatim. The full set is on the glasses page.</p>
        </div>
      </section>
    </>
  );
}
