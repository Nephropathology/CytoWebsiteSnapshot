import React from 'react';
import { Accordion, AccordionItem, ClickableTile } from '@carbon/react';
import { ArrowRight } from '@carbon/icons-react';
import Chart from '../components/Chart.jsx';
import Reviews from '../components/Reviews.jsx';
import PinnedCoherence from '../components/PinnedCoherence.jsx';
import { DAY_STEPS, FAQ } from '../realdata.js';
const sp = (n) => `var(--cds-spacing-${n})`;

/* VARIANT K "Coherence": the QRI/coherence aesthetic with Carbon rigor. Dark, refined,
   a crisp vector symmetric field at z<0 (CoherenceField, wired in App Layout) behind crisp
   data panels; the PinnedCoherence signature animation (scatter resolving into rhythm).
   Real data only, 2 cool hues + 1 accent, contrast-gated. */
export default function HomeK() {
  return (
    <>
      <section className="section no-rule" style={{ paddingTop: sp('09') }}>
        <div className="wrap">
          <p className="eyebrow">Coherence</p>
          <h1 className="k-h1">Order, out of <b>light.</b></h1>
          <p className="lead k-lead">Your body is a set of rhythms, and light is what keeps them in phase. Give it the warm recovery wavelengths by day and real darkness at night, and the whole pattern locks in. CytoLED is two precise instruments for that: red and near-infrared panels, and CytoSleep glasses. Every figure here is measured.</p>
          <div className="k-ends">
            <ClickableTile className="k-end" href="#/k/panels">
              <span className="eyebrow">Recover</span>
              <h2>Panels</h2>
              <p>660 and 850 nm, from the 43 W Zero to the 506 W Pentaplex, with real measured irradiance.</p>
              <span className="k-go">The panels <ArrowRight size={16} /></span>
            </ClickableTile>
            <ClickableTile className="k-end" href="#/k/glasses">
              <span className="eyebrow">Protect</span>
              <h2>CytoSleep glasses</h2>
              <p>Flat to 580 nm, passing only the warm band, measured on a real spectrometer.</p>
              <span className="k-go">The glasses <ArrowRight size={16} /></span>
            </ClickableTile>
          </div>
        </div>
      </section>

      <PinnedCoherence />

      <section className="section">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="stack-05">
            <p className="eyebrow">The science, measured</p>
            <h2>One pigment runs the <b>clock.</b></h2>
            <p className="lead">Melanopsin decides what your brain reads as daytime, peaking near 480 nm. CytoLED works at the opposite warm end (660 and 850 nm), far from that signal; the glasses remove everything below 580 nm.</p>
          </div>
          <Chart kind="melanopsin" title="Melanopsin sensitivity" unit="400 to 700 nm · linear" />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="eyebrow">A day in phase</p>
          <h2>Two lights, <b>one rhythm.</b></h2>
          <ol className="daytl" style={{ marginTop: sp('06') }}>
            {DAY_STEPS.map((s, i) => (
              <li key={i} className="daytl-step">
                <span className="daytl-time tnum">{s.time}</span>
                <span className="daytl-dot" aria-hidden="true" />
                <div className="daytl-body"><h3>{s.h}</h3><p>{s.p}</p></div>
              </li>
            ))}
          </ol>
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
