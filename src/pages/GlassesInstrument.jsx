import React, { useState } from 'react';
import { imgProps } from '../imgset.js';
import { Accordion, AccordionItem } from '@carbon/react';
import { Checkmark } from '@carbon/icons-react';
import OriginalTransmissionGraphs from '../components/OriginalTransmissionGraphs.jsx';
import BuyButton from '../components/BuyButton.jsx';
import Reviews from '../components/Reviews.jsx';
import Reveal from '../components/Reveal.jsx';
import CountUp from '../components/CountUp.jsx';
import Deferred from '../components/Deferred.jsx';
import PinnedBlockShutter from '../components/PinnedBlockShutter.jsx';
import PinnedMech from '../components/PinnedMech.jsx';
import Melanopsin480Sweep from '../lab/Melanopsin480Sweep.jsx';
import { GLASSES, ASSETS, GLASSES_FAQ, GLASSES_DESC, MELANOPSIN, GLASSES_SPEC_EXPLAIN, GLASSES_FIT, GLASSES_TRUST } from '../realdata.js';
const sp = (n) => `var(--cds-spacing-${n})`;
const cap = (s) => (typeof s === 'string' && /[a-z]/.test(s[0]) ? s[0].toUpperCase() + s.slice(1) : s);

/* VARIANT A glasses, "The Instrument": the night lens read as a measured instrument.
   Gauge readout console + the transmission curve BUILDING (PinnedTransmission).
   2026-07-06 expansion: product-first buy flow with trust, per-spec plain-language
   explanations, who-it-is-for, and the measured science, all real. */
