import React from 'react';
import Pinned from './Pinned.jsx';

/* VARIANT O "Exploded" signature: a scroll-pinned exploded-view of a CytoLED panel
   (real Blender render, forge-assets/blender/exploded), where the five real layers light up
   one at a time as you scroll, each with what it does. Scroll-position-driven; the layer list
   is always in the DOM (reduced-motion / no-scroll still reads every layer). */
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const HERO = '/forge-assets/blender/exploded/panel-exploded-hero.png';
const LAYERS = [
  { n: 1, h: 'Front cover', p: 'The diffusing face. What you point at the body.' },
  { n: 2, h: 'LED board · 660 + 850 nm', p: 'The real work: red and near-infrared emitters under their lenses, in a fixed 1.3 : 1 ratio.' },
  { n: 3, h: 'Reflector', p: 'Shapes the 30 or 60 degree beam so the measured irradiance actually lands where you sit.' },
  { n: 4, h: 'Driver', p: 'Regulated power. On the One Plus, this is where the dimmer lives.' },
  { n: 5, h: 'Back plate + mount', p: 'The housing and the two posts that let it angle up and down on the stand.' },
];

export default function ExplodedView({ height = '360vh' }) {
  return (
    <Pinned height={height} className="pin-exploded" label="A CytoLED panel, layer by layer">
      {(p) => {
        const active = Math.min(LAYERS.length - 1, Math.floor(clamp(p / 0.94) * LAYERS.length));
        const lift = (clamp(p) - 0.5) * 6; // gentle parallax on the render
        return (
          <div className="exv">
            <div className="exv-stage">
              <img className="exv-img" src={HERO} alt="A CytoLED panel exploded into its layers: front cover, LED board, reflector, driver and back plate" style={{ transform: `translateY(${lift}px)` }} />
            </div>
            <div className="exv-copy">
              <p className="eyebrow">How it is built</p>
              <h2>Nothing hidden. <b>Just the layers that do the work.</b></h2>
              <ol className="exv-list">
                {LAYERS.map((l, i) => (
                  <li key={l.n} className={'exv-layer' + (i === active ? ' on' : '') + (i < active ? ' past' : '')}>
                    <span className="exv-num tnum">{String(l.n).padStart(2, '0')}</span>
                    <div className="exv-layer-body"><h3>{l.h}</h3><p>{l.p}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        );
      }}
    </Pinned>
  );
}
