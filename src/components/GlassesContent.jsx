import React, { useState, useEffect, useRef } from 'react';
import { Tag, Accordion, AccordionItem } from '@carbon/react';
import Chart from './Chart.jsx';
import Reviews from './Reviews.jsx';
import SpecTable from './SpecTable.jsx';
import BuyButton from './BuyButton.jsx';
import ScrollVideo from './ScrollVideo.jsx';
import SectionVideo from './SectionVideo.jsx';
import PinnedSpectrum from './PinnedSpectrum.jsx';
import { GLASSES, ASSETS, VIDEO, GLASSES_FAQ } from '../realdata.js';

const sp = (n) => `var(--cds-spacing-${n})`;
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const band = (p, c, w) => clamp(1 - Math.abs(p - c) / w);
const cap = (s) => (typeof s === 'string' && /[a-z]/.test(s[0]) ? s[0].toUpperCase() + s.slice(1) : s);
// cutoff colour: the wavelength the block has swept up to (380→580 nm) → its RGB,
// so the background orb tracks the colour the lens is currently filtering (round-6).
function wl2rgb(wl){ let r=0,g=0,b=0; if(wl>=380&&wl<440){r=-(wl-440)/60;b=1;} else if(wl<490){g=(wl-440)/50;b=1;} else if(wl<510){g=1;b=-(wl-510)/20;} else if(wl<580){r=(wl-510)/70;g=1;} else if(wl<645){r=1;g=-(wl-645)/65;} else if(wl<=780){r=1;} return `rgb(${(r*255)|0},${(g*255)|0},${(b*255)|0})`; }
const CAPS = [
  { h: <>Your evening light still glows <b>across the whole spectrum.</b></>, p: 'Screens and lamps emit blue and green as well as warm red, long after the sun is gone.' },
  { h: <>One pigment reads <b>480 nm</b> as daytime.</>, p: 'Melanopsin peaks in the cyan and holds your brain awake. It barely listens to red.' },
  { h: <>CytoSleep cuts it, <b>flat to 580 nm.</b></>, p: 'The wakeful blue and green are blocked. Only the warm 610 to 630 nm passes, so you can still see.' },
];

/* Shared glasses body. round-5: BUY is EARLY (top), then the loved scroll-cutoff
   animation, then the 3-series transmission graph, then reviews. Spec-table copy
   cleaned (consistent caps, no non-measured rows, clearer labels). */
