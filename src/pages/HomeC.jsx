import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Accordion, AccordionItem } from '@carbon/react';
import { ArrowRight } from '@carbon/icons-react';
import CinematicHero from '../components/CinematicHero.jsx';
import SectionVideo from '../components/SectionVideo.jsx';
import ScrollVideo from '../components/ScrollVideo.jsx';
import Pinned from '../components/Pinned.jsx';
import PinnedSpectrum from '../components/PinnedSpectrum.jsx';
import Chart from '../components/Chart.jsx';
import Reviews from '../components/Reviews.jsx';
import { VIDEO, DAY_STEPS, FAQ } from '../realdata.js';

/* VARIANT C "Cinematic", a dayâ†’night FILM. Full-bleed real footage; glassmorphic copy
   over it; the journey literally runs from morning recovery light to the dark of night.
   Distinct from A (dial) and B (spectrum): the video IS the page. Round 9: reworked for
   a clearer through-line + a scroll-scrubbed pinned film moment + length. */
const FILM = [
  { h: 'Morning.', p: 'You wake into warm light, 660 and 850 nm, the wavelengths your body recovers in.' },
  { h: 'Daytime.', p: 'You forget about it. Light is just there, doing its work, the way the sun used to.' },
  { h: 'Evening.', p: 'Screens still throw blue and green at you. The glasses take it out, flat to 580 nm.' },
  { h: 'Night.', p: 'Dark, the way your body expects it. Melatonin rises. You sleep like the lights matched the clock, because they did.' },
];

export default function HomeC() {
  const nav = useNavigate();
  return (
    <>
      <CinematicHero
        video={VIDEO.panelWoman}
        eyebrow="A day, lived in the right light"
        title={<>Your day is a <b>film</b> made of light.</>}
        sub="Warm recovery light by day, the wakeful light gone by night. CytoLED scores both ends of that film, red & near-infrared panels to recover, CytoSleep glasses to protect your sleep. Scroll it like one."
        ctas={[{ label: 'The panels', to: '/c/panels' }, { label: 'The glasses', to: '/c/glasses' }]}
      />

      {/* PINNED FILM, real footage scrubs as you scroll dawnâ†’night; copy crossfades */}
      <Pinned height="400vh" className="pin-film" label="A day, in one shot">
        {(p) => {
          const beat = Math.min(FILM.length - 1, Math.floor(p * FILM.length + 0.0001));
          return (
            <div className="film">
              <ScrollVideo className="film-bg" src={VIDEO.readingScrub.mp4} poster={VIDEO.readingScrub.poster} progress={p} />
              <div className="film-scrim" style={{ '--dark': 0.3 + p * 0.55 }} aria-hidden="true" />
              <div className="film-copy">
                {FILM.map((f, i) => (
                  <div key={i} className="film-beat" style={{ opacity: beat === i ? 1 : 0 }} aria-hidden={beat !== i}>
                    <span className="eyebrow">{String(i + 1).padStart(2, '0')} / 0{FILM.length}</span>
                    <h2>{f.h}</h2><p className="lead">{f.p}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        }}
      </Pinned>

      {/* WARM band, panels */}
      <section className="cine-band">
        <SectionVideo src={VIDEO.panelWoman.mp4} webm={VIDEO.panelWoman.webm} poster={VIDEO.panelWoman.poster} className="cine-band-bg" />
        <div className="cine-scrim" aria-hidden="true" />
        <div className="cine-band-copy glass">
          <span className="eyebrow">Daytime Â· the sun line</span>
          <h2>Bring the <b>sun</b> indoors.</h2>
          <p className="lead">660 nm red and 850 nm near-infrared, from the 43 W Zero to the 506 W Pentaplex, the energising end of the spectrum, measured on a real spectrometer.</p>
          <Button size="lg" renderIcon={ArrowRight} onClick={() => nav('/c/panels')}>The panels</Button>
        </div>
      </section>

      {/* COOL band, glasses */}
      <section className="cine-band cine-band--cool">
        <SectionVideo src={VIDEO.reading.mp4} webm={VIDEO.reading.webm} poster={VIDEO.reading.poster} className="cine-band-bg" />
        <div className="cine-scrim" aria-hidden="true" />
        <div className="cine-band-copy glass">
          <span className="eyebrow">Nighttime Â· the moon line</span>
          <h2>Keep the night <b>dark.</b></h2>
          <p className="lead">CytoSleep removes the wakeful blue and green flat to 580 nm, so the last hour before sleep stops fighting your melatonin.</p>
          <Button size="lg" kind="tertiary" renderIcon={ArrowRight} onClick={() => nav('/c/glasses')}>The glasses</Button>
        </div>
      </section>

      {/* the spectrum, as a pinned section */}
      <PinnedSpectrum />

      {/* the day, as a timeline */}
      <section className="section cine-section">
        <div className="wrap">
          <p className="eyebrow">A day on the dial</p>
          <h2>Two lights, <b>one rhythm.</b></h2>
          <ol className="daytl">
            {DAY_STEPS.map((s, i) => (
              <li key={i} className="daytl-step"><span className="daytl-time tnum">{s.time}</span><span className="daytl-dot" aria-hidden="true" /><div className="daytl-body"><h3>{s.h}</h3><p>{s.p}</p></div></li>
            ))}
          </ol>
        </div>
      </section>

      {/* SCIENCE */}
      <section className="section cine-section bg-rings">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="stack-05">
            <p className="eyebrow">The science, measured</p>
            <h2>One pigment decides <b>day from night.</b></h2>
            <p className="lead">Melanopsin peaks near 480 nm and is silent by 580 nm. Panels work far past it; the glasses remove everything below it. The whole film, in one curve.</p>
          </div>
          <Chart kind="melanopsin" title="Melanopsin sensitivity" unit="400 to 700 nm Â· linear" />
        </div>
      </section>

      {/* FAQ */}
      <section className="section cine-section">
        <div className="wrap" style={{ maxWidth: '56rem' }}>
          <p className="eyebrow">Questions, answered honestly</p>
          <h2>The things people <b>actually ask.</b></h2>
          <Accordion size="lg" style={{ marginTop: 'var(--cds-spacing-06)' }}>
            {FAQ.map((f, i) => (<AccordionItem key={i} title={f.q}>{f.a}</AccordionItem>))}
          </Accordion>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="section cine-section">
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
