import React, { useState, useEffect } from 'react';
import Pinned from './Pinned.jsx';
import { useLab } from '../variantlab.js';
import { irOf as irRule } from '../ledpattern.js';

/* DISTINCT pinned animation #2, THE PANEL COMES ON. Brief 11 rebuild: the array
   now RENDERS THE SELECTED MODEL, accurately:
   - LED count and layout per model: every head is 5 staggered columns (odd rows
     offset half a pitch, the hex packing visible in the real product photos);
     One / One Plus = 14 rows x 5 = 70, Zero = 7 rows x 5 = 35 (the half-head),
     Duplex / Triplex / Pentaplex = 2 / 3 / 5 One-heads docked vertically
     (140 / 210 / 350), separated by the real chassis seam.
   - Proportions from the REAL catalog dimensions (PANEL_DIMS): Zero is almost
     square (23 x 24 cm), the One 22 x 33.5, up to the Pentaplex 22 x 151 tower.
   It ignites CENTRE-OUT as you scroll; 660 nm diodes read as visible red, the
   alternating 850 nm near-infrared diodes stay dim/deep (NIR is barely visible
   to eye or camera). The glow off the lit panel is a strong, wide orangey-red
   wash (brief 11: much stronger and wider than the old rim glow).
   Reduced motion -> the whole panel is lit, last beat shown; no scroll needed. */
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t) => t * t * (3 - 2 * t);
const COLS = 5;

/* per-model geometry: heads x rowsPerHead x 5 staggered = the REAL LED count;
   ar = width/height from the real catalog dimensions (PANEL_DIMS, cm) */
const LAYOUT = {
  zero: { heads: 1, rowsPerHead: 7, ar: 23 / 24 },     // 35 LEDs
  one: { heads: 1, rowsPerHead: 14, ar: 22 / 33.5 },   // 70
  'one-plus': { heads: 1, rowsPerHead: 14, ar: 22 / 33.5 }, // 70
  duplex: { heads: 2, rowsPerHead: 14, ar: 22 / 65.5 },     // 140
  triplex: { heads: 3, rowsPerHead: 14, ar: 22 / 97 },      // 210
  pentaplex: { heads: 5, rowsPerHead: 14, ar: 22 / 151 },   // 350
};

const BEATS = [
  { h: 'Dark.', p: 'A panel is just an array of diodes, until you switch it on.' },
  { h: '660 + 850, on.', p: 'Red you can see, near-infrared you can’t, both flood out together.' },
  { h: 'Your sun, indoors.', p: 'The warm, energising end of the spectrum, on demand.' },
];

// true when the OS asks for minimised motion; kept live so a mid-session toggle is honoured
function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

/* Maurits 2026-07-23: the colour rule now lives in src/ledpattern.js (ONE
   source of truth shared with FamilyScaling) - straight diagonal chains per
   the lit both-bands reference photo, not the old checkerboard. */

export default function PinnedPanelLight({ height = '320svh', mobileHeight = '190svh', modelId = 'one', modelName = 'panel' }) {
  const reduced = useReducedMotion();
  const lab = useLab();
  const irOf = irRule(lab.led);
  const { heads, rowsPerHead, ar } = LAYOUT[modelId] || LAYOUT.one;
  const totalRows = heads * rowsPerHead;
  return (
    <Pinned height={height} mobileHeight={mobileHeight} className="pin-light" label={`The ${modelName} comes on`}>
      {(p) => {
        const t = reduced ? 1 : clamp(p);
        const front = smooth(t) * 1.3;         // the warm-up front sweeps centre -> edge
        const beat = t < 0.38 ? 0 : t < 0.74 ? 1 : 2;
        return (
          <div className="plight">
            <div className={'plight-copy' + (reduced ? ' plight-copy--static' : '')}>
              {BEATS.map((b, i) => (
                <div
                  key={i}
                  className="plight-beat"
                  style={reduced ? undefined : { opacity: beat === i ? 1 : 0 }}
                  aria-hidden={reduced ? undefined : beat !== i}
                >
                  <span className="eyebrow">The {modelName} · {i + 1} of 3</span>
                  <h2>{b.h}</h2><p className="lead">{b.p}</p>
                </div>
              ))}
            </div>
            <div className="plight-stage" aria-hidden="true">
              <div
                className="plight-panel"
                style={{ '--bloom': smooth(t).toFixed(3), '--ar': ar.toFixed(4), '--rph': rowsPerHead }}
              >
                {Array.from({ length: heads }).map((_, h) => (
                  <div key={h} className="plight-head">
                    {Array.from({ length: rowsPerHead }).map((_, r) => {
                      const gr = h * rowsPerHead + r; // global row
                      return (
                        /* stagger on EVEN rows (2026-07-23): with the odd-row
                           offset the diagonal chains leaned the WRONG way vs
                           the upright lit reference (chains run down-LEFT) */
                        <div key={r} className={'plight-row' + (gr % 2 ? '' : ' off')}>
                          {Array.from({ length: COLS }).map((_, c) => {
                            // centre-out bloom in the device's own normalized space
                            const nx = (c + (gr % 2 ? 0 : 0.5) + 0.5) / (COLS + 0.5) - 0.5;
                            const ny = (gr + 0.5) / totalRows - 0.5;
                            const dist = Math.hypot(nx, ny) / Math.hypot(0.5, 0.5);
                            const lit = clamp((front - dist * 1.04) / 0.16);
                            const ir = irOf(gr, c); // 660 / 850 mix per the LED variant
                            return <span key={c} className={'plight-led' + (ir ? ' ir' : '')} style={{ '--lit': lit.toFixed(3) }} />;
                          })}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      }}
    </Pinned>
  );
}
