import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from '@carbon/icons-react';

/* VARIANT B spine (round-6, GPT-5.5-endorsed): the visible-light SPECTRUM as the
   organizing ribbon, not décor, it's navigation + evidence. The cool/blue end is
   what CytoSleep glasses block at night; the warm/red end is where the panels work.
   Hovering reads the wavelength; the two halves link to the two product lines. */
const WMIN = 380, WMAX = 700;
const pct = (w) => ((w - WMIN) / (WMAX - WMIN)) * 100;
const SPECTRUM = 'linear-gradient(90deg,#7a2cff 0%,#4040ff 12%,#2b8cff 22%,#21d3d3 32%,#2bd46a 42%,#8fe000 50%,#d8e000 57%,#ffd000 62%,#ff9e00 72%,#ff5a2a 82%,#e2231a 92%,#b00f0f 100%)';

export default function SpectrumRibbon() {
  const nav = useNavigate();
  const [hover, setHover] = useState(null);
  const onMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); const f = (e.clientX - r.left) / r.width; setHover(Math.round(WMIN + f * (WMAX - WMIN))); };
  return (
    <div className="sr-ribbon-wrap">
      <div className="sr-ribbon" style={{ background: SPECTRUM }} onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label="The visible light spectrum from 380 to 700 nanometres">
        {/* blocked zone (≤580 nm) */}
        <div className="sr-blocked" style={{ width: pct(580) + '%' }}><span>Blocked at night · ≤ 580 nm</span></div>
        {/* markers */}
        <div className="sr-mark sr-mark--mel" style={{ left: pct(480) + '%' }}><span>480 nm<small>melanopsin peak</small></span></div>
        <div className="sr-mark sr-mark--cut" style={{ left: pct(580) + '%' }}><span>580 nm<small>CytoSleep cutoff</small></span></div>
        <div className="sr-mark sr-mark--ther" style={{ left: pct(660) + '%' }}><span>660 nm<small>therapy + 850 IR</small></span></div>
        {hover != null && <div className="sr-cursor" style={{ left: pct(hover) + '%' }}><b>{hover} nm</b></div>}
      </div>
      <div className="sr-axis"><span>380</span><span>violet</span><span>green</span><span>red</span><span>700 nm</span></div>
      <div className="sr-ends">
        <button className="sr-end sr-end--cool" onClick={() => nav('/b/glasses')}>
          <span className="sr-end-k">The cool end</span>
          <span className="sr-end-t">CytoSleep glasses block it</span>
          <span className="sr-end-d">Everything below 580 nm, the blue and green your clock reads as daytime, removed for the last hour before sleep.</span>
          <span className="sr-end-go">Protect your night <ArrowRight size={16} /></span>
        </button>
        <button className="sr-end sr-end--warm" onClick={() => nav('/b/panels')}>
          <span className="sr-end-k">The warm end</span>
          <span className="sr-end-t">Panels deliver it</span>
          <span className="sr-end-d">660 nm red and 850 nm near-infrared, the recovery light your body expects by day, measured on a real spectrometer.</span>
          <span className="sr-end-go">Recover by day <ArrowRight size={16} /></span>
        </button>
      </div>
    </div>
  );
}