export default function GlassesInstrument() {
  const imgs = [ASSETS.glassesProduct, ...ASSETS.glassesPeople];
  const [img, setImg] = useState(0);
  const gauges = [
    ['Frame', cap(GLASSES.frame), ''], ['Material', cap(GLASSES.material), ''],
    ['Lens', GLASSES.lens_mm, 'mm'], ['Weight', GLASSES.weight_g, 'g'],
    ['Blocks', '≤' + GLASSES.block_nm, 'nm'], ['Passes', `${GLASSES.passband[0]}–${GLASSES.passband[1]}`, 'nm'],
  ];
  // Full spec sheet WITH plain-language explanations (critique C18/C19).
  const specSheet = [
    { key: 'block', label: 'Blocks below', value: '≤' + GLASSES.block_nm, unit: 'nm' },
    { key: 'passband', label: 'Passes', value: `${GLASSES.passband[0]}–${GLASSES.passband[1]}`, unit: 'nm' },
    { key: 'frame', label: 'Frame', value: cap(GLASSES.frame), unit: '', prose: true },
    { key: 'material', label: 'Material', value: cap(GLASSES.material), unit: '', prose: true },
    { key: 'lens', label: 'Lens width', value: GLASSES.lens_mm, unit: 'mm' },
    { key: 'weight', label: 'Weight', value: GLASSES.weight_g, unit: 'g' },
  ];
  return (
    <>
      {/* #15: Joovv-style commerce hero - gallery left, buy box right (same .jv-
          register as the Panels redo). All values real, from the spectrometer. */}
      <section className="section no-rule jv-hero jv-hero--glasses">
        <div className="wrap jv-grid">
          <div className="jv-gallery">
            <div className="jv-main"><img {...imgProps(imgs[img], '(max-width: 720px) 92vw, 700px')} alt="CytoSleep glasses" fetchpriority="high" /></div>
            <div className="jv-thumbs" role="group" aria-label="CytoSleep images">
              {imgs.map((src, i) => (
                <button key={i} type="button" className={'jv-thumb' + (i === img ? ' on' : '')} aria-pressed={i === img} aria-label={`View image ${i + 1} of ${imgs.length}`} onClick={() => setImg(i)}>
                  {/* v3 F4-1: 320px derivative, original as fallback */}
                  <img src={src + '.thumb.jpg'} onError={(e) => { if (e.currentTarget.src !== src) e.currentTarget.src = src; }} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          </div>

          <div className="jv-buy">
            <p className="eyebrow">The moon line · blocks to 580 nm</p>
            <h1 className="jv-name">CytoSleep <b>glasses</b></h1>
            <div className="jv-price tnum">€{GLASSES.price_eur}</div>
            <p className="jv-tag">Worn the last hour before sleep</p>
            {/* Codex finding 4 (see PanelsInstrument): the product must appear
                in the first phone viewport - shape/appearance is the core
                decision input for glasses. Mobile-only, decorative. */}
            <div className="jv-buy-media" aria-hidden="true"><img {...imgProps(imgs[img], '(max-width: 720px) 92vw, 320px')} alt="" /></div>
            {/* Maurits 2026-08-10: phone gallery thumbs directly under the
                buy-box image, same as the panels page */}
            <div className="jv-thumbs jv-buy-thumbs" role="group" aria-label="CytoSleep images">
              {imgs.map((src, i) => (
                <button key={i} type="button" className={'jv-thumb' + (i === img ? ' on' : '')} aria-pressed={i === img} aria-label={`View image ${i + 1} of ${imgs.length}`} onClick={() => setImg(i)}>
                  <img src={src + '.thumb.jpg'} onError={(e) => { if (e.currentTarget.src !== src) e.currentTarget.src = src; }} alt="" loading="lazy" />
                </button>
              ))}
            </div>
            <p className="jv-fit"><span>Best for</span> reading screens after dark without losing sleep.</p>
            <BuyButton label="Add to cart" price={GLASSES.price_eur} id="cytosleep" name="CytoSleep glasses" />
            <ul className="jv-trust">
              {GLASSES_TRUST.map((t) => <li key={t}><Checkmark size={16} />{t}</li>)}
            </ul>
            <p className="jv-prov">Transmission measured on a Hopoocolor OHSP-350F spectrometer.</p>
            <p className="jv-desc">{GLASSES_DESC}</p>
            <div className="pi-gauges jv-gauges">
              {gauges.map(([l, v, u]) => (<div key={l} className="pi-gauge"><span className="pi-gauge-l">{l}</span><span className="pi-gauge-v tnum">{v}<em>{u}</em></span></div>))}
            </div>
          </div>
        </div>
      </section>

      {/* A21 fix: scrapped the broken curve-drawing animation for the meaningful
          block-shutter (the cool end closing to 580 nm), to the A6 quality bar. */}
      <PinnedBlockShutter />

      {/* every spec, explained (critique C18/C19: reframe + explain why it matters)
          brief 13: ambient bg classes now carry CONTINUOUSLY down the page (the
          three flat sections before "One pigment" were the filed inconsistency) */}
      <Deferred minHeight={900}><section className="section no-rule jv-band bg-rings">
        <div className="wrap">
          <p className="eyebrow">Specifications</p>
          <h2>Every number, <b>and why it matters at night.</b></h2>
          <p className="lead" style={{ margin: `${sp('04')} 0 ${sp('07')}`, maxWidth: '46rem' }}>A sleep lens is only as good as what it blocks and what it keeps. Here is exactly what the CytoSleep lens does, and why each figure is the one that matters.</p>
          <Reveal className="pi-specsheet">
            {specSheet.map((r) => (
              <div key={r.key} className="pi-spec">
                <div className="pi-spec-head">
                  <span className="pi-spec-l">{r.label}</span>
                  <span className={'pi-spec-v ' + (r.prose ? 'is-prose' : 'tnum')}>{r.value}{r.unit && <em>{' ' + r.unit}</em>}</span>
                </div>
                <p className="pi-spec-why">{GLASSES_SPEC_EXPLAIN[r.key]}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section></Deferred>

      <Deferred minHeight={800}><section className="section no-rule jv-band bg-soft">
        <div className="wrap">
          <p className="eyebrow">The measurement, CytoSleep vs a typical competitor</p>
          <h2>Blocks where it counts. <b>Leaks nowhere.</b></h2>
          <p className="lead" style={{ margin: `${sp('04')} 0 ${sp('07')}`, maxWidth: '46rem' }}>Hopoocolor OHSP-350F. CytoSleep transmits essentially nothing below 580 nm, far less than a typical competitor, then opens to the warm band.</p>
          {/* #13: replaced the custom transmission chart (broken y-axis label
              collision) with the three original graphs from live cytoled.com. */}
          <OriginalTransmissionGraphs />
        </div>
      </section></Deferred>

      {/* the science, real cytoled.com melanopsin copy (the 'why it matters' the critique asked for) */}
      <Deferred minHeight={800}><section className="section no-rule jv-band bg-soft">
        <div className="wrap" style={{ maxWidth: '64rem' }}>
          <p className="eyebrow">Why blocking blue and green works</p>
          <h2>One pigment decides whether your brain <b>thinks it is daytime.</b></h2>
          <Reveal className="sci-grid" style={{ marginTop: sp('07') }}>
            {MELANOPSIN.map((s2, i) => (
              <div key={i} className="sci-card"><h3>{s2.h}</h3><p>{s2.p}</p></div>
            ))}
          </Reveal>
          <div className="stat-row" style={{ marginTop: sp('08') }}>
            <div className="stat"><div className="n tnum"><CountUp value={480} suffix=" nm" sep={false} /></div><div className="l">melanopsin peak, the wakeful signal</div></div>
            <div className="stat"><div className="n tnum"><CountUp value={580} suffix=" nm" sep={false} /></div><div className="l">CytoSleep blocks flat up to here</div></div>
            <div className="stat"><div className="n tnum">610–630 nm</div><div className="l">the warm band it keeps open, so screens stay readable</div></div>
          </div>
          <p className="cite" style={{ marginTop: sp('05') }}>Drawn from the melanopsin and wakefulness explainer on cytoled.com. General mechanism, not medical advice.</p>
        </div>
      </section></Deferred>

      {/* brief 14: THE GATE melanopsin graph REMOVED. brief 16/17: the STAR-KEEPER
          melanopsin-480 sweep (Maurits: "really, really excellent") takes its slot -
          the visual telling of the 480 nm peak the prose above just described: scroll
          a probe across the spectrum and watch the wakeful-signal meter spike at
          480 nm blue-green, then flatline through red and IR. Real curve (Govardovskii
          A1 nomogram, peak 480). No placeholder copy. */}
      <Deferred minHeight={900}><PinnedMech
        mech={Melanopsin480Sweep}
        kicker="The wakeful signal, measured"
        title="Only one colour wakes you up."
        caption="Your brain reads daytime through one pigment, melanopsin, and its response peaks at 480 nm blue-green. Across red and the 660 to 850 nm band it is essentially silent. That is why CytoSleep blocks the cool end and keeps the warm band open. The curve is the standard human melanopsin action spectrum, peaking at 480 nm."
        viewports={2.6}
        mobileViewports={2.2}
      /></Deferred>

      {/* who it's for (critique #15 MORE CONTENT) */}
      <Deferred minHeight={700}><section className="section no-rule jv-band bg-rings">
        <div className="wrap">
          <p className="eyebrow">Who wears them, and when</p>
          <h2>One job, <b>done at the right time.</b></h2>
          <Reveal className="sci-grid" style={{ marginTop: sp('07') }}>
            {GLASSES_FIT.map((f) => (
              <div key={f.h} className="sci-card"><h3>{f.h}</h3><p>{f.p}</p></div>
            ))}
          </Reveal>
        </div>
      </section></Deferred>

      <Deferred minHeight={620}><section className="section no-rule jv-band bg-mesh">
        <div className="wrap" style={{ maxWidth: '56rem' }}>
          <p className="eyebrow">FAQ</p>
          <h2>Before you <b>put them on.</b></h2>
          <Accordion size="lg" style={{ marginTop: sp('06') }}>{GLASSES_FAQ.map((f, i) => (<AccordionItem key={i} title={f.q}>{f.a}</AccordionItem>))}</Accordion>
        </div>
      </section></Deferred>

      <Deferred minHeight={860}><section className="section no-rule jv-band bg-soft">
        <div className="wrap">
          <p className="eyebrow">What people say</p><h2>Real wearers, in their words.</h2>
          <Reviews count={6} /><p className="cite" style={{ marginTop: sp('06') }}>Verbatim from CytoSleep affiliates. Words unedited, photos as provided.</p>
        </div>
      </section></Deferred>
    </>
  );
}
