import React from 'react';
import Pinned from './Pinned.jsx';

/* ROUND 9, the spectrum as a SCROLL-PINNED SECTION (Maurits: it's not the hero; make
   it a strong section). Scrubbing sweeps end-to-end and tells the story in 3 beats:
   (1) the whole visible spectrum, (2) the glasses BLOCK everything ≤580 nm,
   (3) the panels WORK in the warm therapy band, 660 + 850 nm, extending into the
   infrared, which fades proportionately more transparent → invisible past visible red.
   No diagonal lines. 850 nm marked. */
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const LO = 400, HI = 1000;
const X = (nm) => ((nm - LO) / (HI - LO)) * 100;       // % position 400→1000 nm
// VISIBLE part is physically vivid (rainbow → PURE RED at 660 nm).
// 2026-07-01 review fixes (Maurits + Hylke, live):
//  (a) "660 reads orange-ish": the old orange→red ramp was still #ff4400 at 640, so the
//      neighbourhood around the 660 marker read orange. The ramp now completes at 653 nm
//      and PURE rgb(255,0,0) holds as a plateau from 653 through 700, so the 660 marker
//      (and its glow) sit in unambiguous pure red.
//  (b) NIR fade "still just red" vs "invisible is bad": the old tail darkened toward
//      oxblood at fairly high alpha (0.56 @ 850), which on the dark bg read as still-solid
//      red. The tail now KEEPS the red hue and fades by ALPHA instead — clearly red but
//      visibly dissolving at 850 (0.30), and only near-transparent (0.05, not zero) at the
//      1000 nm edge. True NIR is invisible; the colour is a faithful symbol and the
//      "infrared (invisible) →" label carries the literal meaning.
const SPECTRUM = `linear-gradient(90deg,
  #6a00ff ${X(400)}%, #3a1cff ${X(440)}%, #0050ff ${X(465)}%, #00a0ff ${X(485)}%,
  #00d8b0 ${X(510)}%, #36e000 ${X(540)}%, #aaf000 ${X(560)}%, #ffe000 ${X(580)}%,
  #ffb300 ${X(597)}%, #ff7a00 ${X(612)}%, #ff3c00 ${X(627)}%, #ff1200 ${X(641)}%,
  rgb(255,0,0) ${X(653)}%, rgb(255,0,0) ${X(700)}%,
  rgba(250,0,0,0.78) ${X(740)}%, rgba(240,0,0,0.5) ${X(790)}%,
  rgba(232,0,0,0.3) ${X(850)}%, rgba(222,0,0,0.14) ${X(925)}%,
  rgba(212,0,0,0.05) ${X(1000)}%)`;   // pure-red plateau at 660 → red alpha-fade into the infrared edge
const MARKS = [
  { nm: 480, label: 'melanopsin peak', key: 'mel' },
  { nm: 580, label: 'glasses block ↓', key: 'cut' },
  { nm: 660, label: '660 nm · red therapy', key: 't1' },
  { nm: 850, label: '850 nm · near-infrared', key: 't2' },
];
const BEATS = [
  { h: 'The whole spectrum your eyes, and your body, read.', p: 'Every wavelength does something. Two of them run your clock; two of them help you heal.' },
  { h: 'The glasses remove everything below 580 nm.', p: 'The wakeful blue and green your screens still emit after dark, flat-blocked, so the last hour before sleep stops fighting your melatonin.' },
  { h: 'The panels work the warm band, 660 + 850 nm.', p: 'Red and near-infrared, extending past visible red into the invisible infrared where the deepest recovery happens.' },
];

/* 2026-07-06 pacing: 340vh → 300vh of track. Same three beats, less scroll spent
   before the science/content below (Maurits: product/substance buried behind
   empty space + animations). */
export default function PinnedSpectrum({ height = '300svh', mobileHeight = '170svh' }) {
  return (
    <Pinned height={height} mobileHeight={mobileHeight} className="pin-spectrum" label="The light spectrum, end to end">
      {(p) => {
        /* B-M1 (deep audit 2026-07-23): the final 660/850 beat owned only 10%
           of the track - the payoff was the least readable moment. Rebalanced
           to ~36/32/32 with the therapy state complete by 0.86 and HELD. */
        const reveal = clamp(p / 0.22);
        const block = clamp((p - 0.30) / 0.22);
        const therapy = clamp((p - 0.58) / 0.28);
        const beat = p < 0.36 ? 0 : p < 0.68 ? 1 : 2;
        return (
          <div className="psp">
            <div className="psp-copy">
              {BEATS.map((b, i) => (
                <div key={i} className="psp-beat" style={{ opacity: beat === i ? 1 : 0 }} aria-hidden={beat !== i}>
                  <span className="eyebrow">The spectrum · {i + 1} of 3</span>
                  <h2>{b.h}</h2><p className="lead">{b.p}</p>
                </div>
              ))}
            </div>
            <div className="psp-bar-wrap">
              <div className="psp-bar" style={{ background: SPECTRUM, clipPath: `inset(0 ${(100 - reveal * 100).toFixed(1)}% 0 0)` }} />
              {/* glasses BLOCK zone: everything ≤580 nm desaturates to slate as beat 2 arrives */}
              <div className="psp-block" style={{ width: X(580) + '%', opacity: block }} />
              {/* therapy glows at 660 + 850 */}
              <div className="psp-glow" style={{ left: X(660) + '%', opacity: therapy }} />
              <div className="psp-glow psp-glow--ir" style={{ left: X(850) + '%', opacity: therapy }} />
              {/* IR label bracket */}
              <div className="psp-ir" style={{ left: X(700) + '%', width: (100 - X(700)) + '%', opacity: 0.35 + therapy * 0.5 }}><span>infrared →</span></div>
              {MARKS.map((m) => {
                const on = m.key === 'cut' ? block : m.key.startsWith('t') ? therapy : reveal;
                return (
                  <div key={m.key} className={'psp-mark psp-mark--' + m.key} style={{ left: X(m.nm) + '%', opacity: 0.25 + on * 0.75 }}>
                    <span className="psp-tick" /><span className="psp-nm">{m.nm}</span><span className="psp-lab">{m.label}</span>
                  </div>
                );
              })}
              <div className="psp-axis"><span>400 nm</span><span>visible · pure red at 660</span><span>infrared (invisible) →</span></div>
            </div>
          </div>
        );
      }}
    </Pinned>
  );
}
