import React from 'react';
import { Accordion, AccordionItem, ClickableTile } from '@carbon/react';
import { ArrowRight } from '@carbon/icons-react';
import Chart from '../components/Chart.jsx';
import Reviews from '../components/Reviews.jsx';
import Orrery from '../components/Orrery.jsx';
import { FAQ } from '../realdata.js';
const sp = (n) => `var(--cds-spacing-${n})`;

/* VARIANT M "Orrery": the circadian sky as a celestial-mechanics instrument. A real Blender
   armillary (brass rings, orange sun = panels, purple moon = glasses) anchors a dark, precise
   astronomical treatment. Scroll turns a real day. Real data only, Carbon-square. */
export default function HomeM() {
  return (
    <>
      <section className="section no-rule m-hero" style={{ paddingTop: sp('09') }}>
        <div className="wrap">
          <p className="eyebrow">The circadian instrument</p>
          <h1 className="m-h1">Your day has <b>two lights.</b></h1>
          <p className="lead m-lead">One runs your clock, one repairs your cells. CytoLED builds both to the same standard: red and near-infrared panels for the sun half of your day, CytoSleep glasses for the moon half. Read it like an instrument, every value measured, never marketed.</p>
          <img className="m-hero-img" src="/forge-assets/blender/orrery/orrery-hero.png" alt="A brass armillary instrument with an orange sun and a pale moon" />
        </div>
      </section>

      <Orrery />

      <section className="section">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="stack-05">
            <p className="eyebrow">The mechanism</p>
            <h2>One pigment keeps <b>the whole clock.</b></h2>
            <p className="lead">Melanopsin, a photopigment in your eye, peaks near 480 nm and tells your brain it is daytime. CytoLED works at the opposite warm end (660 and 850 nm), far from that signal; the glasses simply remove everything below 580 nm so the evening stops sending a daytime cue.</p>
          </div>
          <Chart kind="melanopsin" title="Melanopsin sensitivity" unit="400 to 700 nm · linear" />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="eyebrow">Two instruments, one rhythm</p>
          <h2>Recover by day. <b>Protect the night.</b></h2>
          <div className="m-ends" style={{ marginTop: sp('06') }}>
            <ClickableTile className="m-end" href="#/m/panels">
              <span className="eyebrow">The sun line</span>
              <h3>Panels</h3>
              <p>660 and 850 nm recovery light, from the 43 W Zero to the 506 W Pentaplex, with real measured irradiance.</p>
              <span className="m-go">Enter the sun line <ArrowRight size={16} /></span>
            </ClickableTile>
            <ClickableTile className="m-end" href="#/m/glasses">
              <span className="eyebrow">The moon line</span>
              <h3>CytoSleep glasses</h3>
              <p>Blocks the wakeful blue and green flat to 580 nm, passes the warm band, measured on a real spectrometer.</p>
              <span className="m-go">Enter the moon line <ArrowRight size={16} /></span>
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
