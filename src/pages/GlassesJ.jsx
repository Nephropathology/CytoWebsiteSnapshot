import React, { useState } from 'react';
import { Tag, Accordion, AccordionItem } from '@carbon/react';
import Chart from '../components/Chart.jsx';
import SpecTable from '../components/SpecTable.jsx';
import BuyButton from '../components/BuyButton.jsx';
import Reviews from '../components/Reviews.jsx';
import { GLASSES, ASSETS, GLASSES_FAQ } from '../realdata.js';
const sp = (n) => `var(--cds-spacing-${n})`;
const cap = (s) => (typeof s === 'string' && /[a-z]/.test(s[0]) ? s[0].toUpperCase() + s.slice(1) : s);

/* VARIANT J glasses "Almanac": one product, the Joovv-style product layout (image / price /
   specs at top, then the real transmission comparison, FAQ, reviews). Consistent sections. */
export default function GlassesJ() {
  const imgs = [ASSETS.glassesProduct, ...ASSETS.glassesPeople];
  const [img, setImg] = useState(0);
  return (
    <>
      <section className="section no-rule" style={{ paddingTop: sp('09') }}>
        <div className="wrap">
          <p className="eyebrow">The moon line · the glasses</p>
          <h1 className="j-h1">CytoSleep, by <b>the night.</b></h1>
          <p className="lead j-lead">One measured job: remove the wakeful blue and green your screens still throw after dark, flat to 580 nm, and pass only the warm band you can still read by. Worn the last hour or two before sleep.</p>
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
            <p className="lead">Sleep-support eyewear, not sunglasses. The warm pass band means you can still see colour and read while the wakeful light is gone.</p>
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
