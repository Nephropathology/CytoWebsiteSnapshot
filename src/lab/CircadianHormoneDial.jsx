import React from 'react';
import { DAY_STEPS } from '../realdata.js';

/* CircadianHormoneDial (lab contract, see src/pages/Lab.jsx):
   The SCN 24-hour body clock as a polar dial. Two rhythm curves are plotted
   radially - cortisol (day hormone, orange, typical peak ~08:00) and
   melatonin (night hormone, purple family, typical peak ~03:00) - and one
   day, starting at dawn 06:00, draws itself around the dial as progress runs
   0..1. Hours already passed relight; the four REAL times of the CytoLED day
   (realdata DAY_STEPS: 07:30 daylight, 13:00 midday, 20:30 panel session,
   22:30 glasses on) sit on the rim and relight as the day reaches them.

   Changes from the source demo, for contract compliance and honesty:
   - the demo's center-to-rim sweep hand and elapsed wedge are REMOVED: a
     rotating radius is a rotation sweep, which the motion law forbids. The
     current time is carried instead by the draw-on frontier of the two
     curves, two small translating tip squares, and the large center readout,
   - the demo's "cortisol 84%" style readout faked precision from a modeled
     curve; it now names the dominant hormone only,
   - the hormone curves are wrapped Gaussians with typical phase, NOT a
     measured series (realdata has none), so they are labeled ILLUSTRATIVE
     in-render; the real, non-illustrative content is the DAY_STEPS times,
   - the 0.1 Hz tip glow breath is removed (no clocks; pure in progress).

   Motion channels: draw-on (curve reveal), translate (curve tips), opacity
   (tick and marker relights). No rotation sweeps, nothing flashes. */

export const meta = {
  name: 'CircadianHormoneDial',
  referent:
    'The SCN 24-hour clock carrying the REAL CytoLED day (realdata DAY_STEPS: daylight 07:30, midday 13:00, panel session 20:30, glasses on 22:30) against typical cortisol (peak ~08:00, orange/day) and melatonin (peak ~03:00, purple/night) phase. The rhythm curves are ILLUSTRATIVE shapes labeled so in-render; the times, the day/night arcs and the product truths are real.',
  selfAssessment:
    'The demo\'s sweep hand and elapsed wedge were rotation sweeps, so they are gone - the day is told by curve draw-on, translating tips and the center clock instead - and the modeled hormone Gaussians are explicitly labeled illustrative since realdata has no measured hormone series. Doubts: without a hand the dial reads more polar-chart than clock and the two small tips may under-signal "now" despite the 40px center time; and the draw-on frontier still ADVANCES around the dial, which a strict reader could call rotation of the reveal even though no drawn element rotates - flagged for the verifier.',
};

/* ---------- constants and static scaffold (module scope) ---------- */

const R_IN = 70;
const R_OUT = 250;
const VB = 320; // viewBox is -320..320 both axes

const ORANGE = '#ff6a2c';
const LAVENDER = '#b9a8ff';
const NIGHTARC = '#7a52ff';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const hourAngle = (h) => (h / 24) * Math.PI * 2 - Math.PI / 2; // 00:00 top, clockwise
const px = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
const pad2 = (n) => String(n).padStart(2, '0');

/* typical-phase rhythm shapes (wrapped gaussians, normalised 0..1).
   ILLUSTRATIVE: standard phase (cortisol ~08:00, melatonin ~03:00), not a
   measured series - stated in the render caption. */
function wrapG(h, mu, sd) {
  let d = Math.abs(h - mu);
  d = Math.min(d, 24 - d);
  return Math.exp(-(d * d) / (2 * sd * sd));
}
const cortisol = (h) => 0.12 + 0.88 * wrapG(h, 8, 3.1);
const melatonin = (h) => 0.06 + 0.94 * wrapG(h, 3, 3.0);

function curvePath(f, fromH, toH) {
  let d = '';
  const steps = Math.max(2, Math.round((toH - fromH) * 6));
  for (let i = 0; i <= steps; i += 1) {
    const h = fromH + ((toH - fromH) * i) / steps;
    const r = R_IN + f(((h % 24) + 24) % 24) * (R_OUT - R_IN - 8);
    const [x, y] = px(r, hourAngle(h));
    d += `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)} `;
  }
  return d;
}