export default function GlassesContent() {
  const galleryImgs = [ASSETS.glassesProduct, ...ASSETS.glassesPeople];
  const [img, setImg] = useState(0);
  const scrollyRef = useRef(null);
  const [st, setSt] = useState({ p: 0, mel: 0, blk: 0, warm: 0, cut: wl2rgb(380), ca: 1, cb: 0, cc: 0 });
  useEffect(() => {
    let ticking = false;
    function onScroll() {
      const el = scrollyRef.current; if (!el) return;
      const r = el.getBoundingClientRect(); const p = clamp((-r.top) / Math.max(1, el.offsetHeight - innerHeight));
      const blk = clamp((p - 0.46) / 0.42);
      setSt({ p, mel: clamp((p - 0.04) / 0.40), blk, warm: blk, cut: wl2rgb(380 + blk * 200),
        ca: band(p, 0.12, 0.16), cb: band(p, 0.50, 0.16), cc: band(p, 0.86, 0.16) });   // narrow bands → no doubled headings
    }
    function h() { if (!ticking) { requestAnimationFrame(() => { onScroll(); ticking = false; }); ticking = true; } }
    window.addEventListener('scroll', h, { passive: true }); onScroll();
    return () => window.removeEventListener('scroll', h);
  }, []);

  return (
    <>
      {/* EARLY BUY, product + add-to-cart right at the top */}
      <section className="section no-rule" style={{ paddingTop: sp('08') }}>
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div>
            <div className="media"><img src={galleryImgs[img]} alt="CytoSleep glasses" /></div>
            <div className="gallery">{galleryImgs.map((src, i) => <button key={i} className={i === img ? 'sel' : ''} onClick={() => setImg(i)} aria-label={`View ${i + 1}`}><img src={src} alt="" loading="lazy" /></button>)}</div>
          </div>
          <div className="buybox stack-05">
            <p className="eyebrow">CytoSleep glasses</p>
            <h1 style={{ fontSize: 'clamp(2.2rem,4vw,3rem)' }}>Keep the night <b>dark.</b></h1>
            <p className="lead">Worn the last hour before sleep, CytoSleep blocks the wakeful blue and green flat to 580 nm and passes only the warm band, so your evening stops suppressing melatonin.</p>
            <div className="feat-row"><Tag type="purple">{GLASSES.frame} frame</Tag><Tag type="warm-gray">{cap(GLASSES.material)} · {GLASSES.weight_g} g</Tag></div>
            <div className="price">€{GLASSES.price_eur}</div>
            <BuyButton label="Add to cart" price={GLASSES.price_eur} />
            <SpecTable ariaLabel="CytoSleep specifications" headers={['Specification', 'Value']} rows={[
              ['Frame', cap(GLASSES.frame)],
              ['Material', cap(GLASSES.material)],
              ['Lens / bridge / temple', `${GLASSES.lens_mm} / ${GLASSES.bridge_mm} / ${GLASSES.temple_mm} mm`],
              ['Weight', `${GLASSES.weight_g} g`],
              ['Blocks', `Flat to ${GLASSES.block_nm} nm`],
              ['Lets through', `Warm ${GLASSES.passband[0]} to ${GLASSES.passband[1]} nm`],
            ]} />
          </div>
        </div>
      </section>

      {/* SCROLL CUTOFF DEMO (the loved animation) */}
      <section className="scrolly" ref={scrollyRef} aria-label="How CytoSleep shapes your evening light">
        <div className="stage" style={{ '--blk': st.blk, '--mel': st.mel, '--warm': st.warm, '--cutcol': st.cut }}>
          {/* real reading footage SCRUBS with the cut: dusk falls as the block closes */}
          <ScrollVideo className="stage-scrub" src={VIDEO.readingScrub.mp4} poster={VIDEO.readingScrub.poster} progress={st.p} />
          <div className="glow" /><div className="warm" /><div className="cutorb" aria-hidden="true" />
          <div className="stage-inner">
            <div className="label">Your evening light</div>
            <div className="caps">
              <div className="cap" style={{ opacity: st.ca }}><h2>{CAPS[0].h}</h2><p>{CAPS[0].p}</p></div>
              <div className="cap" style={{ opacity: st.cb }}><h2>{CAPS[1].h}</h2><p>{CAPS[1].p}</p></div>
              <div className="cap" style={{ opacity: st.cc }}><h2>{CAPS[2].h}</h2><p>{CAPS[2].p}</p></div>
            </div>
            <div className="specbar-wrap" role="img" aria-label="The visible spectrum, with light up to 580 nm blocked by CytoSleep">
              <div className="specbar" />
              <svg className="melc" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path pathLength="1" d="M0,99 C9,97 18,40 31,16 C40,34 47,70 56,86 C66,95 80,98 100,99" />
              </svg>
              <div className="specblock" /><div className="specpass">passes 610–630</div>
            </div>
            <div className="spec-axis"><span>380 nm</span><span>480 · melanopsin peak</span><span>580</span><span>700 nm</span></div>
          </div>
        </div>
      </section>

      {/* TRANSMISSION, 3 series */}
      <section className="section">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="stack-05">
            <p className="eyebrow">The measurement, CytoSleep vs a typical competitor</p>
            <h2>Blocks where it counts. <b>Leaks nowhere.</b></h2>
            <p className="lead">Measured on a Hopoocolor OHSP-350F. CytoSleep transmits essentially nothing below 580 nm, far less than a typical competitor lens, then opens to the warm band.</p>
            <p className="cite">Real measured data, plotted as code: baseline (no glasses), a typical competitor, and CytoSleep.</p>
          </div>
          <Chart kind="transmission" title="Lens transmission" unit="% · Hopoocolor OHSP-350F" />
        </div>
      </section>

      {/* where they sit on the spectrum, pinned section */}
      <PinnedSpectrum />

      {/* FAQ */}
      <section className="section">
        <div className="wrap" style={{ maxWidth: '56rem' }}>
          <p className="eyebrow">Questions, answered honestly</p>
          <h2>Before you <b>put them on.</b></h2>
          <Accordion size="lg" style={{ marginTop: sp('06') }}>
            {GLASSES_FAQ.map((f, i) => (<AccordionItem key={i} title={f.q}>{f.a}</AccordionItem>))}
          </Accordion>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="section">
        <div className="wrap">
          <p className="eyebrow">What people say</p>
          <h2>Real wearers, in their words.</h2>
          <Reviews />
          <p className="cite" style={{ marginTop: sp('06') }}>All reviews are verbatim from CytoSleep affiliates, words unedited, photos as provided.</p>
        </div>
      </section>
    </>
  );
}
