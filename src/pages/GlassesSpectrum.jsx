import React, { useState } from 'react';
import { Tag, Accordion, AccordionItem } from '@carbon/react';
import Chart from '../components/Chart.jsx';
import SpecTable from '../components/SpecTable.jsx';
import BuyButton from '../components/BuyButton.jsx';
import Reviews from '../components/Reviews.jsx';
import PinnedBlockShutter from '../components/PinnedBlockShutter.jsx';
import { GLASSES, ASSETS, GLASSES_FAQ, MELANOPSIN } from '../realdata.js';
const sp = (n) => `var(--cds-spacing-${n})`;
const cap = (s) => (typeof s === 'string' && /[a-z]/.test(s[0]) ? s[0].toUpperCase() + s.slice(1) : s);

/* VARIANT B glasses, "Spectrum": the transmission band is the spine. The block-closing
   shutter (PinnedBlockShutter) is the centerpiece; bright editorial, wavelength-forward. */
export default function GlassesSpectrum() {
  const imgs = [ASSETS.glassesProduct, ...ASSETS.glassesPeople];
  const [img, setImg] = useState(0);
  return (
    <>
      <section className="section no-rule" style={{ paddingTop: sp('09') }}>
        <div className="wrap">
          <span className="sr-tag sr-tag--cool">Cool end · blocked to 580 nm</span>
          <h1 style={{ marginTop: sp('04') }}>The night lens, <b>by wavelength.</b></h1>
          <p className="lead" style={{ marginTop: sp('05'), maxWidth: '48rem' }}>CytoSleep is defined by where it sits on the spectrum: it removes everything your clock reads as daytime and passes only the warm band. Here's that band, closing.</p>
        </div>
      </section>

      {/* DISTINCT pinned animation: the block shutter closing across the spectrum */}
      <PinnedBlockShutter />

      {/* buy, bright editorial */}
      <section className="section">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="ps-media"><img src={imgs[img]} alt="CytoSleep glasses" /></div>
          <div className="stack-05">
            <div className="ps-wl"><span className="ps-wl-pill ps-wl-850">blocks ≤ 580 nm</span><span className="ps-wl-pill" style={{ background: '#c98a00', color: '#2a1c00' }}>passes 610–630</span></div>
            <h2>Keep the night <b>dark.</b></h2>
            <p className="lead">Worn the last hour before sleep; the warm pass band means you can still read and see colour while the wakeful light is gone.</p>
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

      <section className="section bg-soft">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="stack-05">
            <p className="eyebrow">The measurement, CytoSleep vs a typical competitor</p>
            <h2>Blocks where it counts. <b>Leaks nowhere.</b></h2>
            <p className="lead">Hopoocolor OHSP-350F. Essentially nothing below 580 nm, far less than a typical competitor, then it opens to the warm band.</p>
          </div>
          <Chart kind="transmission" title="Lens transmission" unit="% · Hopoocolor OHSP-350F" />
        </div>
      </section>

      {/* the science, real cytoled.com melanopsin copy */}
      <section className="section">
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

      <section className="section">
        <div className="wrap" style={{ maxWidth: '56rem' }}>
          <p className="eyebrow">Questions, answered honestly</p>
          <h2>Before you <b>put them on.</b></h2>
          <Accordion size="lg" style={{ marginTop: sp('06') }}>{GLASSES_FAQ.map((f, i) => (<AccordionItem key={i} title={f.q}>{f.a}</AccordionItem>))}</Accordion>
        </div>
      </section>

      <section className="section">
        <div className="wrap"><p className="eyebrow">What people say</p><h2>Real wearers, in their words.</h2><Reviews count={6} /></div>
      </section>
    </>
  );
}
