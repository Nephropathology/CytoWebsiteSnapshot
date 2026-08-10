import React, { useState, useEffect } from 'react';
import { imgProps } from '../imgset.js';
import { Accordion, AccordionItem } from '@carbon/react';
import { Checkmark } from '@carbon/icons-react';
import Chart from '../components/Chart.jsx';
import BuyButton from '../components/BuyButton.jsx';
import Reviews from '../components/Reviews.jsx';
import Reveal from '../components/Reveal.jsx';
import CountUp from '../components/CountUp.jsx';
import PinnedPanelLight from '../components/PinnedPanelLight.jsx';
import PinnedMech from '../components/PinnedMech.jsx';
import FamilyScaling from '../lab/FamilyScaling.jsx';
import usePanelState, { controlsText } from '../components/usePanelState.js';
import { PANELS, PANEL_COPY, PANEL_STEPS, GALLERY, RLT_SCIENCE, PANEL_SPEC_EXPLAIN, PANEL_FIT, PANEL_TRUST, DOSING, IRRADIANCE, STANDS, PANEL_STAND } from '../realdata.js';

/* #15: a representative measured irradiance figure for the spec sheet - the real
   660+850 mix at 30 cm (a realistic panel distance, inside the 10-50 mW/cm2
   research band), read from IRRADIANCE. Handles the three data shapes. */
function irrAt30(id) {
  const md = IRRADIANCE.models && IRRADIANCE.models[id];
  if (!md) return null;
  const rows = md.combined ? md.rows : (md.dimmer ? md.dimmer['100'] : md.rows);
  if (!rows) return null;
  const row = rows.find((r) => r[0] === 30) || rows[0];
  return md.combined ? row[1] : (row[3] != null ? row[3] : row[1]);
}
import { BENEFITS, PANEL_DIMS, FAQ_LONG } from '../sitecontent.js';
const sp = (n) => `var(--cds-spacing-${n})`;

/* #11 FULL REDO to the Joovv Solo 3.0 reference (fetched + spec'd 2026-07-11):
   commerce hero = image-forward GALLERY left + BUY BOX right (name, price, the
   6-model family as the kit-size selector, BEST FOR, add-to-cart, real trust
   row), then spacious image+text bands, the family-arithmetic interactive, the
   spec sheet, the measured irradiance (our clinical cred), dosing, the CytoLED
   difference, steps, FAQ, reviews. All copy and data REAL and unchanged; the
   register (.jv-) is light, airy, photography-led. Circadian law holds: this is
   the day face; night re-tokens dark as everywhere else. */

const DIFFERENCE = [
  { h: 'Measured, on named instruments', p: 'Every irradiance figure on this page comes off a Sanwa LP1, benchmarked against an ILT950 spectroradiometer. The instruments are named so the numbers can be checked.' },
  { h: 'Input wattage, stated honestly', p: 'The wattages here are what a panel draws at the wall. Roughly a third becomes light in the target band; we say so, rather than selling the wall figure as output.' },
  { h: 'Spectra published, not implied', p: 'The emission and transmission curves on this site are the real measured series, plotted from the instrument data, hoverable down to the nanometre.' },
];

