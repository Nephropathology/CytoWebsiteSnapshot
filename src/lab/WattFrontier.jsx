import React from 'react';
import { PANELS } from '../realdata.js';
import './WattFrontier.scss';

/* WattFrontier (lab mechanic, spec choreography, overnight 2026-07-07).

   REFERENT: the real price-power plane of the six-panel matrix. Every point is
   (price_eur, power_W) straight from realdata PANELS: Zero (299, 43) up to
   Pentaplex (1699, 506). Progress is a BUDGET sweeping 0 to 1699 euro; the
   family frontier (Zero, One, Duplex, Triplex, Pentaplex in price order) draws
   on behind the cursor, each model materialises the moment the budget reaches
   its price, and each fully crossed segment posts its true marginal cost per
   added watt (delta price / delta watts, computed at runtime). The readout
   fills a per-model euro-per-watt column as models unlock.

   What this exposes, honestly: the cheapest watts in the family sit at the
   Triplex (999/310), euro-per-watt ticks back UP at the Pentaplex (1699/506),
   and the One Plus sits OFF the frontier entirely; its 70 euro over the One
   buys the dimmer, not watts (101 W vs the One's 106 W). None of that is
   softened; the caveat that watts are wall draw, not light output, is stated
   in-render.

   Motion: a translating budget cursor, a clip-rect draw-on for the frontier
   polyline, and opacity fades keyed to budget. No rotation, no flash sources
   (thin 1px lines and small squares only). Pure function of progress: no
   clocks, no rAF, no CSS animation/transition; any p is a coherent still. */

const byPrice = [...PANELS].sort((a, b) => a.price_eur - b.price_eur);
const FRONTIER = byPrice.filter((m) => m.id !== 'one-plus');
const ONEPLUS = PANELS.find((m) => m.id === 'one-plus');
const ONE = PANELS.find((m) => m.id === 'one');
const FIRST = FRONTIER[0];
const LAST = FRONTIER[FRONTIER.length - 1];
const PMAX = LAST.price_eur; // 1699, the top of the real matrix

/* true marginal cost per added watt on each frontier stretch (runtime division) */
const SEGS = FRONTIER.slice(0, -1).map((a, i) => {
  const b = FRONTIER[i + 1];
  return { a, b, rate: (b.price_eur - a.price_eur) / (b.power_W - a.power_W) };
});

/* plot geometry */
const W = 640;
const H = 400;
const ML = 56;
const MR = 20;
const MT = 24;
const MB = 40;
const XMAX = 1800; // euro
const YMAX = 560; // watts
const xs = (v) => ML + (v / XMAX) * (W - ML - MR);
const ys = (v) => H - MB - (v / YMAX) * (H - MT - MB);
const X_TICKS = [0, 500, 1000, 1500];
const Y_TICKS = [0, 100, 200, 300, 400, 500];

/* per-point label offsets, chosen so nothing overlaps (unverified visually) */
const LBL = {
  zero: { dx: -8, dy: -20, anchor: 'end' },
  one: { dx: -8, dy: -22, anchor: 'end' },
  'one-plus': { dx: 10, dy: 12, anchor: 'start' },
  duplex: { dx: 8, dy: 16, anchor: 'start' },
  triplex: { dx: 8, dy: 16, anchor: 'start' },
  pentaplex: { dx: -10, dy: -6, anchor: 'end' },
};

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const mono11 = { fontFamily: 'var(--mono)', fontSize: '11px', fontVariantNumeric: 'tabular-nums' };
const ACCENT = 'var(--accent-vivid, #ff6a2c)';

export const meta = {
  name: 'WattFrontier',
  referent:
    'The real price-power plane of the six-panel matrix (price_eur vs power_W from realdata PANELS, Zero 299/43 to Pentaplex 1699/506). Progress is a budget sweeping 0 to 1699 euro; the frontier draws on behind it and each crossed stretch posts its true marginal euro per added watt, exposing honestly that the cheapest watts sit at the Triplex, that euro-per-watt ticks back up at the Pentaplex, and that the One Plus sits off the frontier because its 70 euro over the One buys the dimmer, not watts.',
  selfAssessment:
    'Every figure is a runtime division of the real matrix and the render states the wall-draw-not-light-output caveat; static-coherent at any p (ghost points, clipped polyline, budget-keyed fades), and nothing rotates or can flash. Unrendered doubts: my hand-placed label offsets near the One / One Plus pair and the Pentaplex corner may still collide at stage width, and saying in-render that the One Plus is off the frontier and Pentaplex euro-per-watt rises is honest but unflattering; flagging for WJR/Maurits rather than softening it.',
};

