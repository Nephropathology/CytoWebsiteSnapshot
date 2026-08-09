import React, { useState, useEffect, useRef } from 'react';
import Pinned from './Pinned.jsx';
import { useLab } from '../variantlab.js';

/* TWO DEPTHS, ONE DOSE - a skin cross-section as a measuring instrument.

   R5 REBUILD (Maurits 2026-07-27: "try something here"). The old scene was a
   flat rectangle with labels clipped by its own overflow and dark label
   slabs floating on the artwork. The new scene:
   - the LIGHT SOURCE is visible: an emitter bar hangs ABOVE the skin with a
     real air gap; the beams cross the air, SPLASH on the surface, and only
     then continue inside, attenuating with depth;
   - the tissue window is no longer a rectangle: its surface is a gently
     curved, slowly BREATHING skin contour (reduced motion freezes it);
   - measurements live in instrument GUTTERS outside the clipped window -
     millimetre ruler on the left, wavelength readout chips on the right
     with leader lines to the beam tips - so no text can ever be cut off;
   - the beam tip is a 1/e marker ring (a measurement, not a ball).

   The physics copy is unchanged (Finlayson et al. 2022, 1/e convention;
   the robust claim is the ordering 850 > 660 nm). Reduced motion pins to
   the completed frame. */

const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t) => t * t * (3 - 2 * t);

// the window spans a real 0-3.5 mm depth range.
const DEPTH_MM = 3.5;
const RED_1E = 1.5; // 660 nm: 1/e (37% remaining) depth in mm - mid-dermis
const NIR_1E = 2.4; // 850 nm: 1/e depth in mm - into the subcutis
const RED_MAX = (RED_1E / DEPTH_MM) * 100;
const NIR_MAX = (NIR_1E / DEPTH_MM) * 100;
const RED_X = '32%';
const NIR_X = '62%';
const RULER = [0, 1, 2, 3];
const remain = (z, d) => Math.round(Math.exp(-z / d) * 100);
const FACTS = [1, 2].map((z) => ({ z, red: remain(z, RED_1E), nir: remain(z, NIR_1E) }));

const BEATS = [
  { h: 'The light goes in.', p: 'Red and near-infrared are not just felt on the skin. Both are absorbed by the tissue and read by the cells inside it, and how deep each colour reaches has been modelled.' },
  { h: '660 nm works at the surface.', p: 'Visible red falls to a third of its strength by about 1.5 mm, the mid-dermis, so it acts on the cells near the surface.' },
  { h: '850 nm reaches deeper.', p: 'Near-infrared still holds a third of its strength near 2.4 mm, into the tissue below, so one panel delivers a surface dose and a deeper dose at once.' },
];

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

