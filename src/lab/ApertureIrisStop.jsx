import React from 'react';
import { IRRADIANCE } from '../realdata.js';

/* ApertureIrisStop (lab contract, see src/pages/Lab.jsx):
   An eight-blade iris diaphragm opens with progress. The REAL referent is the
   One Plus dimmer - the only true intensity stop in the panel family (every
   other model runs full power). Its four real levels (30/50/70/100%) are
   drawn as stop rings whose AREA is proportional to the level (radius =
   R * sqrt(level/100), a presentation choice, stated in-render); as the iris
   opens past each ring, the readout snaps to that stop's MEASURED irradiance
   at 10 cm (Sanwa LP1, IRRADIANCE['one-plus'].dimmer, realdata.js).

   Changes from the source demo, for contract compliance and honesty:
   - the demo rotated the blade ring while opening (rot = (1-open)*0.42);
     that is a rotation sweep, so the blade orientation is now FIXED and the
     vertices move purely radially (scale),
   - the demo's dose readout (open^2 * 51.9) was an invented formula; it is
     replaced by the actual measured dimmer-table values,
   - the demo's fake continuous "beam angle 30->60 deg" readout is dropped
     (the One Plus beam is a fixed 30 degrees; no such coupling exists),
   - the 0.1 Hz bloom breath is removed (no clocks; pure in progress).

   Motion channels: scale (aperture polygon + bloom), translate (blade tails
   retracting), opacity (bloom, ring relights). No rotation, nothing flashes:
   the only luminance change is the warm field growing behind a 20 s scrub. */

export const meta = {
  name: 'ApertureIrisStop',
  referent:
    'The One Plus dimmer as a physical aperture stop - the only intensity control in the CytoLED panel family. Four real stops (30/50/70/100%) drawn as rings with area proportional to level; each stop\'s readout is the MEASURED irradiance at 10 cm (Sanwa LP1, realdata.js IRRADIANCE one-plus dimmer table: 660 nm = 3.54 / 15.18 / 26.99 / 42.18 mW/cm2).',
  selfAssessment:
    'The demo\'s rotating blade ring, invented dose formula and fake beam-angle readout are all gone; what remains is pure in progress and every number shown is a measured table value. Doubts: the continuously opening iris between four discrete stops is metaphor (the real dimmer snaps between levels, it does not glide), equating ring AREA with output fraction is presentation rather than measurement (stated in-render), and an octagonal iris plus circular stop rings bends the all-square style law - justified here because a diaphragm and lens stops ARE that geometry.',
};

/* ---------- real data (module scope, static) ---------- */

const DIMMER = IRRADIANCE.models['one-plus'].dimmer;
const LEVELS = [30, 50, 70, 100];
const STOPS = LEVELS.map((lv) => {
  const row = DIMMER[String(lv)].find((r) => r[0] === 10); // measured at 10 cm
  return { level: lv, r660: row[1], r850: row[2], ringFrac: Math.sqrt(lv / 100) };
});

/* ---------- geometry ---------- */

const VB_W = 440;
const VB_H = 430;
const CX = 220;
const CY = 235;
const MAXR = 150; // aperture radius at the 100% stop
const N = 8; // blades
const ROT = Math.PI / 8; // FIXED blade orientation (flat top edge), never animated

const clamp01 = (v) => Math.max(0, Math.min(1, v));

const ARIA =
  'An eight-blade iris diaphragm opens over four marked stop rings, the real One Plus dimmer levels of 30, 50, 70 and 100 percent; the readout shows the measured irradiance at ten centimeters for the stop currently reached.';

