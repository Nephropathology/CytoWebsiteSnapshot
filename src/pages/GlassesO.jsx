import React, { useState } from 'react';
import { Tag, Accordion, AccordionItem } from '@carbon/react';
import Chart from '../components/Chart.jsx';
import SpecTable from '../components/SpecTable.jsx';
import BuyButton from '../components/BuyButton.jsx';
import Reviews from '../components/Reviews.jsx';
import { GLASSES, ASSETS, GLASSES_FAQ, GLASSES_DESC, MELANOPSIN } from '../realdata.js';
const sp = (n) => `var(--cds-spacing-${n})`;
const cap = (s) => (typeof s === 'string' && /[a-z]/.test(s[0]) ? s[0].toUpperCase() + s.slice(1) : s);

/* VARIANT O glasses "Exploded": the lens as an engineered filter. Clean commerce layout,
   the real transmission curve as the proof, the melanopsin science, FAQ, reviews. */
export default function GlassesO() {
  const imgs = [ASSETS.glassesProduct, ...ASSETS.glassesPeople];
  const [img, setImg] = useState(0);
  return (
    <>
      <section className="section no-rule o-hero" style={{ paddingTop: sp('09') }}>
        <div className="wrap">
          <p className="eyebrow">The moon line · the glasses</p>
          <h1 className="o-h1">One lens, <b>one measured job.</b></h1>
          <p className="lead o-lead">The CytoSleep lens is an engineered optical filter: it removes the wakeful blue and green flat to 580 nm and passes the warm band you can still read by. The proof is the measured transmission curve below, not a claim.</p>
        </div>
      </section>

      <section className="section no-rule">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div>
            <div className="media"><img src={imgs[img]} alt="CytoSleep glasses" /></div>
            <div className="gallery">{imgs.map((src, i) => <button key={i} className={i === img ? 'sel' : ''} onClick={() => setImg(i)} aria-label={`View ${i + 1}`}><img src={src} alt="" loading="lazy" /></button>)}</div>
          </div>
          <div className="buybox stack-05">
            <h2>{GLASSES.name}</h2>
            <p className="lead">{GLASSES_DESC}</p>
            <div className="feat-row"><Tag type="purple">{GLASSES.frame} frame</Tag><Tag type="warm-gray">{cap(GLASSES.material)} · {GLASSES.weight_g} g</Tag></div>
            <div className="price tnum">€{GLASSES.price_eur}</div>
            <BuyButton label="Add to cart" price={GLASSES.price_eur} />
            <SpecTable ariaLabel="CytoSleep specifications" headers={['Specification', 'Value']} rows={[
              ['Frame', cap(GLASSES.frame)], ['Material', cap(GLASSES.material)],
              ['Lens / bridge / temple', `${GLASSES.lens_mm} / ${GLASSES.bridge_mm} / ${GLASSES.temple_mm} mm`],
              ['Weight', `${GLASSES.weight_g} g`], ['Blocks', `Flat to ${GLASSES.block_nm} nm`],
              ['Lets through', `Warm ${GLASSES.passband[0]} to ${GLASSES.passband[1]} nm`],
            ]} />
          </div>
        </div>
      </section>

      <section className="section no-rule">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="stack-05">
            <p className="eyebrow">The measurement, CytoSleep vs a typical competitor</p>
            <h2>Blocks where it counts. <b>Leaks nowhere.</b></h2>
            <p className="lead">Hopoocolor OHSP-350F. CytoSleep transmits essentially nothing below 580 nm, far less than a typical competitor, then opens to the warm band.</p>
          </div>
          <Chart kind="transmission" title="Lens transmission" unit="% · Hopoocolor OHSP-350F" />
        </div>
      </section>

      <section className="section no-rule">
        <div className="wrap" style={{ maxWidth: '64rem' }}>
          <p className="eyebrow">Why blocking blue and green works</p>
          <h2>One pigment decides whether your brain <b>thinks it is daytime.</b></h2>
          <div className="sci-grid" style={{ marginTop: sp('07') }}>
            {MELANOPSIN.map((s2, i) => (
              <div key={i} className="sci-card"><h3>{s2.h}</h3><p>{s2.p}</p></div>
            ))}
          </div>
          <p className="cite" style={{ marginTop: sp('05') }}>Drawn from the melanopsin and wakefulness explainer on cytoled.com. General mechanism, not medical advice.</p>
        </div>
      </section>

      <section className="section no-rule">
        <div className="wrap" style={{ maxWidth: '56rem' }}>
          <p className="eyebrow">Questions, answered honestly</p>
          <h2>Before you <b>put them on.</b></h2>
          <Accordion size="lg" style={{ marginTop: sp('06') }}>{GLASSES_FAQ.map((f, i) => (<AccordionItem key={i} title={f.q}>{f.a}</AccordionItem>))}</Accordion>
        </div>
      </section>

      <section className="section no-rule">
        <div className="wrap"><p className="eyebrow">What people say</p><h2>Real wearers, in their words.</h2><Reviews count={6} /></div>
      </section>
    </>
  );
}
