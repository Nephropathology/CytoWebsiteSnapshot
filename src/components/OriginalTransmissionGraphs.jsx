import React, { useMemo, useState } from 'react';
import { LIVE_SPECTRA } from '../livespectra.js';

/* #6 + #13: THE THREE ORIGINAL TRANSMISSION GRAPHS from live cytoled.com.
   Maurits insisted (twice) the live site's three-graph comparison makes the
   point better than any custom chart. On the live site these are Chart.js
   canvases, not images - so the faithful port is the same three charts with
   the SAME embedded data (extracted 2026-07-11), the same per-nm spectral
   fill algorithm (their HEX_STOPS + CIE-based photopic fade), the same
   same axes and captions. Interactive (hover reads nm + intensity), per the
   site's no-static-chart-images law. brief 4 (2026-07-13): presentation is now
   theme-aware via CSS vars - warm paper panel + dark ink in day, the live
   site's dark instrument ground at night. Data untouched. */

const START = 380, END = 780;
const HEX_STOPS = { 380: '#610061', 390: '#79008d', 400: '#8300b5', 410: '#7e00db', 420: '#6a00ff', 430: '#3d00ff', 440: '#0000ff', 450: '#0046ff', 460: '#007bff', 470: '#00a9ff', 480: '#00d5ff', 490: '#00ffff', 500: '#00ff92', 510: '#00ff00', 520: '#36ff00', 530: '#5eff00', 540: '#81ff00', 550: '#a3ff00', 560: '#c3ff00', 570: '#e1ff00', 580: '#ffff00', 590: '#ffdf00', 600: '#ffbe00', 610: '#ff9b00', 620: '#ff7700', 630: '#ff4f00', 640: '#ff2100', 650: '#ff0000', 660: '#ff0000' };
const CIE660 = { 660: 1, 670: 0.52459, 680: 0.278689, 690: 0.134426, 700: 0.067213, 710: 0.034426, 720: 0.017213, 730: 0.008525, 740: 0.004098, 750: 0.001967, 760: 0.000984, 770: 0.000492, 780: 0.000246 };

const hex2rgb = (h) => { const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(h); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [255, 255, 255]; };
function alphaFor(nm) {
  if (nm < 420) return 0.3 + (0.7 * (nm - 380)) / 40;
  if (nm <= 660) return 1;
  const lo = Math.max(660, Math.min(770, Math.floor(nm / 10) * 10)); const hi = Math.min(780, lo + 10); const t = (nm - lo) / (hi - lo || 1);
  return CIE660[lo] * (1 - t) + CIE660[hi] * t;
}
function rgbaFor(nm) {
  if (nm <= 660) {
    const lo = Math.max(380, Math.floor(nm / 10) * 10); const hi = Math.min(660, lo + 10); const t = (nm - lo) / (hi - lo || 1);
    const a = hex2rgb(HEX_STOPS[lo]); const b = hex2rgb(HEX_STOPS[hi]);
    return `rgba(${Math.round(a[0] * (1 - t) + b[0] * t)},${Math.round(a[1] * (1 - t) + b[1] * t)},${Math.round(a[2] * (1 - t) + b[2] * t)},${alphaFor(nm).toFixed(3)})`;
  }
  return `rgba(255,0,0,${alphaFor(nm).toFixed(3)})`;
}
const DENSE = (() => { const s = []; for (let nm = 380; nm <= 660; nm += 10) s.push(nm); for (let nm = 670; nm <= 780; nm += 10) s.push(nm); const d = []; for (let i = 0; i < s.length - 1; i += 1) { d.push(s[i]); d.push(s[i] + 5); } d.push(s[s.length - 1]); return d; })();

/* briefs 27/42: draw the trace as a SMOOTH anti-aliased curve (Catmull-Rom ->
   cubic Bezier) instead of a pixel-stepped polyline, so it never reads as a
   jagged/"crusty" line over tiny bars. */
