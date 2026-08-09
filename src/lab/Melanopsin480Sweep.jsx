import React, { useEffect, useRef, useState } from 'react';

/* Brief 17 STAR KEEPER (melanopsin-480, Maurits: "really, really excellent...
   just make it BEAUTIFUL"), ported from the anim-sandbox into the live glasses
   page where THE GATE graph used to sit. PURE function of progress (Lab / PinnedMech
   contract): no clocks, deterministic. (The ResizeObserver below is layout
   responsiveness, not animation - every frame is still pure in progress.)

   ONE concept: the melanopsin action spectrum peaks at 480 nm. A probe sweeps the
   spectrum (blue -> red -> IR) as you scroll; a WAKEFUL SIGNAL meter tracks the
   curve height under the probe. Only blue-green (~480 nm) drives it near full;
   orange/red/IR does essentially nothing. The response is painted true-colour as
   the probe passes, so the finished trace is one blue-green hump and a dead red tail.

   Curve = Govardovskii A1 visual-pigment nomogram at lambda-max 480 nm (the human
   melanopsin action-spectrum shape, Bailes & Lucas), the SAME fit the removed
   MelanopsinGate and the site's melanopsin science block use. Nothing fabricated.
   True-wavelength colour IS the datum, not decoration (same rule as the spectrum
   pieces): so 480 nm reads as its real blue-green.

   Maurits pass 2026-07-22, items 9+17: on phone the 960-wide landscape drawing
   rendered its annotations at 5-6px. Two AUTHORED layouts (the twilight-ladder
   pattern): the wide original, and a compact PORTRAIT (620x742) with ~2x
   annotation units, a stacked readout, and the wakeful-signal meter as a
   horizontal bar under the strip instead of a right-hand column. Rendered
   glyphs stay >=12px in a ~310px phone column. */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// Govardovskii A1 nomogram, lambda-max 480 nm (human melanopsin action-spectrum shape)
const LMAX = 480;
function nom(lam) {
  const x = LMAX / lam, A = 0.8795, B = 0.922, C = 1.104;
  const d = Math.exp(69.7 * (A - x)) + Math.exp(28 * (B - x)) + Math.exp(-14.9 * (C - x)) + 0.674;
  return Math.max(0, Math.min(1, 1 / d));
}

// standard visible wavelength -> rgb (same ramp the site charts use); >700 nm is NIR
function wl2rgb(wl) {
  let r = 0, g = 0, b = 0;
  if (wl >= 380 && wl < 440) { r = -(wl - 440) / 60; b = 1; }
  else if (wl < 490) { g = (wl - 440) / 50; b = 1; }
  else if (wl < 510) { g = 1; b = -(wl - 510) / 20; }
  else if (wl < 580) { r = (wl - 510) / 70; g = 1; }
  else if (wl < 645) { r = 1; g = -(wl - 645) / 65; }
  else if (wl <= 780) { r = 1; }
  return `rgb(${(r * 255) | 0},${(g * 255) | 0},${(b * 255) | 0})`;
}

const WMIN = 400, WMAX = 850;      // visible edge -> deep NIR (the panel's 850 nm emitter)
const NIR = 700;                    // past here: invisible infrared

const LAYOUTS = {
  wide: {
    VB_W: 960, VB_H: 500, X0: 70, X1: 812, PT: 108, PB: 372, SB: 384, SH: 20,
    meter: 'col', MX0: 856, MX1: 902,
    eyeY: 36, readY: 70,
    fEyebrow: 15, fPeak: 14, fRead: 15, fRegion: 14, fTick: 12.5, fAxis: 12.5, fMeter: 12, fPct: 14,
    ticks: [400, LMAX, 560, 660, NIR, WMAX],
  },
  compact: {
    /* glyph units sized so a ~292px phone column renders >=12px text
       (scale = 292/620 = 0.47 -> 26 units = 12.2px) */
    VB_W: 620, VB_H: 760, X0: 64, X1: 596, PT: 224, PB: 506, SB: 520, SH: 26,
    meter: 'bar', MB_Y: 660, MB_H: 38,
    eyeY: 48, readY: 102,
    fEyebrow: 28, fPeak: 26, fRead: 27, fRegion: 26, fTick: 26, fAxis: 26, fMeter: 26, fPct: 27,
    ticks: [400, LMAX, 660, WMAX],
  },
};

// static full-curve sample (2 nm)
const CURVE = [];
for (let w = WMIN; w <= WMAX + 0.001; w += 2) CURVE.push([w, nom(w)]);