export default function PanelsInstrument() {
  const s = usePanelState();
  const { m } = s;
  // brief 36: ONE irradiance section - the chart carries the wavelength selector
  // (combined first + default) and can swap to the exact-readings table in place.
  const [irrView, setIrrView] = useState('chart');
  const regMd = IRRADIANCE.models[m.id];
  const regRows = regMd ? (regMd.dimmer ? regMd.dimmer['100'] : regMd.rows) : [];
  const regCombined = !!(regMd && regMd.combined);
  // #12: the buy-box gallery shows ONLY this model's own real product photos - no
  // shared video-still (the reused "shirtless man + two panels" still was the exact
  // reviewer complaint). In-use/lifestyle context lives in the dedicated bands below.
  /* item 13: the three multiplex models carry the live store's "+ Boot Stand"
     bundle variant; the stand photo joins that model's gallery */
  const standOpt = PANEL_STAND[m.id];
  const [withStand, setWithStand] = useState(false);
  useEffect(() => { setWithStand(false); }, [m.id]);
  const stand = standOpt ? STANDS[standOpt.stand] : null;
  /* GPT-5.5 catch: withStand resets post-paint, so one frame after switching
     to a bundle-less model the raw flag could mint an impossible
     panel-zero-stand cart id - gate EVERY bundled read on standOpt too */
  const bundled = !!(standOpt && withStand);
  const buyPrice = bundled ? standOpt.bundle_eur : m.price_eur;
  const shots = [...(GALLERY[m.id] || [m.photo]), ...(stand ? [stand.img] : [])];
  const [shot, setShot] = useState(0);
  useEffect(() => { setShot(0); }, [m.id]);
  const idx = shot < shots.length ? shot : 0;
  const specSheet = [
    { key: 'leds', label: 'LEDs', value: m.leds, unit: '' },
    { key: 'power', label: 'Input power', value: m.power_W, unit: 'W' },
    { key: 'beam', label: 'Beam angle', value: m.beam_deg, unit: '°' },
    { key: 'wavelengths', label: 'Wavelengths', value: '660 + 850', unit: 'nm' },
    ...(irrAt30(m.id) != null ? [{ key: 'irradiance', label: 'Irradiance (30 cm)', value: irrAt30(m.id), unit: 'mW/cm²' }] : []),
    { key: 'weight', label: 'Weight', value: '~' + m.weight_kg, unit: 'kg' },
    { key: 'dimensions', label: 'Dimensions', value: PANEL_DIMS[m.id], unit: '' },
    { key: 'controls', label: 'Controls', value: controlsText(m), unit: '', prose: true },
  ];
  return (
    <>
      {/* ---- Joovv-style commerce hero: gallery left, buy box right ---- */}
      <section className="section no-rule jv-hero">
        <div className="wrap jv-grid">
          {/* brief 53 + GPT-5.6 sanity catch: the buy box comes FIRST in the DOM
              (keyboard/screen-reader order = model selector before 6 gallery
              thumbs, and mobile shows it on screen one without CSS order hacks);
              desktop grid placement puts it back on the right visually. */}
          <div className="jv-buy">
            <p className="eyebrow">The sun line · 660 + 850 nm</p>
            <h1 className="jv-name">CytoLED <b>{m.name}</b></h1>
            <div className="jv-price tnum">€{buyPrice.toLocaleString('en-US')}</div>
            <p className="jv-tag">{PANEL_COPY[m.id].tag}</p>

            {/* Codex deep-responsive audit 2026-07-21, finding 4: on phone the
                first viewport asked for a purchase decision before showing the
                product. This compact media frame renders between price and
                selector on mobile only (hidden >900px); the real gallery below
                stays the accessible one, so this frame is decorative. */}
            <div className="jv-buy-media" aria-hidden="true"><img {...imgProps(shots[idx], '(max-width: 720px) 92vw, 320px')} alt="" /></div>
            {/* Maurits 2026-08-10: on PHONES the clickable gallery thumbs sit
                right under the buy-box image (the desktop gallery is hidden
                there); css shows this strip <=900px only */}
            <div className="jv-thumbs jv-buy-thumbs" role="group" aria-label={`${m.name} images`}>
              {shots.map((src, i) => (
                <button key={src} type="button" className={'jv-thumb' + (i === idx ? ' on' : '')} aria-pressed={i === idx} aria-label={`View image ${i + 1} of ${shots.length}`} onClick={() => setShot(i)}>
                  <img src={src + '.thumb.jpg'} onError={(e) => { if (e.currentTarget.src !== src) e.currentTarget.src = src; }} alt="" loading="lazy" />
                </button>
              ))}
            </div>

            <div className="jv-selector" role="radiogroup" aria-label="Choose your panel">
              <span className="jv-selector-l">Choose your panel</span>
              {PANELS.map((p) => (
                <button key={p.id} className={'jv-opt' + (p.id === s.id ? ' on' : '')} role="radio" aria-checked={p.id === s.id} onClick={() => s.setId(p.id)}>
                  <span className="jv-opt-name">{p.name}</span>
                  <span className="jv-opt-meta tnum">{p.leds} LEDs · {p.power_W} W</span>
                  <span className="jv-opt-price tnum">€{p.price_eur.toLocaleString('en-US')}</span>
                </button>
              ))}
            </div>

            {/* item 13: the live store's real "+ Boot Stand" bundle variant
                (Duplex 819 / Triplex 1069 / Pentaplex 1799) */}
            {standOpt && (
              <div className="jv-selector jv-selector--stand" role="radiogroup" aria-label="Configuration">
                <span className="jv-selector-l">Configuration</span>
                <button type="button" className={'jv-opt' + (!withStand ? ' on' : '')} role="radio" aria-checked={!withStand} onClick={() => setWithStand(false)}>
                  <span className="jv-opt-name">{m.name} only</span>
                  <span className="jv-opt-price tnum">€{m.price_eur.toLocaleString('en-US')}</span>
                </button>
                <button type="button" className={'jv-opt' + (withStand ? ' on' : '')} role="radio" aria-checked={withStand} onClick={() => setWithStand(true)}>
                  <span className="jv-opt-name">{m.name} + Boot Stand</span>
                  <span className="jv-opt-meta">{stand.material.toLowerCase()} stand, wheels included</span>
                  <span className="jv-opt-price tnum">€{standOpt.bundle_eur.toLocaleString('en-US')}</span>
                </button>
              </div>
            )}

            <p className="jv-fit"><span>Best for</span> {PANEL_FIT[m.id]}</p>
            <BuyButton label="Add to cart" price={buyPrice} id={'panel-' + m.id + (bundled ? '-stand' : '')} name={'CytoLED ' + m.name + (bundled ? ' + Boot Stand' : '')} />
            <ul className="jv-trust">
              {PANEL_TRUST.map((t) => <li key={t}><Checkmark size={16} />{t}</li>)}
            </ul>
            <p className="jv-prov">Irradiance measured on a Sanwa LP1, benchmarked against an ILT950.</p>
          </div>

          <div className="jv-gallery">
            <div className="jv-main"><img {...imgProps(shots[idx], '(max-width: 720px) 92vw, 700px')} alt={`CytoLED ${m.name}, view ${idx + 1}`} fetchpriority="high" /></div>
            <div className="jv-thumbs" role="group" aria-label={`${m.name} images`}>
              {shots.map((src, i) => (
                <button key={src} type="button" className={'jv-thumb' + (i === idx ? ' on' : '')} aria-pressed={i === idx} aria-label={`View image ${i + 1} of ${shots.length}`} onClick={() => setShot(i)}>
                  {/* v3 F4-1: 320px derivative (scripts/gen-thumbs.mjs) instead
                      of the multi-megapixel original at ~44px; falls back to
                      the original if a derivative is ever missing */}
                  <img src={src + '.thumb.jpg'} onError={(e) => { if (e.currentTarget.src !== src) e.currentTarget.src = src; }} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---- every spec, explained (brief 9: moved up, right after the buy area,
          so the numbers a shopper compares on sit before the narrative bands) ---- */}
      <section className="section no-rule jv-band">
        <div className="wrap">
          <p className="eyebrow">Specifications</p>
          <h2>What every spec <b>means.</b></h2>
          <p className="lead jv-lead">Specifications are only useful if you know why they matter. Here is the selected {m.name}, with the plain-language reason each figure is what it is.</p>
          <Reveal className="pi-specsheet jv-airy">
            {specSheet.map((r) => (
              <div key={r.key} className="pi-spec">
                <div className="pi-spec-head">
                  <span className="pi-spec-l">{r.label}</span>
                  <span className={'pi-spec-v ' + (r.prose ? 'is-prose' : 'tnum')}>{r.value}{r.unit && <em>{' ' + r.unit}</em>}</span>
                </div>
                <p className="pi-spec-why">{PANEL_SPEC_EXPLAIN[r.key]}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ---- item 13: the Boot Stand as a purchasable accessory in its own
          right (real store data: Small 120 metal, Large 150 plastic) ---- */}
      <section className="section no-rule jv-band">
        <div className="wrap">
          <p className="eyebrow">Accessory</p>
          <h2>The Boot Stand: <b>stable, vertical, on wheels.</b></h2>
          <p className="lead jv-lead">A convenient way to place the larger panels in a vertical position and sit or stand in front of them. Moves on wheels, takes up minimal space. The smaller models have an integrated stand or stand on their own.</p>
          <div className="stand-grid">
            {['small', 'large'].map((k) => {
              const st = STANDS[k];
              return (
                <div key={k} className="stand-card">
                  <div className="stand-card-media"><img {...imgProps(st.img, '(max-width: 720px) 92vw, 420px')} alt={st.name + ', ' + st.material.toLowerCase() + ' vertical panel stand on wheels'} loading="lazy" /></div>
                  <div className="stand-card-body">
                    <h3>{st.name}</h3>
                    <p className="stand-fits">{st.fits}</p>
                    <ul className="stand-specs tnum">
                      <li><span>Material</span><b>{st.material}</b></li>
                      <li><span>Dimensions</span><b>{st.dims}</b></li>
                      <li><span>Weight</span><b>{st.weight}</b></li>
                      <li><span>Wheels</span><b>Included</b></li>
                    </ul>
                    <BuyButton label="Add to cart" price={st.price_eur} id={st.id} name={st.name} size="md" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* briefs 11+38: the per-model light-up renders the SELECTED model with its
          exact LED pattern. Maurits: "really beautiful... a REFERENCE for other
          animations" - promoted up here so the wow lands before the reading. */}
      <PinnedPanelLight modelId={m.id} modelName={m.name} />

      {/* ---- benefits strip ---- */}
      <section className="section no-rule jv-band">
        <div className="wrap">
          <p className="eyebrow">What the warm light does</p>
          <h2>Healthy cells, <b>reported effects.</b></h2>
          <p className="lead jv-lead">Red and near-infrared light produce measurable biological effects, including anti-inflammatory signalling and improved mitochondrial function. These are the effect areas reported across the research, grouped as CytoLED presents them.</p>
          <Reveal className="ben-grid jv-airy">
            {BENEFITS.map((b) => (
              <div key={b.group} className="ben-card">
                <h3>{b.group}</h3>
                <ul>{b.items.map((it) => <li key={it}>{it}</li>)}</ul>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* brief 32 (2026-07-16): the DualWavelengthBlend animation is REMOVED -
          "absolute nonsense inserted here for no obvious reason" (a near-empty
          field with a dot). The underlying 1.3:1 fact keeps its compact honest
          presence in the band below ("same fixed 1.3 : 1 ratio"). The piece
          stays in src/lab. */}

      {/* Comment 10b (2026-07-21, Maurits: DO merge): the "One head, docked more
          times" image band and the family-scaling animation told the same story
          back to back - they are ONE section now, the band's copy folded into
          the animation's framing (the animation carries the visual). */}
      {/* Maurits 2026-08-10 round 3: 1.8 viewports undocked before the docking
          read as complete - hold the pin much longer (same track register as
          the glasses melanopsin sweep, plus a bit) */}
      <PinnedMech
        mech={FamilyScaling}
        kicker="The panel family"
        title={<>One head, <b>docked more times.</b></>}
        caption="Duplex, Triplex and Pentaplex are exact integer gangs of the One's 70-LED head: 140, 210 and 350 LEDs in one chassis, and the Zero is one half-head of 35. Same LEDs, same 660 + 850 nm board, same fixed 1.3 : 1 ratio - a bigger panel simply covers more of you. The family steps from x3 straight to x5."
        viewports={3}
        mobileViewports={2.4}
      />

      {/* ---- image + text band 2 (brief 34 rethink): evening is an OPTION the
          melatonin fact enables, not the prescribed slot - and the band now
          carries the practical how-to (distance, length, consistency) instead
          of a mood statement. ---- */}
      <section className="section no-rule jv-band">
        <div className="wrap jv-split jv-split--rev">
          <figure className="jv-photo"><img {...imgProps('forge-assets/video/tminus/tminus-evening-couch-poster.jpg', '(max-width: 720px) 92vw, 640px')} alt="An evening panel session on the couch" loading="lazy" /></figure>
          <div className="jv-split-copy">
            <p className="eyebrow">Where it fits your day</p>
            <h2>Ten minutes, <b>whenever suits you.</b></h2>
            <p className="lead">A session is about ten minutes at roughly arm's length, and consistency matters more than timing. Morning, midday or evening all work - and because red and near-infrared do not suppress melatonin, even the wind-down hours are open. Every model except the Zero has a timer that switches itself off.</p>
          </div>
        </div>
      </section>

      {/* ---- measured irradiance, ONE consolidated section (briefs 35+36): the
          chart carries the wavelength selector (Combined first + default) and a
          switch-to-table toggle; the old fifteen-distances scroll register and
          the standalone table section repeated this same data and are gone. ---- */}
      <section className="section no-rule jv-band">
        <div className="wrap">
          <p className="eyebrow">Irradiance, measured</p>
          <h2>What lands on you, <b>at each distance.</b></h2>
          <p className="lead jv-lead">Fifteen Sanwa LP1 readings from 1 to 200 cm, per model, exactly as measured - no fits, no extrapolation. The One Plus is the only model with a dimmer, so it also carries measured dimmed-state curves (100 / 70 / 50 / 30 %).</p>
          <div className="irr-controls">
            {/* Comment 11 (2026-07-21): the wavelength control shows ONLY in
                chart view - the table already carries every wavelength column,
                so the label/control beside the toggle was redundant there */}
            {!regCombined && irrView === 'chart' && (
              <div className="ddr-wave" role="radiogroup" aria-label="Wavelength">
                {[[3, 'Combined'], [1, '660 nm'], [2, '850 nm']].map(([k, l]) => (
                  <button key={k} type="button" role="radio" aria-checked={s.wl === k} className={'ddr-wave-btn' + (s.wl === k ? ' on' : '')} onClick={() => s.setWl(k)}>{l}</button>
                ))}
              </div>
            )}
            <button type="button" className="ddr-wave-btn irr-viewbtn" aria-pressed={irrView === 'table'} onClick={() => setIrrView(irrView === 'chart' ? 'table' : 'chart')}>
              {irrView === 'chart' ? 'View as table' : 'View as chart'}
            </button>
          </div>
          {irrView === 'chart' ? (
            <Chart kind="irradiance" title={'Irradiance · ' + m.name} unit="mW/cm² · Sanwa LP1" opts={s.opts} />
          ) : (
            <table className="irr-table tnum">
              <thead>
                <tr>
                  <th scope="col">Distance</th>
                  {regCombined ? <th scope="col">660 + 850 nm</th> : (
                    <>
                      <th scope="col">660 nm</th>
                      <th scope="col">850 nm</th>
                      <th scope="col">Combined</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {regRows.map((r) => (
                  <tr key={r[0]}>
                    <th scope="row">{r[0]} cm</th>
                    {regCombined ? <td>{r[1]}</td> : (
                      <>
                        <td>{r[1]}</td>
                        <td>{r[2]}</td>
                        <td>{r[3]}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {/* brief 37 relocation: the session-energy idea, compact and reworded -
              the full-size "Dose is joules" animation section is gone. */}
          <div className="irr-session">
            <span className="irr-session-k">What a session adds up to</span>
            <span className="irr-session-v">Ten minutes at 30 cm from the One Plus is <b className="tnum">35 mW/cm² × 10 min ≈ 21 J</b> on every square centimetre the light reaches - a research-range dose, roughly <b className="tnum">25 kJ</b> over a torso-sized patch (the patch size is an estimate, the irradiance is measured).</span>
          </div>
          <p className="cite" style={{ marginTop: sp('05') }}>mW/cm², Sanwa LP1, benchmarked against an ILT950. 15/15 rows measured{m.id === 'one-plus' ? ', full power' : ''}.</p>
        </div>
      </section>

      {/* ---- dosing guidance ---- */}
      <section className="section no-rule jv-band bg-soft">
        <div className="wrap">
          <p className="eyebrow">Getting the dose right</p>
          <h2>How much light, <b>and from how far.</b></h2>
          <p className="lead jv-lead">The panels are measured so you can match a real research dose instead of guessing. Two researchers CytoLED interviewed frame the practical rules.</p>
          <Reveal className="dose-grid jv-airy">
            {DOSING.map((d) => (
              <div key={d.h} className="dose-card">
                <span className="dose-src">{d.src}</span>
                <h3>{d.h}</h3>
                <p>{d.p}</p>
              </div>
            ))}
          </Reveal>
          <p className="cite" style={{ marginTop: sp('06') }}>Quotes from the At-home versus research dosing article on cytoled.com. General guidance, not a medical prescription.</p>
        </div>
      </section>

      {/* brief 37: the full-size "Dose is joules" animation section is REMOVED
          ("really ugly... it needs to be smaller, nicer, phrased differently,
          elsewhere"). Its idea lives on as the compact session-energy line inside
          the consolidated irradiance section above. DoseEnergyFill stays in src/lab.
          brief 38: the per-model light-up that used to sit here moved up the page
          (wow first - it is the review's beauty benchmark). */}

      {/* ---- the CytoLED difference (Joovv-difference analog, ours is measurement honesty) ---- */}
      <section className="section no-rule jv-band">
        <div className="wrap">
          <p className="eyebrow">The CytoLED difference</p>
          <h2>Accurate information, <b>even when it is not pretty.</b></h2>
          <Reveal className="jv-diff jv-airy">
            {DIFFERENCE.map((d) => (
              <div key={d.h} className="jv-diff-card">
                <h3>{d.h}</h3>
                <p>{d.p}</p>
              </div>
            ))}
          </Reveal>
          <div className="stat-row" style={{ marginTop: sp('08') }}>
            <div className="stat"><div className="n tnum">600 to 1000 nm</div><div className="l">the band the reported effects sit in</div></div>
            <div className="stat"><div className="n tnum"><CountUp value={9000} prefix="~" /></div><div className="l">research articles published on the topic</div></div>
            <div className="stat"><div className="n tnum">660 + 850 nm</div><div className="l">what every panel emits, in a 1.3 : 1 ratio</div></div>
          </div>
          <p className="cite" style={{ marginTop: sp('05') }}>{RLT_SCIENCE ? 'Figures from the red light therapy overview on cytoled.com, which draws on Vladimir Heiskanen’s regularly updated research database.' : ''}</p>
        </div>
      </section>

      {/* ---- FAQ ---- */}
      <section className="section no-rule jv-band bg-mesh">
        <div className="wrap" style={{ maxWidth: '56rem' }}>
          <p className="eyebrow">FAQ</p>
          <h2>Before you <b>pick a panel.</b></h2>
          <Accordion size="lg" style={{ marginTop: sp('06') }}>
            {FAQ_LONG.map((f, i) => (<AccordionItem key={i} title={f.q}>{f.a}</AccordionItem>))}
          </Accordion>
        </div>
      </section>

      {/* ---- reviews ---- */}
      <section className="section no-rule jv-band">
        <div className="wrap">
          <p className="eyebrow">What people say</p>
          <h2>Real people, <b>real use.</b></h2>
          <Reviews count={6} />
          <p className="cite" style={{ marginTop: sp('06') }}>Verbatim from CytoLED affiliates. Words unedited, photos as provided.</p>
        </div>
      </section>

      {/* ---- three steps (brief 39: light how-to comes LAST on the page - wow
          first, science in the middle, instructions at the end; the specifics
          live in the manual) ---- */}
      <section className="section no-rule jv-band">
        <div className="wrap">
          <p className="eyebrow">Using it well</p>
          <h2>Three things, then <b>forget about it.</b></h2>
          <div className="pp-steps jv-airy">
            {PANEL_STEPS.map((st, i) => (<div key={i} className="pp-step"><span className="pp-step-n tnum">{String(i + 1).padStart(2, '0')}</span><h3>{st.h}</h3><p>{st.p}</p></div>))}
          </div>
        </div>
      </section>
    </>
  );
}
