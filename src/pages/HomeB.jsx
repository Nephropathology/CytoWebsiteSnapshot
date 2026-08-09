import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@carbon/react';
import { ArrowRight } from '@carbon/icons-react';
import Chart from '../components/Chart.jsx';
import Reviews from '../components/Reviews.jsx';
import SectionVideo from '../components/SectionVideo.jsx';
import PinnedSpectrum from '../components/PinnedSpectrum.jsx';
import { ASSETS, VIDEO } from '../realdata.js';

/* VARIANT B, "Spectrum" (round-6, ground-up new; GPT-5.5-endorsed over the scrapped
   two-picture split). The visible-light spectrum is the spine: the cool end is what
   the glasses block, the warm end is where the panels work. Colorful, scientific,
   and structurally different from Variant A's dark centered instrument. */
export default function HomeB() {
  const nav = useNavigate();
  return (
    <>
      {/* NEW B HERO, editorial, NOT the spectrum ribbon (Maurits: spectrum isn't the hero) */}
      <section className="srx-hero">
        <div className="wrap srx-hero-inner">
          <p className="eyebrow">Circadian light, measured end to end</p>
          <h1>Two ends of the day.<br /><b>Two kinds of light.</b></h1>
          <p className="lead">Your body wants warm recovery light by day and darkness at night. CytoLED gives you both ends, red &amp; near-infrared panels to recover, CytoSleep glasses to protect your night. Real spectrometer data, no marketing.</p>
          <div className="srx-ctas">
            <Button size="lg" renderIcon={ArrowRight} onClick={() => nav('/b/panels')}>The panels</Button>
            <Button size="lg" kind="tertiary" renderIcon={ArrowRight} onClick={() => nav('/b/glasses')}>The glasses</Button>
          </div>
        </div>
        <div className="srx-split" aria-hidden="true">
          <div className="srx-half srx-half--warm"><SectionVideo src={VIDEO.panelWoman.mp4} webm={VIDEO.panelWoman.webm} poster={VIDEO.panelWoman.poster} /><span className="srx-half-tag">By day Â· recover</span></div>
          <div className="srx-half srx-half--cool"><SectionVideo src={VIDEO.reading.mp4} webm={VIDEO.reading.webm} poster={VIDEO.reading.poster} /><span className="srx-half-tag">By night Â· protect</span></div>
        </div>
      </section>

      {/* spectrum is now a SCROLL-PINNED SECTION */}
      <PinnedSpectrum />

      {/* TWO PRODUCTS, ONE SPECTRUM, editorial feature blocks with real photos */}
      <section className="section sr-block">
        <div className="wrap sr-feature">
          <div className="sr-feature-media sr-feature-media--warm"><SectionVideo src={VIDEO.panelWoman.mp4} webm={VIDEO.panelWoman.webm} poster={VIDEO.panelWoman.poster} /></div>
          <div className="sr-feature-copy stack-05">
            <span className="sr-tag sr-tag--warm">Warm end Â· 660 + 850 nm</span>
            <h2>Panels, your personal <b>sun.</b></h2>
            <p className="lead">Six red and near-infrared panels, from the 43 W Zero to the 506 W Pentaplex, each with real measured irradiance at distance. The energising end of the spectrum, on demand.</p>
            <Button size="lg" renderIcon={ArrowRight} onClick={() => nav('/b/panels')}>Explore the panels</Button>
          </div>
        </div>
      </section>

      <section className="section sr-block">
        <div className="wrap sr-feature sr-feature--rev">
          <div className="sr-feature-media sr-feature-media--cool"><SectionVideo src={VIDEO.reading.mp4} webm={VIDEO.reading.webm} poster={VIDEO.reading.poster} /></div>
          <div className="sr-feature-copy stack-05">
            <span className="sr-tag sr-tag--cool">Cool end Â· blocked to 580 nm</span>
            <h2>Glasses, keep the night <b>dark.</b></h2>
            <p className="lead">CytoSleep removes the blue and green your screens still emit after dark, flat to 580 nm, passing only the warm band. Measured on a real spectrometer, not marketed.</p>
            <Button size="lg" kind="tertiary" renderIcon={ArrowRight} onClick={() => nav('/b/glasses')}>Explore the glasses</Button>
          </div>
        </div>
      </section>

      {/* SCIENCE */}
      <section className="section sr-block bg-soft">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="stack-05">
            <p className="eyebrow">Why the ends matter</p>
            <h2>One pigment reads the <b>cool end</b> as day.</h2>
            <p className="lead">Melanopsin, your eye's circadian sensor, peaks near 480 nm and is silent by 580 nm. That's the whole design: panels work far past it in the warm red; the glasses simply remove everything below it.</p>
          </div>
          <Chart kind="melanopsin" title="Melanopsin sensitivity" unit="400 to 700 nm Â· linear" />
        </div>
      </section>

      {/* REVIEWS */}
      <section className="section sr-block">
        <div className="wrap">
          <p className="eyebrow">What people say</p>
          <h2>Real people, real use.</h2>
          <Reviews count={5} />
          <p className="cite" style={{ marginTop: 'var(--cds-spacing-06)' }}>Verbatim from CytoLED affiliates. Words unedited, photos as provided.</p>
        </div>
      </section>
    </>
  );
}