function arcPath(h0, h1, r) {
  const a0 = hourAngle(h0);
  const a1 = hourAngle(h1);
  const [x0, y0] = px(r, a0);
  const [x1, y1] = px(r, a1);
  const large = (h1 - h0) % 24 > 12 ? 1 : 0;
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

const CORT_FULL = curvePath(cortisol, 0, 24);
const MEL_FULL = curvePath(melatonin, 0, 24);
const DAY_ARC = arcPath(6, 18, R_OUT + 14); // 06-18 orange
const NIGHT_ARC = arcPath(18, 30, R_OUT + 14); // 18-06 purple

const TICKS = [];
for (let h = 0; h < 24; h += 1) {
  const a = hourAngle(h);
  const major = h % 3 === 0;
  const [x1, y1] = px(R_OUT, a);
  const [x2, y2] = px(R_OUT - (major ? 16 : 8), a);
  const num = major ? px(R_OUT - 34, a) : null;
  TICKS.push({ h, major, x1, y1, x2, y2, num });
}

/* the REAL CytoLED day from realdata (times verbatim; labels are faithful
   compressions of each step's heading) */
const MARKER_LABELS = ['daylight', 'midday', 'panel session', 'glasses on'];
const MARKERS = DAY_STEPS.map((s, i) => {
  const [hh, mm] = s.time.split(':').map(Number);
  const h = hh + mm / 60;
  const a = hourAngle(h);
  const [sx, sy] = px(R_OUT + 14, a); // square sits on the day/night arc
  const [lx, ly] = px(R_OUT + 30, a);
  const anchor = lx > 60 ? 'start' : lx < -60 ? 'end' : 'middle';
  // panel session is warm 660/850 light (orange family); glasses are the night product
  const hue = i === 3 ? LAVENDER : ORANGE;
  return { h, time: s.time, label: MARKER_LABELS[i], sx, sy, lx, ly, anchor, hue };
});

const ARIA =
  'A 24-hour circadian dial: cortisol and melatonin rhythm curves drawn radially, one day drawing itself on from 6 in the morning, with the real CytoLED day marked at 07:30 daylight, 13:00 midday, 20:30 panel session and 22:30 glasses on.';

export default function CircadianHormoneDial({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const hour = 6 + p * 24; // one day starting at dawn 06:00
  const hMod = ((hour % 24) + 24) % 24;
  const elapsed = hour - 6;
  const day = hMod >= 6 && hMod < 18;

  const c = cortisol(hMod);
  const m = melatonin(hMod);
  const hh = Math.floor(hMod);
  const mm = Math.floor((hMod - hh) * 60);

  /* draw-on reveal of both curves from 06:00 to now */
  const showBright = hour > 6.05;
  const cortD = showBright ? curvePath(cortisol, 6, hour) : '';
  const melD = showBright ? curvePath(melatonin, 6, hour) : '';

  /* translating tips at the reveal frontier */
  const aNow = hourAngle(hMod);
  const [cx, cy] = px(R_IN + c * (R_OUT - R_IN - 8), aNow);
  const [mx, my] = px(R_IN + m * (R_OUT - R_IN - 8), aNow);

  return (
    <div
      style={{
        inlineSize: '100%',
        maxInlineSize: '34rem',
        marginInline: 'auto',
        paddingInline: 'var(--cds-spacing-03)',
      }}
    >
      <svg
        viewBox={`-${VB} -${VB} ${VB * 2} ${VB * 2}`}
        role="img"
        aria-label={ARIA}
        style={{ display: 'block', inlineSize: '100%', blockSize: 'auto', fontFamily: 'var(--mono)' }}
      >
        {/* day / night rim arcs (static truth: 06-18 day, 18-06 night) */}
        <path d={DAY_ARC} fill="none" stroke={ORANGE} strokeWidth={3} strokeOpacity={0.9} />
        <path d={NIGHT_ARC} fill="none" stroke={NIGHTARC} strokeWidth={3} strokeOpacity={0.9} />

        {/* radial reference circles */}
        {[R_IN, (R_IN + R_OUT) / 2, R_OUT].map((r) => (
          <circle key={r} cx={0} cy={0} r={r} fill="none" stroke="var(--frame)" strokeWidth={1} opacity={0.6} />
        ))}

        {/* hour ticks; passed hours relight in the arc hue of their half */}
        {TICKS.map((tk) => {
          const lit = (tk.h - 6 + 24) % 24 <= elapsed;
          const hue = tk.h >= 6 && tk.h < 18 ? ORANGE : NIGHTARC;
          return (
            <g key={tk.h}>
              <line
                x1={tk.x1.toFixed(2)}
                y1={tk.y1.toFixed(2)}
                x2={tk.x2.toFixed(2)}
                y2={tk.y2.toFixed(2)}
                stroke={lit ? hue : 'var(--frame)'}
                strokeWidth={tk.major ? 1.5 : 1}
                opacity={lit ? 0.9 : 0.6}
              />
              {tk.num && (
                <text
                  x={tk.num[0].toFixed(2)}
                  y={(tk.num[1] + 4).toFixed(2)}
                  fontSize={12}
                  textAnchor="middle"
                  fill={lit ? 'var(--txt)' : 'var(--txt-dim)'}
                  opacity={lit ? 0.95 : 0.7}
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {pad2(tk.h)}
                </text>
              )}
            </g>
          );
        })}

        {/* full curves, dim (the whole day's shape is always readable) */}
        <path d={CORT_FULL} fill="none" stroke={ORANGE} strokeWidth={2} strokeOpacity={0.2} />
        <path d={MEL_FULL} fill="none" stroke={LAVENDER} strokeWidth={2} strokeOpacity={0.2} />

        {/* elapsed reveal, draw-on from 06:00 to now */}
        {showBright && <path d={cortD} fill="none" stroke={ORANGE} strokeWidth={2.8} />}
        {showBright && <path d={melD} fill="none" stroke={LAVENDER} strokeWidth={2.8} />}

        {/* translating tip squares carry "now" (no hand: a rotating radius is a rotation sweep) */}
        <rect x={(cx - 3).toFixed(2)} y={(cy - 3).toFixed(2)} width={6} height={6} fill={ORANGE} />
        <rect x={(mx - 3).toFixed(2)} y={(my - 3).toFixed(2)} width={6} height={6} fill={LAVENDER} />

        {/* the REAL CytoLED day markers (realdata DAY_STEPS), relit when reached */}
        {MARKERS.map((mk) => {
          const hit = hour >= mk.h;
          return (
            <g key={mk.time}>
              <rect
                x={(mk.sx - 3.5).toFixed(2)}
                y={(mk.sy - 3.5).toFixed(2)}
                width={7}
                height={7}
                fill={hit ? mk.hue : 'var(--frame)'}
              />
              <text
                x={mk.lx.toFixed(2)}
                y={(mk.ly + 3).toFixed(2)}
                fontSize={11}
                textAnchor={mk.anchor}
                fill={hit ? 'var(--txt)' : 'var(--txt-dim)'}
                opacity={hit ? 1 : 0.7}
              >
                {mk.label}
              </text>
              <text
                x={mk.lx.toFixed(2)}
                y={(mk.ly + 16).toFixed(2)}
                fontSize={9}
                textAnchor={mk.anchor}
                fill="var(--txt-dim)"
                opacity={hit ? 0.9 : 0.6}
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {mk.time}
              </text>
            </g>
          );
        })}

        {/* center readout: the clock itself */}
        <text
          x={0}
          y={-4}
          fontSize={40}
          textAnchor="middle"
          fill="var(--txt)"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {pad2(hh)}:{pad2(mm)}
        </text>
        <text x={0} y={20} fontSize={13} textAnchor="middle" fill={day ? ORANGE : LAVENDER} style={{ letterSpacing: '0.1em' }}>
          {day ? 'DAY · RECOVER' : 'NIGHT · PROTECT'}
        </text>
        <text x={0} y={40} fontSize={11} textAnchor="middle" fill="var(--txt-dim)">
          {c > m ? 'cortisol' : 'melatonin'} dominant
        </text>

        {/* legend */}
        <rect x={-VB + 8} y={-VB + 10} width={8} height={8} fill={ORANGE} />
        <text x={-VB + 22} y={-VB + 18} fontSize={11} fill="var(--txt-dim)">cortisol</text>
        <rect x={-VB + 8} y={-VB + 28} width={8} height={8} fill={LAVENDER} />
        <text x={-VB + 22} y={-VB + 36} fontSize={11} fill="var(--txt-dim)">melatonin</text>

        {/* honesty captions */}
        <text x={0} y={VB - 22} fontSize={10} textAnchor="middle" fill="var(--txt-dim)">
          curves = typical circadian phase (cortisol peak ~08:00, melatonin ~03:00) : illustrative, not measured
        </text>
        <text x={0} y={VB - 8} fontSize={10} textAnchor="middle" fill="var(--txt-dim)">
          marked times = the real CytoLED day (realdata DAY_STEPS)
        </text>
      </svg>
    </div>
  );
}
