import React from 'react';
import { imgProps } from '../imgset.js';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { Button, ClickableTile, Accordion, AccordionItem } from '@carbon/react';
import { ArrowRight } from '@carbon/icons-react';
import HeroScene from '../components/HeroScene.jsx';
import OriginalTransmissionGraphs from '../components/OriginalTransmissionGraphs.jsx';
import Reviews from '../components/Reviews.jsx';
import SectionVideo from '../components/SectionVideo.jsx';
import PinnedSpectrum from '../components/PinnedSpectrum.jsx';
import PinnedDepth from '../components/PinnedDepth.jsx';
import PinnedDayDial from '../components/PinnedDayDial.jsx';
import Reveal from '../components/Reveal.jsx';
import Deferred from '../components/Deferred.jsx';
import CountUp from '../components/CountUp.jsx';
import { VIDEO, FAQ } from '../realdata.js';
import { BENEFITS, SCIENCE, INTERVIEWS } from '../sitecontent.js';
const sp = (n) => `var(--cds-spacing-${n})`;

/* VARIANT A home, "The Instrument". Background is the hyperbolic field (no per-section
   backgrounds, those were "completely messed up"); sections are transparent. */

export default function Home() {
  const nav = useNavigate();
  return (
    <>
      <HeroScene />

      {/* sun / moon ends, real people, framed. Reduced top padding (32 instead of 64):
          the products should surface right under the hero, not after more dead space. */}
      <section className="section no-rule" style={{ paddingBlockStart: sp('07') }}>
        <div className="wrap ends">
          <ClickableTile className="end" href="#/panels" style={{ padding: 0 }}>
            {/* Maurits 2026-07-23: man-twin-panels was a RAW shoot transcode -
                banned (all t-minus motion comes from the approved chf3 stitch).
                tmWomanProfile is the approved cut's person-at-the-panel moment. */}
            <SectionVideo src={VIDEO.tmWomanProfile.mp4} webm={VIDEO.tmWomanProfile.webm} poster={VIDEO.tmWomanProfile.poster} />
            <div className="grad" /><div className="body"><span className="tag">The sun · panels</span><h3>Your personal sun</h3>
              <p>660 and 850 nm recovery light, from the 43 W Zero to the 506 W Pentaplex. Real measured irradiance, from €299.</p><span className="go">Recover <ArrowRight size={16} /></span></div>
          </ClickableTile>
          <ClickableTile className="end moon" href="#/glasses" style={{ padding: 0 }}>
            {/* briefs 23+31: jordan-bed-glasses read as "the same video as the hero"
                and is the day-dial's 22:30 beat; the tile now runs jordan-real-seated
                (calmest Jordan alternative, measured 2.03) - every clip appears in
                at most ONE slot sitewide. */}
            <SectionVideo src={VIDEO.seated.mp4} webm={VIDEO.seated.webm} poster={VIDEO.seated.poster} />
            <div className="grad" /><div className="body"><span className="tag">The moon · glasses</span><h3>Protect your night</h3>
              <p>CytoSleep blocks virtually flat to 580 nm and passes the warm 610 to 630 nm band. €85, measured on a real spectrometer.</p><span className="go">Protect <ArrowRight size={16} /></span></div>
          </ClickableTile>
        </div>
      </section>

      {/* brief 25 (2026-07-16): the eclipse-swap section is REMOVED - "it doesn't
          have a place here". No natural smaller home found on the current pages,
          so per the brief it is shelved, not forced: the piece lives on in
          src/lab (the /lab gallery), not on the homepage. */}

      <Deferred minHeight={1300}>{/* WHAT IT IS + the benefits, real cytoled.com copy (critique #15 MORE CONTENT) */}
      <section className="section">
        <div className="wrap">
          <p className="eyebrow">What this actually is</p>
          <h2>One warm band of light, <b>two honest jobs.</b></h2>
          <p className="lead" style={{ marginTop: sp('05'), maxWidth: '52rem' }}>Red light therapy, or photobiomodulation, means irradiating the body with red and near-infrared light. It rests on a large body of findings that 600 to 1000 nm light acts on the tissue it reaches through several cellular mechanisms. CytoLED builds the two tools at the warm end of that story: panels that deliver the recovery light, and glasses that remove the wakeful light at night.</p>
          <Reveal className="ben-grid" style={{ marginTop: sp('08') }}>
            {BENEFITS.map((b) => (
              <div key={b.group} className="ben-card">
                <h3>{b.group}</h3>
                <ul>{b.items.map((it) => <li key={it}>{it}</li>)}</ul>
                {/* #5: bare claims now link to the full articles behind them */}
                {b.refs && (
                  <div className="ben-refs">
                    {b.refs.map((r) => <RouterLink key={r.to + r.label} to={r.to}>{r.label} <ArrowRight size={14} /></RouterLink>)}
                  </div>
                )}
              </div>
            ))}
          </Reveal>
          <p className="cite" style={{ marginTop: sp('06') }}>Reported effects from the red light therapy overview on cytoled.com. Each card links to the full article or study review behind it; the measured sections below carry our own instrument data.</p>
        </div>
      </section>

      {/* brief 26 (2026-07-16): the honeycomb tessellation section is REMOVED -
          "just filler material, poorly executed here". If tessellation ever
          returns, start from the earlier nicer version and only where it
          carries real meaning. The piece stays in src/lab. */}

      {/* spectrum, scroll-pinned section. brief 3: the boundary above this was a
          double void (section padding + the stage's centered lead-in); the pinned
          wrapper now tucks up under the cards section. */}
      {/* tuck lives in CSS (.home-spectrum-tuck) so the tablet override
          needs no !important (A-M2) */}
      <div className="home-spectrum-tuck">
        <PinnedSpectrum />
      </div>
      </Deferred>

      {/* science */}
      <Deferred minHeight={900}><section className="section bg-soft">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="stack-05">
            <p className="eyebrow">The science</p>
            <h2>Why the warm end is the <b>safe end.</b></h2>
            <p className="lead">One pigment, melanopsin, decides what your brain reads as daytime, and it peaks near 480 nm. CytoLED works at the opposite warm end (660 and 850 nm), far from that signal. The glasses simply remove everything below 580 nm.</p>
            <div className="stat-row">
              <div className="stat"><div className="n tnum"><CountUp value={9000} prefix="~" /></div><div className="l">PBM research articles, 1990 to 2025</div></div>
              <div className="stat"><div className="n tnum"><CountUp value={480} suffix=" nm" sep={false} /></div><div className="l">melanopsin peak (Bailes &amp; Lucas 2013)</div></div>
              <div className="stat"><div className="n tnum"><CountUp value={580} suffix=" nm" sep={false} /></div><div className="l">CytoSleep block edge, measured</div></div>
            </div>
            <Button kind="tertiary" renderIcon={ArrowRight} onClick={() => nav('/glasses')}>See the transmission data</Button>
            {/* Maurits 2026-07-24: the column ended well above the graph
                stack on desktop - the void now holds the one visual this
                copy is begging for: the spectrum with ITS OWN numbers on it
                (480 melanopsin / 580 block edge / 660+850 therapy band). */}
            <div className="sci-band" aria-hidden="true">
              <div className="sci-band-bar" />
              <span className="sci-band-mark" style={{ '--at': '13.3%' }}><i />480<b>melanopsin peak</b></span>
              <span className="sci-band-mark" style={{ '--at': '30%' }}><i />580<b>block edge</b></span>
              <span className="sci-band-mark sci-band-mark--lo" style={{ '--at': '43.3%' }}><i />660<b>red therapy</b></span>
              <span className="sci-band-mark sci-band-mark--lo" style={{ '--at': '75%' }}><i />850<b>near-infrared</b></span>
            </div>
          </div>
          {/* #6: Maurits insisted (twice) on the live site's three original
              transmission graphs here instead of the custom chart. Ported with
              their exact embedded data + spectral-fill algorithm.
              Maurits 2026-07-24: on PHONES this stack adds nothing next to the
              "See the transmission data" button (which goes to the glasses
              page where the full data lives) - hidden <=720px via .home-otg. */}
          <div className="home-otg">
            <OriginalTransmissionGraphs />
          </div>
        </div>
      </section></Deferred>

      {/* NEW pinned scroll animation: how deep each wavelength reaches */}
      <Deferred minHeight={900}><PinnedDepth /></Deferred>


      {/* #9: your day with CytoLED - now a scroll-scrubbed day journey with real
          shoot photography and a warm-to-night ambient relight (was static) */}
      <Deferred minHeight={900}><PinnedDayDial /></Deferred>

      <Deferred minHeight={760}>{/* further reading, real cytoled.com articles + interviews (critique #15 MORE CONTENT) */}
      <section className="section bg-mesh">
        <div className="wrap">
          <p className="eyebrow">If you want to go deeper</p>
          <h2>The people and the <b>research behind it.</b></h2>
          <p className="lead" style={{ marginTop: sp('04'), maxWidth: '48rem' }}>CytoLED publishes long research overviews written by Vladimir Heiskanen, who compiled the photobiomodulation database we cite, alongside interviews with researchers and long-term users.</p>
          <Reveal className="read-grid" style={{ marginTop: sp('07') }}>
            {INTERVIEWS.map((v) => (
              <RouterLink key={v.name} to={v.to} className="read-card read-card--face">
                {v.img && <span className="read-face"><img {...imgProps(v.img, '56px')} alt={v.name} loading="lazy" /></span>}
                <span className="read-k">Interview</span>
                <h3>{v.name}</h3>
                <p>{v.note}</p>
                <span className="go">Read <ArrowRight size={16} /></span>
              </RouterLink>
            ))}
          </Reveal>
        </div>
      </section></Deferred>

      {/* FAQ, real Carbon Accordion */}
      <Deferred minHeight={620}><section className="section bg-mesh">
        <div className="wrap" style={{ maxWidth: '56rem' }}>
          <p className="eyebrow">FAQ</p>
          <h2>Frequently asked questions.</h2>
          <Accordion size="lg" style={{ marginTop: sp('06') }}>
            {FAQ.map((f, i) => (<AccordionItem key={i} title={f.q}>{f.a}</AccordionItem>))}
          </Accordion>
        </div>
      </section></Deferred>

      {/* reviews */}
      <Deferred minHeight={860}><section className="section">
        <div className="wrap">
          <p className="eyebrow">Reviews</p>
          <h2>What our customers say.</h2>
          {/* brief 7: 5 cards over 3 CSS columns packed 2/1/2, leaving a large hole
              under the middle column; 6 cards pack 2/2/2 evenly */}
          <Reviews count={6} />
          <p className="cite" style={{ marginTop: sp('06') }}>Verbatim from CytoLED affiliates. Words unedited, photos as provided. The full set of CytoSleep reviews is on the glasses page.</p>
        </div>
      </section></Deferred>

    </>
  );
}