function regionLabel(lam) {
  if (lam < 430) return 'VIOLET';
  if (lam < 470) return 'BLUE';
  if (lam < 500) return 'BLUE-GREEN';
  if (lam < 560) return 'GREEN';
  if (lam < 590) return 'YELLOW';
  if (lam < 640) return 'ORANGE-RED';
  if (lam <= NIR) return 'RED';
  return 'INFRARED';
}

export const meta = {
  name: 'Melanopsin480Sweep',
  referent:
    'The human melanopsin action spectrum (Govardovskii A1 nomogram, lambda-max 480 nm; Bailes & Lucas) swept by a scroll-driven probe: the wakeful-signal meter reads the curve height under the probe, near-full at 480 nm blue-green and near-zero across red/IR, with the response painted in true wavelength colour as the probe passes. Same fit as the site melanopsin block; nothing fabricated.',
  selfAssessment:
    'Pure in progress (probe wavelength linear in p; painted bars, measured overlay, meter all closed-form). Honest note: shares the melanopsin referent with the removed MelanopsinGate but is the better-rated telling (probe + live meter vs a closing shutter).',
};

export default function Melanopsin480Sweep({ progress = 0 }) {
  const boxRef = useRef(null);
  const [boxW, setBoxW] = useState(0);
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => setBoxW(el.getBoundingClientRect().width || 0);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const compact = boxW > 0 && boxW < 560;

  const L = compact ? LAYOUTS.compact : LAYOUTS.wide;
  /* v3 audit A4-1: at ~250px containers the compact 26-unit type rendered
     ~10.5px. The boost keeps every label >= ~12.5px RENDERED on the
     narrowest phones and is exactly 1 at the compact design width. */
  const boost = compact ? Math.min(1.35, Math.max(1, (12.5 * L.VB_W) / (26 * Math.max(boxW, 180)))) : 1;
  const F = (k) => L[k] * boost;
  const X = (w) => L.X0 + ((w - WMIN) / (WMAX - WMIN)) * (L.X1 - L.X0);
  const Y = (v) => L.PB - clamp01(v) * (L.PB - L.PT);
  const ghostD = CURVE.map((c, i) => `${i ? 'L' : 'M'}${X(c[0]).toFixed(1)} ${Y(c[1]).toFixed(1)}`).join(' ');

  const p = clamp01(Number(progress) || 0);
  const lam = WMIN + p * (WMAX - WMIN);      // probe wavelength, linear in scroll
  const sig = nom(lam);                       // wakeful signal = melanopsin sensitivity
  const px = X(lam);
  const isNir = lam > NIR;
  const probeCol = isNir ? 'var(--txt-dim)' : wl2rgb(lam);
  const uid = 'mel480';

  // brief 43: the painted response is a SMOOTH spectral gradient area under the
  // curve (WMIN..probe), not discrete coloured bars - no more bar-chart striping.
  const meas = CURVE.filter((c) => c[0] <= lam);
  meas.push([lam, sig]);
  const measD = meas.map((c, i) => `${i ? 'L' : 'M'}${X(c[0]).toFixed(1)} ${Y(c[1]).toFixed(1)}`).join(' ');
  const respArea = measD + ` L ${X(lam).toFixed(1)} ${L.PB} L ${X(WMIN).toFixed(1)} ${L.PB} Z`;
  const gradStops = [];
  for (let w = WMIN; w <= WMAX + 0.001; w += 12) {
    const nir = w > NIR;
    gradStops.push(
      <stop key={w} offset={((w - WMIN) / (WMAX - WMIN)).toFixed(4)}
        stopColor={nir ? '#8a8a96' : wl2rgb(w)} stopOpacity={nir ? 0.28 : 0.82} />
    );
  }

  const region = regionLabel(lam);
  const respWord = sig >= 0.5 ? 'WAKE' : sig >= 0.12 ? 'weak' : 'no response';
  const respCol = sig >= 0.5 ? probeCol : 'var(--txt-dim)';
  const meterTop = Y(sig);
  const pct = Math.round(sig * 100);

  return (
    <div ref={boxRef} style={{ inlineSize: '100%', display: 'flex', justifyContent: 'center' }}>
      <svg viewBox={`0 0 ${L.VB_W} ${L.VB_H}`} preserveAspectRatio="xMidYMid meet" role="img"
        aria-label={`A probe sweeps the spectrum; the wakeful signal peaks near 480 nm blue-green and is near zero in red and infrared. Probe at ${Math.round(lam)} nm, signal ${pct} percent.`}
        style={{ inlineSize: '100%', blockSize: 'auto', maxBlockSize: compact ? undefined : 'min(62svh, 34rem)', display: 'block', fontFamily: 'var(--mono)' }}>
        <defs>
          <radialGradient id={`${uid}-glow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={probeCol} stopOpacity="0.85" />
            <stop offset="1" stopColor={probeCol} stopOpacity="0" />
          </radialGradient>
          {/* brief 43: smooth true-wavelength gradient for the response area */}
          <linearGradient id={`${uid}-spec`} gradientUnits="userSpaceOnUse" x1={L.X0} y1="0" x2={L.X1} y2="0">
            {gradStops}
          </linearGradient>
        </defs>

        {/* eyebrow */}
        <text x={L.X0} y={L.eyeY} fontSize={F('fEyebrow')} letterSpacing="0.06em" style={{ fill: 'var(--accent-ink)' }}>MELANOPSIN SENSITIVITY</text>
        <text x={L.X1} y={compact ? L.eyeY + 30 : L.eyeY} textAnchor="end" fontSize={F('fPeak')} style={{ fill: 'var(--txt-dim)' }}>PEAK 480 nm</text>

        {/* live readout: one row wide, two stacked rows compact */}
        {compact ? (
          <>
            <text x={L.X0} y={L.readY + 34} fontSize={F('fRead')} style={{ fill: 'var(--txt)', fontVariantNumeric: 'tabular-nums' }}>
              probe {String(Math.round(lam)).padStart(3, ' ')} nm &middot; signal {pct}%
            </text>
            <text x={L.X0} y={L.readY + 72} fontSize={F('fRegion')} style={{ fill: respCol, letterSpacing: '0.04em' }}>
              {region} &middot; {respWord}
            </text>
          </>
        ) : (
          <>
            <text x={L.X0} y={L.readY} fontSize={F('fRead')} style={{ fill: 'var(--txt)', fontVariantNumeric: 'tabular-nums' }}>
              probe {String(Math.round(lam)).padStart(3, ' ')} nm
            </text>
            <text x={L.X0 + 168} y={L.readY} fontSize={F('fRead')} style={{ fill: respCol, fontVariantNumeric: 'tabular-nums' }}>
              signal {pct}%
            </text>
            <text x={L.X0 + 336} y={L.readY} fontSize={F('fRegion')} style={{ fill: respCol, letterSpacing: '0.04em' }}>
              {region} &middot; {respWord}
            </text>
          </>
        )}

        {/* plot frame + gridlines */}
        <rect x={L.X0} y={L.PT} width={L.X1 - L.X0} height={L.PB - L.PT} fill="none" style={{ stroke: 'var(--line)' }} strokeWidth="1" />
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <line x1={L.X0} y1={Y(v)} x2={L.X1} y2={Y(v)} style={{ stroke: 'var(--line)' }} strokeOpacity="0.7" strokeWidth="1" />
            <text x={L.X0 - 9} y={Y(v) + F('fAxis') * 0.36} textAnchor="end" fontSize={F('fAxis')} style={{ fill: 'var(--txt-dim)' }}>{v * 100}</text>
          </g>
        ))}

        {/* 480 nm peak anchor (always visible so the target is fixed) */}
        <line x1={X(LMAX)} y1={Y(1) - 6} x2={X(LMAX)} y2={L.SB} style={{ stroke: 'var(--txt-dim)' }} strokeOpacity="0.55" strokeWidth="1" strokeDasharray="3 4" />
        <text x={X(LMAX)} y={Y(1) - 12} textAnchor="middle" fontSize={F('fAxis')} style={{ fill: 'var(--txt-dim)' }}>480</text>

        {/* painted response (smooth true-colour gradient area up to the probe) */}
        <path d={respArea} fill={`url(#${uid}-spec)`} />

        {/* full curve ghost + measured solid overlay */}
        <path d={ghostD} fill="none" style={{ stroke: 'var(--txt-dim)' }} strokeOpacity="0.42" strokeWidth="1.25" strokeDasharray="2 4" />
        <path d={measD} fill="none" style={{ stroke: 'var(--accent)' }} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

        {/* the probe: vertical sweep line + glow + node at the curve intersection */}
        <line x1={px} y1={L.PT - 8} x2={px} y2={L.SB + L.SH} style={{ stroke: 'var(--txt)' }} strokeOpacity="0.55" strokeWidth="1" />
        <circle cx={px} cy={Y(sig)} r={10 + 46 * sig} fill={`url(#${uid}-glow)`} />
        <circle cx={px} cy={Y(sig)} r="6" fill={probeCol} stroke="var(--frame)" strokeWidth="1" />

        {/* spectrum strip = wavelength axis (true colours; NIR is a neutral 'invisible' zone) */}
        {CURVE.filter((_, i) => i % 3 === 0).map(([w]) => {
          const nir = w > NIR;
          return <rect key={w} x={X(w)} y={L.SB} width={X(w + 6) - X(w) + 0.6} height={L.SH}
            fill={nir ? 'var(--txt-dim)' : wl2rgb(w)} opacity={nir ? 0.2 : 0.82} />;
        })}
        <rect x={L.X0} y={L.SB} width={L.X1 - L.X0} height={L.SH} fill="none" style={{ stroke: 'var(--line)' }} strokeWidth="1" />
        {L.ticks.map((w) => (
          <g key={w}>
            <line x1={X(w)} y1={L.SB + L.SH} x2={X(w)} y2={L.SB + L.SH + 6} style={{ stroke: 'var(--frame)' }} strokeWidth="1" />
            <text x={X(w)} y={L.SB + L.SH + 8 + L.fTick} textAnchor="middle" fontSize={F('fTick')}
              style={{ fill: w === LMAX ? 'var(--accent-ink)' : 'var(--txt-dim)', fontVariantNumeric: 'tabular-nums' }}>{w}</text>
          </g>
        ))}
        <text x={(L.X0 + L.X1) / 2} y={L.SB + L.SH + 8 + L.fTick * 2.4} textAnchor="middle" fontSize={F('fTick')} style={{ fill: 'var(--txt-dim)' }}>Wavelength &middot; nm</text>

        {/* WAKEFUL SIGNAL meter: right-hand thermometer (wide) or a horizontal
            bar under the strip (compact) */}
        {L.meter === 'col' ? (
          <>
            <text x={(L.MX0 + L.MX1) / 2} y={L.PT - 30} textAnchor="middle" fontSize={F('fMeter')} style={{ fill: 'var(--accent-ink)' }}>WAKEFUL</text>
            <text x={(L.MX0 + L.MX1) / 2} y={L.PT - 16} textAnchor="middle" fontSize={F('fMeter')} style={{ fill: 'var(--accent-ink)' }}>SIGNAL</text>
            <rect x={L.MX0} y={L.PT} width={L.MX1 - L.MX0} height={L.PB - L.PT} fill="none" style={{ stroke: 'var(--frame)' }} strokeWidth="1" />
            <rect x={L.MX0 + 3} y={meterTop} width={L.MX1 - L.MX0 - 6} height={L.PB - meterTop}
              fill={probeCol} opacity={isNir ? 0.25 : 0.9} />
            <circle cx={(L.MX0 + L.MX1) / 2} cy={meterTop} r={4 + 20 * sig} fill={`url(#${uid}-glow)`} />
            <text x={(L.MX0 + L.MX1) / 2} y={L.PB + 20} textAnchor="middle" fontSize={F('fPct')}
              style={{ fill: respCol, fontVariantNumeric: 'tabular-nums' }}>{pct}%</text>
          </>
        ) : (
          <>
            <text x={L.X0} y={L.MB_Y - 14} fontSize={F('fMeter')} letterSpacing="0.06em" style={{ fill: 'var(--accent-ink)' }}>WAKEFUL SIGNAL</text>
            <rect x={L.X0} y={L.MB_Y} width={L.X1 - L.X0} height={L.MB_H} fill="none" style={{ stroke: 'var(--frame)' }} strokeWidth="1" />
            <rect x={L.X0 + 3} y={L.MB_Y + 3} width={Math.max(0, (L.X1 - L.X0 - 6) * sig)} height={L.MB_H - 6}
              fill={probeCol} opacity={isNir ? 0.25 : 0.9} />
            <circle cx={L.X0 + 3 + (L.X1 - L.X0 - 6) * sig} cy={L.MB_Y + L.MB_H / 2} r={4 + 14 * sig} fill={`url(#${uid}-glow)`} />
            <text x={L.X1} y={L.MB_Y - 14} textAnchor="end" fontSize={F('fPct')}
              style={{ fill: respCol, fontVariantNumeric: 'tabular-nums' }}>{pct}%</text>
          </>
        )}
      </svg>
    </div>
  );
}
