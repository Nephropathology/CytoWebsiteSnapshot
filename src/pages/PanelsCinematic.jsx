import React from 'react';
import { Tag } from '@carbon/react';
import { Timer, Light, Sun } from '@carbon/icons-react';
import CinematicHero from '../components/CinematicHero.jsx';
import SectionVideo from '../components/SectionVideo.jsx';
import Chart from '../components/Chart.jsx';
import BuyButton from '../components/BuyButton.jsx';
import PinnedPanelLight from '../components/PinnedPanelLight.jsx';
import usePanelState, { controlsText } from '../components/usePanelState.js';
import { PANELS, PANEL_COPY, VIDEO } from '../realdata.js';
const sp = (n) => `var(--cds-spacing-${n})`;

/* VARIANT C panels, "Cinematic". Full-bleed scenes + glassmorphic spec cards, a
   filmstrip selector, statement rhythm, congruent with C-home's day→night film. */
export default function PanelsCinematic() {
  const s = usePanelState();
  const { m } = s;
  return (
    <>
      <CinematicHero compact video={VIDEO.panelWoman}
        eyebrow="The sun line · recover by day"
        title={<>Your personal <b>sun</b>, on film.</>}
        sub="Pick a panel, it takes over the screen, with the measured specs over it. Real footage, real numbers." />

      {/* filmstrip selector, glass chips */}
      <section className="section pc-strip-wrap">
        <div className="wrap">
          <p className="eyebrow">Choose your panel</p>
          <div className="pc-strip" role="radiogroup" aria-label="Select a panel">
            {PANELS.map((p) => (
              <button key={p.id} className={'pc-chip' + (p.id === s.id ? ' on' : '')} role="radio" aria-checked={p.id === s.id} onClick={() => s.setId(p.id)}>
                <span className="pc-chip-img"><img src={p.photo} alt="" loading="lazy" /></span>
                <span className="pc-chip-n">{p.name}</span><span className="pc-chip-m tnum">{p.power_W} W</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* the selected panel, full-bleed scene with a glass spec card */}
      <section className="pc-scene">
        <img className="pc-scene-bg" src={m.photo} alt={`CytoLED ${m.name}`} />
        <div className="pc-scene-scrim" aria-hidden="true" />
        <div className="pc-scene-card glass">
          <span className="eyebrow">{PANEL_COPY[m.id].tag}</span>
          <h2>{m.name}</h2>
          <p className="lead">{PANEL_COPY[m.id].desc}</p>
          <div className="feat-row">
            {m.timer && <Tag type="teal" renderIcon={Timer}>Timer</Tag>}
            {m.wavelength && <Tag type="purple" renderIcon={Light}>660 / 850</Tag>}
            {m.dimmer && <Tag type="warm-gray" renderIcon={Sun}>Dimmer</Tag>}
          </div>
          <ul className="pc-spec">
            <li><b className="tnum">{m.leds}</b><span>LEDs</span></li>
            <li><b className="tnum">{m.power_W} W</b><span>power</span></li>
            <li><b className="tnum">{m.beam_deg}°</b><span>beam</span></li>
            <li><b className="tnum">~{m.weight_kg} kg</b><span>weight</span></li>
          </ul>
          <div className="pc-buy"><span className="price tnum">€{m.price_eur.toLocaleString('en-US')}</span><BuyButton label="Add to cart" price={m.price_eur} /></div>
        </div>
      </section>

      {/* lifestyle band */}
      <section className="cine-band">
        <SectionVideo src={VIDEO.panelWoman.mp4} webm={VIDEO.panelWoman.webm} poster={VIDEO.panelWoman.poster} className="cine-band-bg" />
        <div className="cine-scrim" aria-hidden="true" />
        <div className="cine-band-copy glass">
          <span className="eyebrow">660 + 850 nm · on real skin</span>
          <h2>Light you can <b>feel.</b></h2>
          <p className="lead">The warm, energising end of the spectrum, measured on a real spectrometer, not marketed.</p>
        </div>
      </section>

      <PinnedPanelLight />

      <section className="section cine-section">
        <div className="wrap">
          <p className="eyebrow">Measured, not guessed</p>
          <h2>What actually <b>lands on you.</b></h2>
          <p className="lead" style={{ margin: `${sp('04')} 0 ${sp('07')}`, maxWidth: '46rem' }}>Sanwa LP1 readings for {m.name}.</p>
          <Chart kind="irradiance" title={'Irradiance · ' + m.name} unit="mW/cm² · Sanwa LP1" opts={s.opts} />
        </div>
      </section>
    </>
  );
}