export default function ApertureIrisStop({ progress = 0 }) {
  const p = clamp01(Number(progress) || 0);
  const r = p * MAXR;

  /* aperture polygon: vertices move radially only (scale; no rotation) */
  const step = (Math.PI * 2) / N;
  const verts = [];
  for (let i = 0; i < N; i += 1) {
    const a = i * step + ROT;
    verts.push({ x: CX + r * Math.cos(a), y: CY + r * Math.sin(a), a });
  }
  const pts = verts.map((v) => `${v.x.toFixed(2)},${v.y.toFixed(2)}`).join(' ');

  /* blade tails: tangential 1px lines that retract (translate) as it opens */
  const tailLen = 65 * (1 - p) + 10;

  /* which real stop has the iris opened past? */
  const reached = STOPS.filter((s) => r >= s.ringFrac * MAXR - 0.5);
  const cur = reached.length ? reached[reached.length - 1] : null;

  const bloomHalf = r * 0.62 * 1.4;
  const bloomOp = 0.35 + 0.55 * p;

  return (
    <div
      style={{
        inlineSize: '100%',
        maxInlineSize: '30rem',
        marginInline: 'auto',
        paddingInline: 'var(--cds-spacing-03)',
      }}
    >
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        role="img"
        aria-label={ARIA}
        style={{ display: 'block', inlineSize: '100%', blockSize: 'auto', fontFamily: 'var(--mono)' }}
      >
        <defs>
          {/* warm depth behind the diaphragm: orange family only */}
          <radialGradient id="aisWarm" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#fff3e2" />
            <stop offset="30%" stopColor="#ffc58a" />
            <stop offset="66%" stopColor="#ff8a3c" />
            <stop offset="100%" stopColor="#ff6a2c" />
          </radialGradient>
          <radialGradient id="aisBloom" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
            <stop offset="45%" stopColor="rgba(255,224,190,0.5)" />
            <stop offset="100%" stopColor="rgba(255,224,190,0)" />
          </radialGradient>
        </defs>

        {/* closed diaphragm field */}
        <rect x={40} y={55} width={360} height={360} fill="var(--surface)" stroke="var(--frame)" strokeWidth={1} />

        {/* warm light admitted through the aperture polygon */}
        {r > 0.5 && <polygon points={pts} fill="url(#aisWarm)" />}

        {/* bloom inside the opening (glow only, static per frame) */}
        {r > 2 && (
          <rect
            x={CX - bloomHalf}
            y={CY - bloomHalf}
            width={bloomHalf * 2}
            height={bloomHalf * 2}
            fill="url(#aisBloom)"
            opacity={bloomOp.toFixed(3)}
          />
        )}

        {/* blade tails: retract as the iris opens; orientation fixed */}
        <g stroke="var(--txt-dim)" strokeWidth={1} opacity={0.7}>
          {verts.map((v) => {
            const ta = v.a + Math.PI / 2;
            const ex = v.x + tailLen * Math.cos(ta);
            const ey = v.y + tailLen * Math.sin(ta);
            return (
              <line
                key={v.a}
                x1={v.x.toFixed(2)}
                y1={v.y.toFixed(2)}
                x2={ex.toFixed(2)}
                y2={ey.toFixed(2)}
              />
            );
          })}
        </g>

        {/* hard aperture edge */}
        {r > 0.5 && <polygon points={pts} fill="none" stroke="var(--orange)" strokeWidth={1.5} />}

        {/* the four REAL dimmer stops as rings; relit once the iris opens past them */}
        {STOPS.map((s) => {
          const rr = s.ringFrac * MAXR;
          const hit = r >= rr - 0.5;
          return (
            <g key={s.level}>
              <circle
                cx={CX}
                cy={CY}
                r={rr}
                fill="none"
                stroke={hit ? 'var(--orange)' : 'var(--frame)'}
                strokeWidth={1}
                strokeDasharray="2 4"
                opacity={hit ? 0.9 : 0.55}
              />
              <rect x={CX - 2} y={CY - rr - 2} width={4} height={4} fill={hit ? 'var(--orange)' : 'var(--frame)'} />
              <text
                x={CX + 8}
                y={CY - rr + 4}
                fontSize={10}
                fill={hit ? 'var(--txt)' : 'var(--txt-dim)'}
                stroke="var(--bg)"
                strokeWidth={3}
                paintOrder="stroke"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {s.level}%
              </text>
            </g>
          );
        })}

        {/* readouts: current stop + its MEASURED irradiance */}
        <text x={16} y={22} fontSize={9} fill="var(--txt-dim)" style={{ letterSpacing: '0.12em' }}>
          STOP
        </text>
        <text x={16} y={42} fontSize={18} fill="var(--txt)" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {cur ? `${cur.level}%` : '--'}
        </text>
        <text x={16} y={58} fontSize={10} fill="var(--txt-dim)" style={{ fontVariantNumeric: 'tabular-nums' }}>
          aperture area {Math.round(p * p * 100)}% of full
        </text>
        <text x={VB_W - 16} y={26} fontSize={12} fill={cur ? 'var(--txt)' : 'var(--txt-dim)'} textAnchor="end" style={{ fontVariantNumeric: 'tabular-nums' }}>
          660 nm {cur ? cur.r660.toFixed(2) : '--'} mW/cm²
        </text>
        <text x={VB_W - 16} y={44} fontSize={12} fill={cur ? 'var(--txt)' : 'var(--txt-dim)'} textAnchor="end" style={{ fontVariantNumeric: 'tabular-nums' }}>
          850 nm {cur ? cur.r850.toFixed(2) : '--'} mW/cm²
        </text>
        <text x={VB_W - 16} y={60} fontSize={9} fill="var(--txt-dim)" textAnchor="end">
          measured · 10 cm · Sanwa LP1
        </text>

        {/* honesty caption */}
        <text x={16} y={VB_H - 8} fontSize={9} fill="var(--txt-dim)" opacity={0.9}>
          stop rings: area ∝ dimmer level (presentation); One Plus is the only dimmable panel
        </text>
      </svg>
    </div>
  );
}
