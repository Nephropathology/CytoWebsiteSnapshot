import React from 'react';
import { Accordion, AccordionItem, ClickableTile } from '@carbon/react';
import { ArrowRight } from '@carbon/icons-react';
import Chart from '../components/Chart.jsx';
import Reviews from '../components/Reviews.jsx';
import SunArc from '../components/SunArc.jsx';
import { DAY_STEPS, FAQ } from '../realdata.js';
const sp = (n) => `var(--cds-spacing-${n})`;

/* VARIANT J "Almanac": warm, unhurried, editorial-documentary. Light catalogued like a
   naturalist's field almanac; the SunArc (the arc of a real circadian day) is the
   signature animation. Real data only, consistent .section rhythm, Carbon-square. */
export default function HomeJ() {
  return (
    <>
      <section className="section no-rule" style={{ paddingTop: sp('09') }}>
        <div className="wrap">
          <p className="eyebrow">The almanac of light</p>
          <h1 className="j-h1">Light, kept by <b>the day.</b></h1>
          <p className="lead j-lead">Your body runs on a daily curve of light: warm recovery wavelengths by day, darkness at night. CytoLED is two instruments for that curve, red and near-infrared panels to recover, CytoSleep glasses to protect the dark. Every number on this site is measured, never marketed.</p>
          <div className="j-ends">
            <ClickableTile className="j-end" href="#/j/panels">
              <span className="eyebrow">The sun line</span>
              <h2>Panels</h2>
              <p>660 and 850 nm recovery light, from the 43 W Zero to the 506 W Pentaplex, with real measured irradiance.</p>
              <span className="j-go">Recover by day <ArrowRight size={16} /></span>
            </ClickableTile>
            <ClickableTile className="j-end" href="#/j/glasses">
              <span className="eyebrow">The moon line</span>
              <h2>CytoSleep glasses</h2>
              <p>Blocks the wakeful blue and green flat to 580 nm and passes the warm band, measured on a real spectrometer.</p>
              <span className="j-go">Protect the night <ArrowRight size={16} /></span>
            </ClickableTile>
          </div>
        </div>
      </section>

      <SunArc />

      <section className="section">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="stack-05">
            <p className="eyebrow">The science, measured</p>
            <h2>Why the warm end is the <b>safe end.</b></h2>
            <p className="lead">One pigment, melanopsin, decides what your brain reads as daytime, and it peaks near 480 nm. CytoLED works at the opposite warm end (660 and 850 nm), far from that signal. The glasses simply remove everything below 580 nm.</p>
          </div>
          <Chart kind="melanopsin" title="Melanopsin sensitivity" unit="400 to 700 nm · linear" />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="eyebrow">A day on the dial</p>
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
