import React from 'react';
import { PANELS } from '../realdata.js';
import './MultiplexArithmetic.scss';

/* MultiplexArithmetic (lab mechanic, spec choreography, overnight 2026-07-07).

   REFERENT: the family nomenclature is literal head arithmetic. Duplex, Triplex
   and Pentaplex are 2, 3 and 5 of the One's 70-LED head (du = 2, tri = 3,
   penta = 5); the Zero is half of one. Every LED count in the real spec matrix
   multiplies exactly: 35 / 70 / 70 / 140 / 210 / 350 = 0.5 / 1 / 1 / 2 / 3 / 5
   heads. Measured wall watts honestly do NOT multiply exactly (Duplex 200 W,
   not 2 x 106 = 212), and this mechanic's whole point is to stamp the family
   together head by head and let the ledger admit each deficit.

   Progress 0..1 = six equal phases, Zero to Pentaplex. Within a phase, unit
   head tiles stamp into dashed slots one by one (opacity + a small translateY,
   nothing else); the LED counter ticks in whole heads (70 at a time, 35 for
   the Zero's half head) because that is how LEDs actually arrive in this
   family; the "if watts scaled with heads" line counts n x 106 W alongside;
   in the last 15% of the phase the MEASURED wall wattage stamps in and the
   delta against the linear multiple is admitted. Completed models lock into
   the ledger below with their Latin prefix picked out (Du / Tri / Penta).

   Every number is PANELS data or declared arithmetic on it (the x106 column
   is arithmetic, labeled as such in-render, never presented as a measurement).
   Deliberately NOT LEDIgnition: no per-LED dots, no dies, no wiring order;
   the unit here is the whole head, and the subject is the multiplication.

   Pure function of progress: no clocks, no rAF, no CSS animation/transition;
   any progress value renders a coherent still. */

const ONE = PANELS.find((m) => m.id === 'one');
const HEAD_LEDS = ONE.leds; // 70, the unit head, real
const ONE_W = ONE.power_W; // 106 W, the unit wall draw, real

/* Latin multiplicative prefixes, literal in the product names */
const PREFIX = { duplex: 'Du', triplex: 'Tri', pentaplex: 'Penta' };

const MODELS = PANELS.map((m) => {
  const heads = m.leds / HEAD_LEDS; // 0.5, 1, 1, 2, 3, 5 - exact, from real LED counts
  return {
    ...m,
    heads,
    tiles: Math.ceil(heads),
    expectedW: Math.round(heads * ONE_W), // declared arithmetic, not a measurement
    deltaW: m.power_W - Math.round(heads * ONE_W),
  };
});

const STAMP = 0.85; // fraction of each phase spent stamping heads; the rest reveals measured W
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (x) => x * x * (3 - 2 * x);
const headsLabel = (h) => (h === 0.5 ? '½' : String(h));
const signed = (n) => (n > 0 ? `+${n}` : String(n));

function ModelName({ m }) {
  const pre = PREFIX[m.id];
  if (!pre) return <>{m.name}</>;
  return (
    <>
      <em className="mxa-pre">{pre}</em>
      {m.name.slice(pre.length)}
    </>
  );
}

export const meta = {
  name: 'MultiplexArithmetic',
  referent:
    'The family nomenclature as literal head arithmetic: Duplex, Triplex, Pentaplex are 2, 3, 5 of the One’s 70-LED head (du/tri/penta), and the Zero carries exactly half a head’s worth of LEDs on its own smaller 60-degree head. Real LED counts multiply exactly (35/70/70/140/210/350, realdata PANELS) while measured wall watts honestly land under the multiple (Duplex 200 W, not 2 x 106 = 212; Pentaplex 506, not 530). Progress stamps the six models together head by head and the ledger admits each deficit.',
  selfAssessment:
    'Pure in progress by construction (phase windows + smoothstep, no clocks) and every numeral is PANELS data or arithmetic declared as such in-render; the LED counter ticks in whole heads because that is physically how this family adds LEDs. Unrendered doubts: six phases of text-heavy ledger may be dense for a lab stage, the half-height Zero tile could read as a glitch rather than the fact it is, and rows locking exactly at each 1/6 boundary may feel metronomic on a hand scrub.',
};

