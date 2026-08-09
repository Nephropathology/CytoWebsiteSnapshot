import React from 'react';
import Pinned from './Pinned.jsx';

/* VARIANT N "Cytology" signature: descend from the skin toward a single cell where the warm
   light is absorbed. A real Blender cell (glass membrane, nucleus, glowing mitochondria) is the
   sticky centerpiece; scrolling gently scales it up (descent) and steps through the mechanism.
   SCALE-only parallax (never rotation) so there is no angular velocity to breach the safety cap.
   Copy is mechanistic and hedged (studied / discussed), never a medical or outcome claim. */
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const HERO = '/forge-assets/blender/cell/cell-hero.png';
const BEATS = [
  { k: 'The surface', h: 'Light lands, and longer wavelengths reach deeper.', p: 'Shorter blue light is mostly absorbed at the surface; red and near-infrared, 660 and 850 nm, are the band studied for reaching into tissue.' },
  { k: 'Into the tissue', h: 'The warm band is the one the research follows.', p: 'About nine thousand articles discuss 600 to 1000 nm light and its effects in irradiated tissue, through several proposed mechanisms.' },
  { k: 'The cell', h: 'Where the light is absorbed.', p: 'At the cellular level the light is taken up by pigments in the cell; this is the step most of the literature is about.' },
  { k: 'The mitochondria', h: 'The organelle the research keeps returning to.', p: 'The mitochondria are the structure most often discussed as the site of red and near-infrared absorption. CytoLED delivers that band, measured, and links the research rather than turning it into a promise.' },
];

export default function Cytology({ height = '380vh' }) {
  const n = BEATS.length;
  return (
    <Pinned height={height} className="pin-cyto" label="From the surface to the cell">
      {(p) => {
        const active = Math.min(n - 1, Math.floor(clamp(p / 0.97) * n));
        const scale = 1 + clamp(p) * 0.28;   // gentle descent zoom, scale-only (no angular velocity)
        const b = BEATS[active];
        return (
          <div className="cyt">
            <div className="cyt-stage">
              <img className="cyt-img" src={HERO} alt="A single cell: a glass membrane, its nucleus, and glowing mitochondria with warm light reaching in" style={{ transform: `scale(${scale.toFixed(3)})` }} />
            </div>
            <div className="cyt-copy">
              <p className="eyebrow">{b.k}</p>
              <h2>{b.h}</h2>
              <p className="lead">{b.p}</p>
              <ol className="cyt-dots" aria-hidden="true">
                {BEATS.map((_, i) => (<li key={i} className={'cyt-dot' + (i === active ? ' on' : '')} />))}
              </ol>
            </div>
          </div>
        );
      }}
    </Pinned>
  );
}
