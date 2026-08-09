import React from 'react';
import Pinned from './Pinned.jsx';
import { useCircadian } from '../circadian.jsx';

/* DISTINCT pinned animation #4, THE BLOCK CLOSING (B/spectrum glasses). As you scroll,
   a "shutter" wipes across the visible spectrum from the blue end up to 580 nm, the
   wakeful cool light is progressively removed, leaving only the warm pass band glowing.
   Mechanic = a wipe/shutter, distinct from the panels spectrum sweep + everything else. */
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const X = (nm) => ((nm - 380) / (700 - 380)) * 100;

/* #12B: the readout number tracks the SPECTRAL color of the current cutoff
   wavelength (violet ~384, blue ~452, green ~554, yellow at 580), instead of a
   static light blue. Standard visible-spectrum RGB approximation (Bruton), with
   a luminance floor so deep violet/blue stay legible on the dark panel. */
function wlColor(nm, isDay) {
  let r = 0, g = 0, b = 0;
  if (nm < 440) { r = -(nm - 440) / 60; b = 1; }
  else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm < 645) { r = 1; g = -(nm - 645) / 65; }
  else { r = 1; }
  let f = 1;
  if (nm < 420) f = 0.3 + (0.7 * (nm - 380)) / 40;
  const gam = 0.8;
  let [R, G, B] = [r, g, b].map((v) => Math.round(255 * Math.pow(Math.max(0, v * f), gam)));
  // contrast-targeted, THEME-AWARE lift: at night blend toward white until the
  // color clears AA against the near-black stage; in day blend toward black
  // until it clears AA against the light surface. One-shot lifts failed both
  // ways (3.88:1 violet at night; over-whitened tones on the day surface).
  const lin = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  const relLum = () => 0.2126 * lin(R) + 0.7152 * lin(G) + 0.0722 * lin(B);
  // Brief 12: the readout value now always sits on a DARK surface (the night
  // stage, or the day-mode dark chip), so the gentle toward-white lift applies
  // in both themes: a deep violet still clears AA, bright hues are unaffected,
  // and the hue never muddies. isDay is kept in the signature for call-site
  // stability but no longer branches.
  void isDay;
  for (let i = 0; i < 10 && (relLum() + 0.05) / 0.055 < 4.6; i += 1) {
    [R, G, B] = [R, G, B].map((v) => Math.round(v + (255 - v) * 0.16));
  }
  return `rgb(${R},${G},${B})`;
}

/* #12A: true-position axis. The old axis used flex space-between, which parked
   the "580" label at ~67% while the shutter (correctly) stops at X(580)=62.5% -
   the AXIS was lying, not the shutter. Labels now sit at their real wavelength
   positions and a 1px tick marks 580 on the bar itself, so the shutter edge
   lands exactly ON the mark. */
const AXIS = [380, 480, 580, 660];
// physically accurate: rainbow → PURE RED from 653 nm (2026-07-01 fix: the old ramp was
// still orange at 640, making 660 read orange-ish; pure red now holds 653→676 so the
// therapy band is unambiguous). The tail alpha-fades toward 700 (photopic falloff) but
// stays visibly red at the edge (0.28, not the old near-invisible 0.06).
const SPECTRUM = `linear-gradient(90deg,#6a00ff ${X(400)}%,#3a1cff ${X(440)}%,#0050ff ${X(465)}%,#00a0ff ${X(485)}%,#00d8b0 ${X(510)}%,#36e000 ${X(540)}%,#aaf000 ${X(560)}%,#ffe000 ${X(580)}%,#ffb300 ${X(597)}%,#ff7a00 ${X(612)}%,#ff3c00 ${X(627)}%,#ff1200 ${X(641)}%,rgb(255,0,0) ${X(653)}%,rgb(255,0,0) ${X(676)}%,rgba(255,0,0,0.55) ${X(688)}%,rgba(248,0,0,0.28) ${X(700)}%)`;

export default function PinnedBlockShutter({ height = '320svh', mobileHeight = '190svh' }) {
  const { isDay } = useCircadian();
  return (
    <Pinned height={height} mobileHeight={mobileHeight} className="pin-shutter" label="The cool end, blocked">
      {(p) => {
        // 2026-07-01 fix ("it cuts off still before 580 is reached"): the sweep used the
        // raw pin progress, so the shutter only hit 580 at the exact instant the section
        // unpinned — the resting 580 state was never actually seen. The sweep now lands
        // on 580 at 82% of the track and HOLDS there for the rest of the pin.
        const cutoff = Math.round(380 + clamp(p / 0.82) * 200);   // shutter sweeps to 580 nm, then holds
        const w = X(cutoff);
        return (
          <div className="pbs">
            <div className="pbs-copy">
              <span className="eyebrow">The spectrum · what we remove</span>
              {/* brief 12: "cool end." (full stop included) is the literal colour of
                  480 nm light in both themes - the melanopsin peak this lens exists
                  to block - not the theme accent. */}
              <h2>Close the <b className="pbs-cool">cool end.</b></h2>
              <p className="lead">Scroll to draw the shutter up the spectrum: the blue and green your clock reads as daytime are removed, flat to 580 nm, only the warm band you can see by passes.</p>
              {/* brief 12: in day the readout sits on a dark chip (so the true
                  wavelength colour pops, no outline tricks); the chip is why the
                  colour lift no longer branches on isDay - the value is always on
                  a dark surface now. */}
              <div className="pbs-readout">Removed below <b className="tnum" style={{ color: wlColor(cutoff, isDay) }}>{cutoff} nm</b></div>
            </div>
            <div className="pbs-stage">
              <div className="pbs-bar" style={{ background: SPECTRUM }} />
              <div className="pbs-shutter" style={{ width: w + '%' }}><span className="pbs-edge" /></div>
              <div className="pbs-mark580" style={{ left: X(580) + '%' }} aria-hidden="true" />
              <div className="pbs-pass" style={{ left: X(580) + '%' }}>warm · passes</div>
              <div className="pbs-axis">
                {AXIS.map((nm) => (
                  <span key={nm} className={'pbs-ax' + (nm === 580 ? ' pbs-ax--cut' : '')} style={{ left: X(nm) + '%' }}>{nm}{nm === 380 ? ' nm' : ''}</span>
                ))}
                <span className="pbs-ax pbs-ax--end">warm →</span>
              </div>
            </div>
          </div>
        );
      }}
    </Pinned>
  );
}