export default function MultiplexArithmetic({ progress = 0 }) {
  const p = clamp01(progress);
  const s = p * MODELS.length;
  const idx = Math.min(MODELS.length - 1, Math.floor(s));
  const q = clamp01(s - idx); // p = 1 lands on Pentaplex with q = 1
  const m = MODELS[idx];

  const win = STAMP / m.tiles;
  const tileProg = (k) => smooth(clamp01((q - k * win) / win));
  const landedTiles = Math.min(m.tiles, Math.floor(q / win + 1e-9));
  const headsDone = Math.min(landedTiles, m.heads); // the Zero's single tile is half a head
  const ledsNow = Math.round(headsDone * HEAD_LEDS); // ticks 0, 70, 140... (0, 35 for Zero)
  const expNow = Math.round(headsDone * ONE_W);
  const reveal = smooth(clamp01((q - STAMP) / (1 - STAMP)));

  return (
    <div className="mxa">
      <div
        className="mxa-stage"
        role="img"
        aria-label={`${m.name}: ${headsLabel(m.heads)} heads of ${HEAD_LEDS} LEDs stamping together, ${ledsNow} LEDs so far; measured wall draw ${m.power_W} watts against a linear ${m.expectedW} watts.`}
      >
        <div className="mxa-stamps" aria-hidden="true">
          {Array.from({ length: m.tiles }).map((_, k) => {
            const half = m.heads - k < 1; // the Zero's lone half head
            const tp = tileProg(k);
            return (
              <div key={k} className={`mxa-slot${half ? ' is-half' : ''}`}>
                <div
                  className="mxa-tileface"
                  style={{ opacity: tp, transform: `translateY(${(-14 * (1 - tp)).toFixed(1)}px)` }}
                >
                  <b>{half ? HEAD_LEDS / 2 : HEAD_LEDS}</b>
                  <span>LED</span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mxa-mathcol" aria-hidden="true">
          <p className="mxa-eyebrow">One head, multiplied &middot; {idx + 1} / {MODELS.length}</p>
          <p className="mxa-model"><ModelName m={m} /></p>
          <p className="mxa-math">
            {headsLabel(m.heads)} &times; {HEAD_LEDS} LED = <b>{ledsNow}</b>
          </p>
          <p className="mxa-exp">if watts scaled with heads: {expNow} W</p>
          <p
            className="mxa-meas"
            style={{ opacity: reveal, transform: `translateY(${(6 * (1 - reveal)).toFixed(1)}px)` }}
          >
            measured at the wall <b>{m.power_W} W</b>
            <span>
              {m.deltaW === 0
                ? 'defines the unit'
                : `${signed(m.deltaW)} W vs ${m.expectedW} W linear`}
            </span>
          </p>
        </div>
      </div>

      <div className="mxa-ledger">
        <span className="mxa-lh">Model</span>
        <span className="mxa-lh mxa-num">Heads</span>
        <span className="mxa-lh mxa-num">LED</span>
        <span className="mxa-lh mxa-num">&times;{ONE_W} W</span>
        <span className="mxa-lh mxa-num">Wall W</span>
        <span className="mxa-lh mxa-num">&Delta; W</span>
        {MODELS.map((row, j) => {
          const state = j < idx ? 'is-past' : j === idx ? 'is-live' : 'is-future';
          const live = j === idx;
          const done = j < idx || (live && reveal >= 1);
          const leds = live ? ledsNow : done ? row.leds : null;
          const exp = live ? expNow : done ? row.expectedW : null;
          const showMeasured = done || (live && reveal > 0);
          return (
            <React.Fragment key={row.id}>
              <span className={`mxa-c mxa-cname ${state}`}><ModelName m={row} /></span>
              <span className={`mxa-c mxa-num ${state}`}>{j <= idx ? `×${headsLabel(row.heads)}` : ''}</span>
              <span className={`mxa-c mxa-num ${state}`}>{leds !== null ? leds : ''}</span>
              <span className={`mxa-c mxa-num ${state}`}>{exp !== null ? exp : ''}</span>
              <span className={`mxa-c mxa-num ${state}`}>{showMeasured ? row.power_W : ''}</span>
              <span className={`mxa-c mxa-num ${state}`}>{showMeasured ? signed(row.deltaW) : ''}</span>
            </React.Fragment>
          );
        })}
      </div>

      <p className="mxa-src">
        The names are the arithmetic: du = 2, tri = 3, penta = 5 heads of the One&rsquo;s
        70-LED unit; the Zero carries half a head&rsquo;s worth of LEDs on its own smaller
        60&deg; head. LED counts multiply exactly; measured wall
        watts land under the multiple. All values from the real spec matrix; the &times;106
        column is declared arithmetic, not a measurement, and watts are electrical input
        at the wall, not light output.
      </p>
    </div>
  );
}
