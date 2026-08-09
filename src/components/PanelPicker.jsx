import React from 'react';
import { ContentSwitcher, Switch, Tag } from '@carbon/react';
import { Timer, Light, Sun } from '@carbon/icons-react';
import Chart from './Chart.jsx';
import SpecTable from './SpecTable.jsx';
import BuyButton from './BuyButton.jsx';
import SectionVideo from './SectionVideo.jsx';
import PinnedSpectrum from './PinnedSpectrum.jsx';
import usePanelState, { CH, controlsText } from './usePanelState.js';
import { PANELS, PANEL_BLURB, VIDEO, PANEL_STEPS } from '../realdata.js';

const sp = (n) => `var(--cds-spacing-${n})`;

/* REUSABLE Joovv-model product selector (Phase 2). A top-of-page PICKER drives the whole
   panels section: choosing a panel updates the price, image, specs/features and the lower
   content (irradiance + controls) live. Real data only (usePanelState + realdata). Each
   block is its own .section so the vertical rhythm is consistent; variants skin it via the
   .variant-* palette. Carbon-square, gate-clean. */
export default function PanelPicker() {
  const s = usePanelState();
  const { m, id, setId, wl, setWl, dim, setDim, img, setImg, photos, opts } = s;

  return (
    <>
      {/* PICKER + selected product (image / price / specs refresh on select) */}
      <section className="section no-rule">
        <div className="wrap">
          <div className="pp-cards" role="radiogroup" aria-label="Choose a panel">
            {PANELS.map((x) => (
              <button key={x.id} className={'pp-card' + (x.id === id ? ' is-sel' : '')} onClick={() => setId(x.id)} role="radio" aria-checked={x.id === id}>
                <div className="pp-card-img"><img src={x.photo} alt={x.name} loading="lazy" /></div>
                <span className="pp-card-n">{x.name}</span>
                <span className="pp-card-m">{x.leds} LED · {x.power_W} W</span>
                <span className="pp-card-p tnum">€{x.price_eur.toLocaleString('en-US')}</span>
              </button>
            ))}
          </div>

          <div className="split pp-detail" style={{ alignItems: 'start', marginTop: sp('08') }}>
            <div>
              <div className="media"><img src={photos[img]} alt={`CytoLED ${m.name} panel`} /></div>
              <div className="gallery">{photos.map((src, i) => <button key={i} className={i === img ? 'sel' : ''} onClick={() => setImg(i)} aria-label={`View ${i + 1}`}><img src={src} alt="" loading="lazy" /></button>)}</div>
            </div>
            <div className="buybox stack-05">
              <h2>{m.name}</h2>
              <p className="lead">{PANEL_BLURB[m.id]}</p>
              <div className="feat-row">
                {m.timer && <Tag type="teal" renderIcon={Timer}>Session timer</Tag>}
                {m.wavelength && <Tag type="purple" renderIcon={Light}>660 / 850 selector</Tag>}
                {m.dimmer && <Tag type="warm-gray" renderIcon={Sun}>Dimmer</Tag>}
              </div>
              <div className="price tnum">€{m.price_eur.toLocaleString('en-US')}</div>
              <BuyButton label="Add to cart" price={m.price_eur} />
              {m.id === 'one-plus' && (
                <div className="vid-frame" style={{ aspectRatio: '16/9' }}>
                  <SectionVideo src={VIDEO.oneplusDimmer.mp4} webm={VIDEO.oneplusDimmer.webm} poster={VIDEO.oneplusDimmer.poster} />
                  <div className="vscrim" /><div className="vcap">The dimmer dial and cooling, up close</div>
                </div>
              )}
              <SpecTable ariaLabel={m.name + ' specifications'} headers={['Specification', 'Value']} rows={[
                ['LEDs', m.leds], ['Operating power', `${m.power_W} W`], ['Beam angle', `${m.beam_deg}°`],
                ['Wavelengths', '660 + 850 nm (1.3:1)'], ['Weight', `~${m.weight_kg} kg`], ['Controls', controlsText(m)],
              ]} />
            </div>
          </div>
        </div>
      </section>

      {/* irradiance for the selected panel (real Sanwa LP1 data, updates with controls) */}
      <section className="section no-rule">
        <div className="wrap">
          <p className="eyebrow">Measured, not guessed</p>
          <h2>What actually <b>lands on you.</b></h2>
          <p className="lead" style={{ margin: `${sp('04')} 0 ${sp('07')}`, maxWidth: '46rem' }}>Measured with a Sanwa LP1: each model has its own readings. The One Plus is the only model with a dimmer, so it also has measured dimmed-state curves.</p>
          <div className="split" style={{ alignItems: 'start' }}>
            <div className="stack-05">
              {m.wavelength && (<div><div className="eyebrow" style={{ marginBottom: sp('03') }}>Wavelength</div>
                <ContentSwitcher selectedIndex={CH.findIndex((x) => x.k === wl)} onChange={({ index }) => setWl(CH[index].k)}>
                  {CH.map((x) => <Switch key={x.k} name={String(x.k)} text={x.t} />)}
                </ContentSwitcher></div>)}
              {m.dimmer && (<div><div className="eyebrow" style={{ marginBottom: sp('03') }}>Dimmer</div>
                <ContentSwitcher selectedIndex={['100', '70', '50', '30'].indexOf(dim)} onChange={({ index }) => setDim(['100', '70', '50', '30'][index])}>
                  <Switch name="100" text="100%" /><Switch name="70" text="70%" /><Switch name="50" text="50%" /><Switch name="30" text="30%" />
                </ContentSwitcher></div>)}
              <p className="cite">Real Sanwa LP1 data, no fabrication.</p>
            </div>
            <Chart kind="irradiance" title={'Irradiance · ' + m.name} unit="mW/cm² · Sanwa LP1" opts={opts} />
          </div>
        </div>
      </section>

      {/* compare the whole family */}
      <section className="section no-rule">
        <div className="wrap">
          <p className="eyebrow">Compare the family</p>
          <h2>Six panels, <b>one table.</b></h2>
          <div style={{ marginTop: sp('06') }}>
            <SpecTable ariaLabel="Panel comparison" headers={['', ...PANELS.map((p) => p.name)]} rows={[
              ['Price', ...PANELS.map((p) => '€' + p.price_eur.toLocaleString('en-US'))],
              ['LEDs', ...PANELS.map((p) => p.leds)],
              ['Power', ...PANELS.map((p) => `${p.power_W} W`)],
              ['Beam', ...PANELS.map((p) => `${p.beam_deg}°`)],
              ['Weight', ...PANELS.map((p) => `~${p.weight_kg} kg`)],
              ['Controls', ...PANELS.map((p) => controlsText(p))],
            ]} caption="All models except the Zero include a timer and a 660 / 850 wavelength selector; only the One Plus adds a dimmer." />
          </div>
        </div>
      </section>

      {/* where the panels work: the warm + infrared end (the A6-quality spectrum animation) */}
      <PinnedSpectrum />

      {/* using it well (real data only, no invented dose/distance) */}
      <section className="section no-rule">
        <div className="wrap">
          <p className="eyebrow">Using it well</p>
          <h2>A few things, then <b>forget about it.</b></h2>
          <div className="pp-steps">
            {PANEL_STEPS.map((st, i) => (
              <div key={i} className="pp-step">
                <span className="pp-step-n tnum">{String(i + 1).padStart(2, '0')}</span>
                <h3>{st.h}</h3><p>{st.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
