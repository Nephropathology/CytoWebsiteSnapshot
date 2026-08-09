import React, { useState } from 'react';
import { Tag } from '@carbon/react';
import CinematicHero from '../components/CinematicHero.jsx';
import CutoffScrolly from '../components/CutoffScrolly.jsx';
import Chart from '../components/Chart.jsx';
import SpecTable from '../components/SpecTable.jsx';
import BuyButton from '../components/BuyButton.jsx';
import Reviews from '../components/Reviews.jsx';
import { GLASSES, ASSETS, VIDEO, MELANOPSIN } from '../realdata.js';
const sp = (n) => `var(--cds-spacing-${n})`;
const cap = (s) => (typeof s === 'string' && /[a-z]/.test(s[0]) ? s[0].toUpperCase() + s.slice(1) : s);

/* VARIANT C glasses, "Cinematic": full-bleed footage hero, then the loved CUTOFF
   scrubbed cinematically (footage → dusk as the block closes), then buy + reviews. */
export default function GlassesCinematic() {
  const imgs = [ASSETS.glassesProduct, ...ASSETS.glassesPeople];
  const [img, setImg] = useState(0);
  return (
    <>
      <CinematicHero compact video={VIDEO.reading}
        eyebrow="The moon line · protect at night"
        title={<>Keep the night <b>dark.</b></>}
        sub="Worn the last hour before sleep. Scroll to watch the cut close on real footage." />

      {/* DISTINCT pinned animation: the cinematic cutoff (footage scrubs to dusk) */}
      <CutoffScrolly />

      {/* buy, over the film, a glass card column */}
      <section className="section cine-section">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="media"><img src={imgs[img]} alt="CytoSleep glasses" />
            <div className="gallery" style={{ marginTop: sp('03') }}>{imgs.map((src, i) => <button key={i} className={i === img ? 'sel' : ''} onClick={() => setImg(i)} aria-label={`View ${i + 1}`}><img src={src} alt="" loading="lazy" /></button>)}</div>
          </div>
          <div className="buybox stack-05">
            <p className="eyebrow">CytoSleep glasses</p>
            <h2>The last hour, <b>protected.</b></h2>
            <p className="lead">Blocks the wakeful blue and green flat to 580 nm; passes only the warm band.</p>
            <div className="feat-row"><Tag type="purple">{GLASSES.frame} frame</Tag><Tag type="warm-gray">{cap(GLASSES.material)} · {GLASSES.weight_g} g</Tag></div>
            <div className="price">€{GLASSES.price_eur}</div>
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

      <section className="section cine-section">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="stack-05">
            <p className="eyebrow">The measurement</p>
            <h2>Blocks where it counts. <b>Leaks nowhere.</b></h2>
            <p className="lead">Measured on a Hopoocolor OHSP-350F, essentially nothing below 580 nm, then the warm band opens.</p>
          </div>
          <Chart kind="transmission" title="Lens transmission" unit="% · Hopoocolor OHSP-350F" />
        </div>
      </section>

      {/* the science, real cytoled.com melanopsin copy */}
      <section className="section cine-section">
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

      <section className="section cine-section">
        <div className="wrap"><p className="eyebrow">What people say</p><h2>Real wearers, in their words.</h2><Reviews count={6} /></div>
      </section>
    </>
  );
}