function smoothPath(pts) {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

/* the three graphs, captions VERBATIM from the live page */
const GRAPHS = [
  { key: 'baseline', caption: 'Baseline: a common LED desk lamp, measured 20 cm from the sensor' },
  { key: 'competitor', caption: 'Through a typical competitor lens' },
  { key: 'cytosleep', caption: 'Through CytoLED’s CytoSleep glasses' },
];

/* brief 13: panels render 3-up at ~1/3 width, so the viewBox type is larger
   (see .otg-tick/.otg-axis) and the plot insets grew to keep it clear of the
   trace: taller H, wider gutters, deeper x-axis band.
   Maurits 2026-07-24 ("text on spectrum graphs is way too small", measured
   5.8px rendered on phone): type renders at CONSTANT device px now - inline
   font sizes are converted through viewBox/clientWidth exactly like
   cytocharts' fsizer - and narrow containers thin the tick sets so the
   bigger type has room. Never a scaled-down desktop drawing. */
const W = 860, H = 330, PR = 34, PT = 18;

function Panel({ series, caption, uid }) {
  const [hov, setHov] = useState(null);
  const [cw, setCw] = useState(0);
  const figRef = React.useRef(null);
  React.useEffect(() => {
    const el = figRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    /* measure the SVG itself, not the figure - the figure's padding made the
       ratio undershoot and type rendered ~10% small */
    const read = () => { const s = el.querySelector('svg'); setCw((s && s.clientWidth) || el.clientWidth || 0); };
    const ro = new ResizeObserver(read);
    ro.observe(el);
    read();
    return () => ro.disconnect();
  }, []);
  /* constant-rendered-px converter: px * (viewBox units per CSS px).
     v3 audit A4-1: the old max(cw, 260) floor CAUSED sub-12px text below
     260px containers (it under-scaled the type instead of guarding) - the
     floor now only guards division, so 13px stays 13px down to 120px. */
  const fs = (px) => px * (W / Math.max(cw || W, 120));
  const compact = cw > 0 && cw < 480;
  const PL = compact ? 112 : 88;
  const PB = compact ? 92 : 74;
  const xAt = (nm) => PL + ((nm - START) / (END - START)) * (W - PL - PR);
  const yMax = useMemo(() => Math.max(1, ...series.map((p) => p[1])) * 1.06, [series]);
  const yAt = (v) => H - PB - (v / yMax) * (H - PT - PB);
  const pts = series.map(([nm, v]) => [xAt(nm), yAt(v)]);
  const trace = smoothPath(pts);
  const area = `${trace} L ${xAt(series[series.length - 1][0]).toFixed(1)} ${yAt(0)} L ${xAt(series[0][0]).toFixed(1)} ${yAt(0)} Z`;
  const ticks = []; for (let nm = 380; nm <= 780; nm += compact ? 80 : 40) ticks.push(nm);
  const yTicks = useMemo(() => {
    const step = yMax > 12 ? 5 : yMax > 5 ? 2 : 1;
    const t = []; for (let v = 0; v <= yMax; v += step) t.push(v);
    return compact ? t.filter((_, i) => i % 2 === 0) : t;
  }, [yMax, compact]);

  const onMove = (e) => {
    // #5: map the cursor to nm through the SAME plot geometry xAt() uses (inset by
    // PL/PR), so the inspector line sits exactly under the cursor - not offset right.
    const r = e.currentTarget.getBoundingClientRect();
    const vbX = ((e.clientX - r.left) / r.width) * W; // px -> viewBox x
    const frac = Math.max(0, Math.min(1, (vbX - PL) / (W - PL - PR)));
    const nm = Math.round(START + frac * (END - START));
    const pt = series.reduce((best, p) => (Math.abs(p[0] - nm) < Math.abs(best[0] - nm) ? p : best), series[0]);
    setHov(pt);
  };

  return (
    <figure className="otg-panel" ref={figRef}>
      <div className="otg-readout tnum" aria-hidden="true">{hov ? `${hov[0]} nm - ${hov[1].toFixed(3)}` : ' '}</div>
      <svg viewBox={`0 0 ${W} ${H}`} className="otg-svg" role="img" aria-label={caption}
        onMouseMove={onMove} onMouseLeave={() => setHov(null)}>
        <defs>
          <linearGradient id={`otg-${uid}`} x1="0" y1="0" x2="1" y2="0">
            {DENSE.map((nm) => <stop key={nm} offset={((nm - START) / (END - START)).toFixed(4)} stopColor={rgbaFor(nm)} />)}
          </linearGradient>
        </defs>
        {yTicks.map((v) => (
          <g key={v}>
            <line x1={PL} x2={W - PR} y1={yAt(v)} y2={yAt(v)} className="otg-grid" />
            <text x={PL - 8} y={yAt(v) + fs(4.5)} className="otg-tick" style={{ fontSize: fs(13) }} textAnchor="end">{v}</text>
          </g>
        ))}
        <path d={area} fill={`url(#otg-${uid})`} />
        {/* briefs 27/42: a single smooth warm-ink trace (no doubled under-stroke
            crustiness, never flat black day / crusty white night) */}
        <path d={trace} fill="none" stroke="var(--otg-trace)" strokeWidth={fs(2)} strokeLinejoin="round" strokeLinecap="round" />
        {ticks.map((nm) => (
          <g key={nm}>
            <line x1={xAt(nm)} x2={xAt(nm)} y1={H - PB} y2={H - PB + 6} stroke="var(--otg-ink)" strokeWidth="1" />
            <text x={xAt(nm)} y={H - PB + 12 + fs(13)} className="otg-tick" style={{ fontSize: fs(13) }} textAnchor="middle">{nm}</text>
          </g>
        ))}
        {hov && <line x1={xAt(hov[0])} x2={xAt(hov[0])} y1={PT} y2={H - PB} className="otg-cursor" />}
        <text x={(PL + W - PR) / 2} y={H - 8} className="otg-axis" style={{ fontSize: fs(13) }} textAnchor="middle">Wavelength (nm)</text>
        {/* compact: the full unit label outruns the plot height at constant-px
            type and clipped at both ends - the bare unit carries the meaning */}
        <text x={compact ? fs(9) : 20} y={(PT + H - PB) / 2} className="otg-axis" style={{ fontSize: fs(13) }} textAnchor="middle" transform={`rotate(-90 ${compact ? fs(9) : 20} ${(PT + H - PB) / 2})`}>{compact ? 'mW/m²/nm' : 'Intensity (mW/m²/nm)'}</text>
      </svg>
      <figcaption className="otg-cap">{caption}</figcaption>
    </figure>
  );
}

export default function OriginalTransmissionGraphs() {
  return (
    <div className="otg">
      {GRAPHS.map((g) => <Panel key={g.key} uid={g.key} series={LIVE_SPECTRA[g.key]} caption={g.caption} />)}
      <p className="otg-src">Measured with a Hopoocolor OHSP-350F spectroradiometer.</p>
    </div>
  );
}
