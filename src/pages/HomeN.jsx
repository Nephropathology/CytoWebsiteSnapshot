import React from 'react';
import { Accordion, AccordionItem, ClickableTile } from '@carbon/react';
import { ArrowRight } from '@carbon/icons-react';
import Chart from '../components/Chart.jsx';
import Reviews from '../components/Reviews.jsx';
import Cytology from '../components/Cytology.jsx';
import { FAQ } from '../realdata.js';
const sp = (n) => `var(--cds-spacing-${n})`;

/* VARIANT N "Cytology": the brand's literal name (Cyto = cell). A real Blender cell is the
   signature; scrolling descends from the skin toward the mitochondria where the warm light is
   absorbed. Organic depth, mechanistic + hedged copy, real data only, Carbon-square. */
export default function HomeN() {
  return (
    <>
      <section className="section no-rule n-hero" style={{ paddingTop: sp('09') }}>
        <div className="wrap">
          <p className="eyebrow">Cyto · the cell</p>
          <h1 className="n-h1">The name means <b>cell.</b></h1>
          <p className="lead n-lead">CytoLED is light aimed at the smallest scale it is studied to reach. Red and near-infrared, 660 and 850 nm, is the band the research follows into tissue, toward the cell. We deliver the measured band and link the research plainly, without turning it into a promise.</p>
          <img className="n-hero-img" src="/forge-assets/blender/cell/cell-hero.png" alt="A single cell rendered in glass, with glowing mitochondria and warm light" />
          <p className="cite n-cap">A single cell: the glass membrane, the nucleus at its centre, and the glowing mitochondria, the organelle the research most often names as the site of red and near-infrared absorption.</p>
        </div>
      </section>

      <Cytology />

      <section className="section">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="stack-05">
            <p className="eyebrow">The other half</p>
            <h2>By night, the job is <b>to block, not deliver.</b></h2>
            <p className="lead">The same clock that the warm band never disturbs is run by one pigment, melanopsin, peaking near 480 nm. CytoSleep removes everything below 580 nm so your evening screens stop sending a daytime cue, while you can still read by the warm band.</p>
          </div>
          <Chart kind="melanopsin" title="Melanopsin sensitivity" unit="400 to 700 nm · linear" />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="eyebrow">Two instruments, one rhythm</p>
          <h2>Reach the cell by day. <b>Protect the clock by night.</b></h2>
          <div className="n-ends" style={{ marginTop: sp('06') }}>
            <ClickableTile className="n-end" href="#/n/panels">
              <span className="eyebrow">The sun line</span>
              <h3>Panels</h3>
              <p>660 and 850 nm recovery light, from the 43 W Zero to the 506 W Pentaplex, with real measured irradiance.</p>
              <span className="n-go">Deliver the band <ArrowRight size={16} /></span>
            </ClickableTile>
            <ClickableTile className="n-end" href="#/n/glasses">
              <span className="eyebrow">The moon line</span>
              <h3>CytoSleep glasses</h3>
              <p>Blocks the wakeful blue and green flat to 580 nm, passes the warm band, measured on a real spectrometer.</p>
              <span className="n-go">Protect the night <ArrowRight size={16} /></span>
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