export default function PinnedDepth({ height = '300svh', mobileHeight = '200svh' }) {
  const reduced = useReducedMotion();
  const lab = useLab();
  /* v7 finding 2: the chip min-gap was 9% of the window height, which is
     LESS than one chip's height on phone-sized windows - the two chips
     overlapped mid-scrub. The gap is now MEASURED: chip height + 10px,
     expressed as a % of the reads column, re-measured on resize. */
  const readsRef = useRef(null);
  const [gapPct, setGapPct] = useState(12);
  useEffect(() => {
    const el = readsRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => {
      const h = el.getBoundingClientRect().height;
      const chip = el.querySelector('.pdepth-lab');
      const ch = chip ? chip.getBoundingClientRect().height : 0;
      if (h > 0 && ch > 0) setGapPct(Math.min(42, ((ch + 10) / h) * 100));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <Pinned height={height} mobileHeight={mobileHeight} className="pin-depth" label="How deep the two wavelengths reach">
      {(p) => {
        const t = reduced ? 1 : p;
        /* R6b (Maurits): BOTH wavelengths emit from the start; they advance
           at the same mm rate, so 850 nm simply reaches its (deeper)
           endpoint later in the scroll. */
        const on = smooth(clamp(t / 0.06)); /* both sources light together */
        const mmProg = smooth(clamp(t / 0.84)) * NIR_1E;
        const redMM = Math.min(RED_1E, mmProg);
        const nirMM = Math.min(NIR_1E, mmProg);
        const redL = on * (redMM / RED_1E);
        const nirL = on * (nirMM / NIR_1E);
        const red = (redMM / DEPTH_MM) * 100;
        const nir = (nirMM / DEPTH_MM) * 100;
        /* the beams travel together mid-scroll, so the two readout chips
           would sit on the same line and occlude each other; keep a
           MEASURED minimum vertical gap (chips only - the beam tips stay
           physical) */
        const GAP = gapPct;
        let redY = red;
        let nirY = nir;
        if (nirY - redY < GAP) {
          const mid = (redY + nirY) / 2;
          redY = Math.max(0, mid - GAP / 2);
          nirY = Math.min(100, redY + GAP);
          redY = Math.min(redY, nirY - GAP);
        }
        const beat = t < 0.34 ? 0 : t < 0.62 ? 1 : 2;
        return (
          <div className={'pdepth pdepth--' + (lab.depth || 'd14')}>
            <div className={'pdepth-copy' + (reduced ? ' pdepth-copy--static' : '')}>
              <div className="pdepth-beats">
                {BEATS.map((b, i) => (
                  <div
                    key={i}
                    className="pdepth-beat"
                    /* v7 finding 3: incoming copy waits until the outgoing
                       copy has fully faded - never two paragraphs at once */
                    style={reduced ? undefined : { opacity: beat === i ? 1 : 0, transitionDelay: beat === i ? '240ms' : '0ms' }}
                    aria-hidden={reduced ? undefined : beat !== i}
                  >
                    <span className="eyebrow">Two depths · {i + 1} of 3</span>
                    <h2>{b.h}</h2><p className="lead">{b.p}</p>
                  </div>
                ))}
              </div>
              <dl className="pdepth-facts" aria-hidden={reduced ? undefined : beat < 1}>
                {FACTS.map((f) => (
                  <div key={f.z} className="pdepth-fact">
                    <dt>at {f.z} mm</dt>
                    <dd><span className="fred">660 nm {f.red}%</span> <span className="fnir">850 nm {f.nir}%</span></dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="pdepth-stage">
              <div className="pdepth-scene" aria-hidden="true">
                {/* the light SOURCES: two balls of light above the skin,
                    sharing the tissue's exact coordinate system (R6b: the
                    old 78%-wide bar made hit points misalign) */}
                <div className="pdepth-emitter">
                  <i className="pdepth-orb pdepth-orb--red" style={{ insetInlineStart: RED_X, opacity: 0.3 + 0.7 * on }} />
                  <i className="pdepth-orb pdepth-orb--nir" style={{ insetInlineStart: NIR_X, opacity: 0.3 + 0.7 * on }} />
                </div>
                {/* the air gap: STRAIGHT beams, same character as inside */}
                <div className="pdepth-air">
                  <span className="pdepth-airbeam pdepth-airbeam--red" style={{ insetInlineStart: RED_X, opacity: on }} />
                  <span className="pdepth-airbeam pdepth-airbeam--nir" style={{ insetInlineStart: NIR_X, opacity: on }} />
                </div>

                <div className="pdepth-window">
                  <div className="pdepth-tissue">
                    <div className="pdepth-band pdepth-band--epi"><span className="pdepth-band-name">epidermis</span></div>
                    <div className="pdepth-band pdepth-band--derm"><span className="pdepth-band-name">dermis</span></div>
                    <div className="pdepth-band pdepth-band--deep"><span className="pdepth-band-name">subcutis</span></div>
                    <span className="pdepth-surface" />
                    {/* where each beam MEETS the skin: a specular splash */}
                    <span className="pdepth-splash pdepth-splash--red" style={{ insetInlineStart: RED_X, opacity: on }} />
                    <span className="pdepth-splash pdepth-splash--nir" style={{ insetInlineStart: NIR_X, opacity: on }} />
                    {/* the beams inside the tissue, attenuating with depth */}
                    <div className="pdepth-beam pdepth-beam--red" style={{ insetInlineStart: RED_X }}>
                      <span className="pdepth-line" style={{ blockSize: red + '%' }}><span className="pdepth-tip" /></span>
                    </div>
                    <div className="pdepth-beam pdepth-beam--nir" style={{ insetInlineStart: NIR_X }}>
                      <span className="pdepth-line" style={{ blockSize: nir + '%' }}><span className="pdepth-tip" /></span>
                    </div>
                  </div>

                  {/* instrument gutters OUTSIDE the clipped window: nothing
                      here can ever be cut off by the tissue's overflow */}
                  <div className="pdepth-ruler">
                    {RULER.map((mm) => (
                      <span key={mm} className="pdepth-rtick" style={{ insetBlockStart: `${(mm / DEPTH_MM) * 100}%` }}>
                        {mm}{mm === RULER[RULER.length - 1] ? ' mm' : ''}<i />
                      </span>
                    ))}
                  </div>
                  <div className="pdepth-reads" ref={readsRef}>
                    <span className="pdepth-lab pdepth-lab--red" style={{ insetBlockStart: redY + '%', opacity: on > 0.5 ? 1 : 0 }}>
                      <b>660 nm</b>
                      <span className="pdepth-lab-sub">{redMM.toFixed(1)} mm{redMM > RED_1E - 0.03 ? ' · 37% left' : ''}</span>
                    </span>
                    <span className="pdepth-lab pdepth-lab--nir" style={{ insetBlockStart: nirY + '%', opacity: on > 0.5 ? 1 : 0 }}>
                      <b>850 nm</b>
                      <span className="pdepth-lab-sub">{nirMM.toFixed(1)} mm{nirMM > NIR_1E - 0.03 ? ' · 37% left' : ''}</span>
                    </span>
                  </div>
                </div>
              </div>
              <p className="pdepth-src">
                1/e depth (37% of the light remains). Modelled six-layer skin, Finlayson et al. 2022. The ordering 850 &gt; 660 nm is consistent across studies.
              </p>
            </div>
          </div>
        );
      }}
    </Pinned>
  );
}
