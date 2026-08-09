import React from 'react';
import { Button, Tag } from '@carbon/react';
import { ArrowRight, Timer, Light, Sun } from '@carbon/icons-react';
import Chart from '../components/Chart.jsx';
import SpecTable from '../components/SpecTable.jsx';
import BuyButton from '../components/BuyButton.jsx';
import PinnedSpectrum from '../components/PinnedSpectrum.jsx';
import usePanelState, { controlsText } from '../components/usePanelState.js';
import { PANELS, PANEL_COPY } from '../realdata.js';
const sp = (n) => `var(--cds-spacing-${n})`;
const MIN = Math.min(...PANELS.map((p) => p.power_W)), MAX = Math.max(...PANELS.map((p) => p.power_W));
const xPct = (w) => 6 + ((w - MIN) / (MAX - MIN)) * 88;   // position on the power spine

/* VARIANT B panels, "Spectrum". The family is laid along a POWER SPINE (43 W → 506 W),
   wavelength-forward (660 + 850), bright editorial, congruent with B-home's spectrum. */
export default function PanelsSpectrum() {
  const s = usePanelState();
  const { m } = s;
  return (
    <>
      <section className="section no-rule ps" style={{ paddingTop: sp('09') }}>
        <div className="wrap">
          <p className="eyebrow">The sun line · across the power band</p>
          {/* Wattage honesty (Maurits, flagged repeatedly): these are INPUT watts, drawn at
              the wall — only ~a third converts to the target radiation, the rest is heat.
              Never label them "output"; CytoLED claims measured irradiance, not output. */}
          <h1>One family, laid out by <b>input power.</b></h1>
          <p className="lead" style={{ marginTop: sp('05'), maxWidth: '48rem' }}>Every panel sits on the same warm band, 660 nm red + 850 nm near-infrared, and differs only in how much of it it delivers. They're ordered by input power, the watts each draws at the wall; tap one to see it.</p>

          {/* OBVIOUS picker, a clear row of selectable panel cards, ordered by input power
              (the warm gradient strip keeps the spectrum flavour). */}
          <div className="ps-pick">
            <div className="ps-pick-scale" aria-hidden="true"><span>43 W</span><span>more input power →</span><span>506 W</span></div>
            <div className="ps-pick-row" role="radiogroup" aria-label="Select a panel">
              {[...PANELS].sort((a, b) => a.power_W - b.power_W).map((p) => (
                <button key={p.id} className={'ps-pcard' + (p.id === s.id ? ' on' : '')} role="radio" aria-checked={p.id === s.id} onClick={() => s.setId(p.id)}>
                  <span className="ps-pcard-img"><img src={p.photo} alt="" loading="lazy" /></span>
                  <span className="ps-pcard-n">{p.name}</span>
                  <span className="ps-pcard-m tnum">{p.power_W} W · {p.leds} LED</span>
                  <span className="ps-pcard-p tnum">€{p.price_eur.toLocaleString('en-US')}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* selected detail, bright editorial, wavelength-forward */}
      <section className="section ps-detail">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="ps-media"><img src={m.photo} alt={`CytoLED ${m.name}`} /></div>
          <div className="ps-copy stack-05">
            <div className="ps-wl"><span className="ps-wl-pill ps-wl-660">660 nm · red</span><span className="ps-wl-pill ps-wl-850">850 nm · near-IR</span></div>
            <p className="eyebrow">{PANEL_COPY[m.id].tag}</p>
            <h2>{m.name}</h2>
            <p className="lead">{PANEL_COPY[m.id].desc}</p>
            <div className="feat-row">
              {m.timer && <Tag type="teal" renderIcon={Timer}>Session timer</Tag>}
              {m.wavelength && <Tag type="purple" renderIcon={Light}>660 / 850 selector</Tag>}
              {m.dimmer && <Tag type="warm-gray" renderIcon={Sun}>Dimmer</Tag>}
            </div>
            <div className="price tnum">€{m.price_eur.toLocaleString('en-US')}</div>
            <BuyButton label="Add to cart" price={m.price_eur} />
            <SpecTable ariaLabel={m.name + ' specifications'} headers={['Specification', 'Value']} rows={[
              ['LEDs', m.leds], ['Input power', `${m.power_W} W`], ['Beam angle', `${m.beam_deg}°`],
              ['Wavelengths', '660 + 850 nm (1.3:1)'], ['Weight', `~${m.weight_kg} kg`], ['Controls', controlsText(m)],
            ]} />
          </div>
        </div>
      </section>

      {/* where the panels sit on the spectrum, the pinned section */}
      <PinnedSpectrum />

      {/* measured irradiance */}
      <section className="section">
        <div className="wrap">
          <p className="eyebrow">Measured, not guessed</p>
          <h2>What actually <b>lands on you.</b></h2>
          <p className="lead" style={{ margin: `${sp('04')} 0 ${sp('07')}`, maxWidth: '46rem' }}>Sanwa LP1 readings for {m.name}: its own measured curve. The One Plus additionally carries measured dimmed-state curves; the others are shown at full power.</p>
          <Chart kind="irradiance" title={'Irradiance · ' + m.name} unit="mW/cm² · Sanwa LP1" opts={s.opts} />
        </div>
      </section>
    </>
  );
}
