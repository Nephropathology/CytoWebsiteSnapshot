import React from 'react';
import { Accordion, AccordionItem, ClickableTile } from '@carbon/react';
import { ArrowRight } from '@carbon/icons-react';
import Chart from '../components/Chart.jsx';
import Reviews from '../components/Reviews.jsx';
import ExplodedView from '../components/ExplodedView.jsx';
import { FAQ, RLT_SCIENCE } from '../realdata.js';
const sp = (n) => `var(--cds-spacing-${n})`;

/* VARIANT O "Exploded": hardware-reverence. The device taken apart so you can see the
   engineering; a real Blender exploded-view is the signature, scrubbed on scroll. Premium
   industrial, Carbon-square, real data only. */
export default function HomeO() {
  return (
    <>
      <section className="section no-rule o-hero" style={{ paddingTop: sp('09') }}>
        <div className="wrap">
          <p className="eyebrow">Engineered light</p>
          <h1 className="o-h1">See exactly <b>what you are buying.</b></h1>
          <p className="lead o-lead">A CytoLED panel is not a mystery box. It is a front cover, an LED board of 660 and 850 nm emitters, a reflector, a driver, and a back plate. Every layer has a job, and every number on this site is measured, not marketed.</p>
          <img className="o-hero-img" src="/forge-assets/blender/exploded/panel-exploded-hero.png" alt="A CytoLED panel exploded into its layers" />
        </div>
      </section>

      <ExplodedView />

      <section className="section">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="stack-05">
            <p className="eyebrow">Why the warm band</p>
            <h2>660 and 850 nm, <b>where cells respond.</b></h2>
            <p className="lead">{RLT_SCIENCE}</p>
            <div className="stat-row" style={{ marginTop: sp('06') }}>
              <div className="stat"><div className="n tnum">600 to 1000 nm</div><div className="l">the reported band</div></div>
              <div className="stat"><div className="n tnum">~9,000</div><div className="l">research articles</div></div>
            </div>
          </div>
          <Chart kind="melanopsin" title="Melanopsin sensitivity" unit="400 to 700 nm · linear" />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="eyebrow">Two instruments, one rhythm</p>
          <h2>Recover by day. <b>Protect the night.</b></h2>
          <div className="o-ends" style={{ marginTop: sp('06') }}>
            <ClickableTile className="o-end" href="#/o/panels">
              <span className="eyebrow">The sun line</span>
              <h3>Panels</h3>
              <p>660 and 850 nm recovery light, from the 43 W Zero to the 506 W Pentaplex, with real measured irradiance.</p>
              <span className="o-go">See them apart <ArrowRight size={16} /></span>
            </ClickableTile>
            <ClickableTile className="o-end" href="#/o/glasses">
              <span className="eyebrow">The moon line</span>
              <h3>CytoSleep glasses</h3>
              <p>Blocks the wakeful blue and green flat to 580 nm, passes the warm band, measured on a real spectrometer.</p>
              <span className="o-go">See the lens <ArrowRight size={16} /></span>
            </ClickableTile>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap" style={{ maxWidth: '56rem' }}>
          <p className="eyebrow">Questions, answered honestly</p>
          <h2>The things people <b>actually ask.</b></h2>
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