export default function WattFrontier({ progress = 0 }) {
  const p = clamp01(progress);
  const B = p * PMAX; // the budget, euro
  const cursorX = xs(B);

  /* live sentence: where the budget currently sits on the real curve */
  let live;
  if (B < FIRST.price_eur) {
    live = `Below €${FIRST.price_eur} nothing lights. The first ${FIRST.power_W} W arrive together with the ${FIRST.name}.`;
  } else {
    const seg = SEGS.find((s) => B >= s.a.price_eur && B < s.b.price_eur);
    live = seg
      ? `${seg.a.name} to ${seg.b.name}: each added watt on this stretch costs €${seg.rate.toFixed(2)}.`
      : `Top of the family: ${LAST.power_W} W at the wall for €${LAST.price_eur}.`;
  }

  const passed = (m) => B >= m.price_eur;
  const fadeIn = (m) => clamp01((B - m.price_eur) / 60); // gentle €60 fade, pure in p

  const notes = {
    triplex: 'cheapest watts in the family',
    pentaplex: '€/W ticks back up: full-body width costs',
    'one-plus': `the €${ONEPLUS.price_eur - ONE.price_eur} over the One is the dimmer`,
  };

  return (
    <div className="wfx">
      <div className="wfx-plot">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`Price against wall watts for the six CytoLED panels, with a budget cursor at ${Math.round(B)} euro. The frontier runs Zero, One, Duplex, Triplex, Pentaplex; the One Plus sits off it.`}
        >
          <defs>
            <clipPath id="wfx-clip">
              <rect x={ML} y="0" width={Math.max(0, cursorX - ML)} height={H} />
            </clipPath>
          </defs>

          {/* grid + axes, always present: coherent frame at any p */}
          {X_TICKS.map((t) => (
            <g key={`x${t}`}>
              <line x1={xs(t)} y1={MT} x2={xs(t)} y2={H - MB} stroke="var(--line)" strokeWidth="1" />
              <text x={xs(t)} y={H - MB + 16} textAnchor="middle" fill="var(--txt-dim)" style={mono11}>
                €{t}
              </text>
            </g>
          ))}
          {Y_TICKS.map((t) => (
            <g key={`y${t}`}>
              <line x1={ML} y1={ys(t)} x2={W - MR} y2={ys(t)} stroke="var(--line)" strokeWidth="1" />
              <text x={ML - 6} y={ys(t) + 4} textAnchor="end" fill="var(--txt-dim)" style={mono11}>
                {t}
              </text>
            </g>
          ))}
          <line x1={ML} y1={H - MB} x2={W - MR} y2={H - MB} stroke="var(--frame)" strokeWidth="1" />
          <line x1={ML} y1={MT} x2={ML} y2={H - MB} stroke="var(--frame)" strokeWidth="1" />
          <text x={W - MR} y={H - MB + 30} textAnchor="end" fill="var(--txt-dim)" style={mono11}>
            price €
          </text>
          <text x={ML} y={MT - 8} textAnchor="start" fill="var(--txt-dim)" style={mono11}>
            wall draw W
          </text>

          {/* the frontier polyline, drawn on by the budget clip */}
          <polyline
            points={FRONTIER.map((m) => `${xs(m.price_eur).toFixed(1)},${ys(m.power_W).toFixed(1)}`).join(' ')}
            fill="none"
            stroke={ACCENT}
            strokeWidth="1.5"
            clipPath="url(#wfx-clip)"
          />

          {/* marginal €/W posted on each stretch once the budget has crossed it */}
          {SEGS.map((s) => {
            const mx = (xs(s.a.price_eur) + xs(s.b.price_eur)) / 2;
            const my = (ys(s.a.power_W) + ys(s.b.power_W)) / 2;
            const cross = clamp01((B - s.a.price_eur) / (s.b.price_eur - s.a.price_eur));
            return (
              <text
                key={s.b.id}
                x={mx + 6}
                y={my + 14}
                textAnchor="start"
                fill="var(--txt-dim)"
                style={mono11}
                opacity={cross.toFixed(3)}
              >
                €{s.rate.toFixed(2)}/W
              </text>
            );
          })}

          {/* the six real points: ghosts until the budget reaches them */}
          {byPrice.map((m) => {
            const cx = xs(m.price_eur);
            const cy = ys(m.power_W);
            const off = LBL[m.id];
            const onFrontier = m.id !== 'one-plus';
            return (
              <g key={m.id}>
                <rect
                  x={cx - 3.5}
                  y={cy - 3.5}
                  width="7"
                  height="7"
                  fill="none"
                  stroke={onFrontier ? 'var(--frame)' : 'var(--txt-dim)'}
                  strokeWidth="1"
                  strokeDasharray={onFrontier ? undefined : '2 2'}
                />
                <rect
                  x={cx - 3.5}
                  y={cy - 3.5}
                  width="7"
                  height="7"
                  fill={onFrontier ? ACCENT : 'none'}
                  stroke={onFrontier ? 'none' : ACCENT}
                  strokeWidth={onFrontier ? undefined : '1'}
                  opacity={fadeIn(m).toFixed(3)}
                />
                <text
                  x={cx + off.dx}
                  y={cy + off.dy}
                  textAnchor={off.anchor}
                  fill={passed(m) ? 'var(--txt)' : 'var(--txt-dim)'}
                  style={mono11}
                  opacity={passed(m) ? 1 : 0.45}
                >
                  <tspan>{m.name}</tspan>
                  <tspan x={cx + off.dx} dy="12">
                    €{m.price_eur} · {m.power_W} W
                  </tspan>
                  {m.id === 'one-plus' && passed(m) ? (
                    <tspan x={cx + off.dx} dy="12">
                      dimmer, not watts
                    </tspan>
                  ) : null}
                </text>
              </g>
            );
          })}

          {/* the budget cursor: pure translate */}
          <line x1={cursorX} y1={MT} x2={cursorX} y2={H - MB} stroke={ACCENT} strokeWidth="1" />
          <text
            x={cursorX + (cursorX > W - 130 ? -6 : 6)}
            y={MT + 12}
            textAnchor={cursorX > W - 130 ? 'end' : 'start'}
            fill={ACCENT}
            style={mono11}
          >
            budget €{Math.round(B)}
          </text>
        </svg>
      </div>

      <div className="wfx-aside">
        <p className="wfx-live">{live}</p>
        <div className="wfx-rows">
          <span className="wfx-rh">Model</span>
          <span className="wfx-rh wfx-num">€</span>
          <span className="wfx-rh wfx-num">Wall W</span>
          <span className="wfx-rh wfx-num">€/W</span>
          {byPrice.map((m) => {
            const on = passed(m);
            return (
              <React.Fragment key={m.id}>
                <span className={`wfx-c${on ? '' : ' is-off'}`}>{m.name}</span>
                <span className={`wfx-c wfx-num${on ? '' : ' is-off'}`}>{on ? m.price_eur : ''}</span>
                <span className={`wfx-c wfx-num${on ? '' : ' is-off'}`}>{on ? m.power_W : ''}</span>
                <span className={`wfx-c wfx-num${on ? '' : ' is-off'}`}>
                  {on ? (m.price_eur / m.power_W).toFixed(2) : ''}
                </span>
                {on && notes[m.id] ? <span className="wfx-note">{notes[m.id]}</span> : null}
              </React.Fragment>
            );
          })}
        </div>
        <p className="wfx-src">
          €/W = price ÷ measured wall draw (electrical input, not light output). Every
          figure is a runtime division of the real spec matrix; no smoothing, nothing
          rounded beyond display.
        </p>
      </div>
    </div>
  );
}
