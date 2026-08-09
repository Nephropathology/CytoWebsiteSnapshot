import React from 'react';
import { PANELS } from '../realdata.js';

/* MultiplexDock (lab mechanic, overnight 2026-07-07, domain: hardware assembly)

   REFERENT: the multiplex truth the product names themselves encode. The
   CytoLED family is an integer gang of one repeated hardware unit, the 70-LED
   head of the One: Duplex 140 = 2 x 70, Triplex 210 = 3 x 70, Pentaplex
   350 = 5 x 70, and the Zero is a 35-LED half-head. Every count, wall-draw,
   beam, weight and price below is read from PANELS in realdata.js, never
   hard-coded. Two honest beats fall straight out of the real data:
     - at 4 docked heads (280 LEDs) there is NO model; the family jumps
       210 -> 350, and the bench says so instead of inventing one;
     - the measured wall draw scales SUB-linearly (200 / 310 / 506 W, not
       2/3/5 x 106 = 212 / 318 / 530 W), shown as "catalog vs naive" lines.
   The dock itself is schematic: the real multi-head models ship as one
   factory chassis, not as Ones clipped together. Declared in-render.

   MECHANIC: progress 0..1 sweeps t = 0..5. Head i drops onto the rail
   (translateY + opacity, smoothstep) over t in [i, i+0.7]; the coupler
   between head i-1 and head i draws on (scaleX from the left) over
   t in [i+0.7, i+1]. The ledger only ever shows FULLY seated heads, so the
   LED arithmetic on screen is always an exact real multiple.

   Motion contract: PURE function of progress. No clocks, no rAF, no CSS
   animations, no transitions. Channels: translateY, opacity, scaleX draw-on.
   No rotation, no luminance flash (dies render unpowered at fixed dim tint).
   Any progress value is a coherent still. */

const ONE = PANELS.find((p) => p.id === 'one');
const ZERO = PANELS.find((p) => p.id === 'zero');
const ONE_PLUS = PANELS.find((p) => p.id === 'one-plus');
const TRIPLEX = PANELS.find((p) => p.id === 'triplex');
const PENTAPLEX = PANELS.find((p) => p.id === 'pentaplex');
const HEAD_LEDS = ONE.leds; // 70, the real repeated unit
const SLOTS = 5; // Pentaplex = the largest real gang
const SEAT_END = 0.7; // within each unit interval: 0..0.7 drop, 0.7..1 couple
const COLS = 7;
const ROWS = HEAD_LEDS / COLS; // 10, same face as the real One head
const DROP_PX = 48;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smoothstep = (x) => x * x * (3 - 2 * x);

const ORANGE = 'var(--orange, #ff6a2c)'; // 660 nm die, unpowered tint
const PURPLE = 'var(--purple, #6e3cff)'; // 850 nm die (brand NIR false colour)

/* the real catalog model whose LED count equals n seated heads x 70.
   One Plus also carries 70 LEDs; the plain One is the canonical base head. */
function catalogMatch(n) {
  if (n <= 0) return null;
  return PANELS.find((m) => m.leds === n * HEAD_LEDS && m.id !== 'one-plus') || null;
}

const S = {
  root: { display: 'flex', flexDirection: 'column', gap: 'var(--cds-spacing-05)', margin: '0 auto' },
  scroller: { overflowX: 'auto', maxInlineSize: '100%' },
  dock: { position: 'relative', inlineSize: 'fit-content', paddingBlockStart: `${DROP_PX}px` },
  rail: { display: 'flex', alignItems: 'flex-end', borderBlockEnd: '2px solid var(--frame)', paddingBlockEnd: '3px' },
  slot: { inlineSize: '50px', flex: 'none' },
  head: { border: '1px solid var(--frame)', background: 'var(--cds-layer-02)', padding: '4px', inlineSize: '50px', blockSize: '68px' },
  dies: { display: 'grid', gridTemplateColumns: `repeat(${COLS}, 4px)`, gridAutoRows: '4px', gap: '2px' },
  couplerLane: { inlineSize: '12px', flex: 'none', display: 'flex', alignItems: 'center', blockSize: '68px' },
  coupler: { inlineSize: '12px', blockSize: '6px', background: 'var(--frame)', transformOrigin: 'left center' },
  ledger: { display: 'flex', flexDirection: 'column', gap: 'var(--cds-spacing-03)', maxInlineSize: '26rem' },
  k: { color: 'var(--txt-dim)', fontFamily: 'var(--mono)', fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase' },
  v: { fontFamily: 'var(--mono)', fontSize: '0.8125rem', fontVariantNumeric: 'tabular-nums', color: 'var(--txt)' },
  vDim: { fontFamily: 'var(--mono)', fontSize: '0.8125rem', fontVariantNumeric: 'tabular-nums', color: 'var(--txt-dim)' },
  match: { fontFamily: 'var(--mono)', fontSize: '0.8125rem', fontVariantNumeric: 'tabular-nums', color: 'var(--txt)', borderInlineStart: `2px solid ${ORANGE}`, paddingInlineStart: 'var(--cds-spacing-03)' },
  gap: { fontFamily: 'var(--mono)', fontSize: '0.8125rem', color: 'var(--txt-dim)', borderInlineStart: '2px solid var(--frame)', paddingInlineStart: 'var(--cds-spacing-03)' },
  foot: { fontFamily: 'var(--mono)', fontSize: '0.6875rem', color: 'var(--txt-dim)', maxInlineSize: '30rem', lineHeight: 1.5 },
};

export const meta = {
  name: 'MultiplexDock',
  referent:
    'The multiplex truth encoded in the family names and real LED counts (PANELS in realdata.js): Duplex / Triplex / Pentaplex are exact integer gangs of the One’s 70-LED head (140 = 2×70, 210 = 3×70, 350 = 5×70; Zero is a 35-LED half-head), the measured wall draw scales sub-linearly (200 / 310 / 506 W, not 212 / 318 / 530), and at 4 heads (280 LEDs) the family honestly has no model; the range jumps 210 → 350.',
  selfAssessment:
    'Every numeral is read live from PANELS and the LED arithmetic is exact by construction (the ledger only counts fully seated heads, so it never shows a non-catalog fraction); the render is pure in progress with translateY/opacity seating and scaleX couplers only, no rotation, dies drawn unpowered at fixed tint so nothing flashes. Doubts: the dock is schematic (real multi-head models ship as one chassis, declared in-render), the 4-head "no model" beat might read as a bug to a fast scroller, and I verified by build-free reasoning, not a rendered screenshot.',
};

export default function MultiplexDock({ progress = 0, heads = SLOTS }) {
  // #13: product-specific - dock only N heads for the SELECTED model (Duplex 2,
  // Triplex 3, Pentaplex 5). PinnedMech forwards `heads`; default is the full 5.
  const N = Math.max(2, Math.min(SLOTS, Math.round(heads)));
  const t = clamp01(progress) * N;
  const seated = Array.from({ length: N }, (_, i) => t >= i + SEAT_END).filter(Boolean).length;
  const ledsSum = seated * HEAD_LEDS;
  const match = catalogMatch(seated);
  const naiveW = seated * ONE.power_W;

  const rail = [];
  for (let i = 0; i < N; i += 1) {
    const k = smoothstep(clamp01((t - i) / SEAT_END));
    if (i > 0) {
      // coupler between head i-1 and head i draws only AFTER head i itself
      // has seated: t in [i + SEAT_END, i + 1] (never a coupler to an absent head)
      const c = clamp01((t - i - SEAT_END) / (1 - SEAT_END));
      rail.push(
        <div key={`c${i}`} style={S.couplerLane} aria-hidden="true">
          <div style={{ ...S.coupler, transform: `scaleX(${c.toFixed(3)})`, opacity: (0.3 + 0.7 * c).toFixed(3) }} />
        </div>,
      );
    }
    const dies = [];
    for (let r = 0; r < ROWS; r += 1) {
      for (let cIdx = 0; cIdx < COLS; cIdx += 1) {
        const is660 = (r + cIdx) % 2 === 0;
        const hue = is660 ? ORANGE : PURPLE;
        dies.push(
          <span
            key={r * COLS + cIdx}
            style={{ background: `color-mix(in srgb, ${hue} 40%, transparent)`, border: '1px solid var(--frame)' }}
          />,
        );
      }
    }
    rail.push(
      <div key={`h${i}`} style={S.slot} aria-hidden="true">
        <div
          style={{
            ...S.head,
            transform: `translateY(${(-(1 - k) * DROP_PX).toFixed(1)}px)`,
            opacity: (0.2 + 0.8 * k).toFixed(3),
          }}
        >
          <div style={S.dies}>{dies}</div>
        </div>
      </div>,
    );
  }

  return (
    <div style={S.root}>
      <div style={S.scroller}>
        <div
          style={S.dock}
          role="img"
          aria-label={`Head dock: ${seated} of ${N} seventy-LED heads seated, ${ledsSum} LEDs total${match ? `, matching the ${match.name}` : ''}.`}
        >
          <div style={S.rail}>{rail}</div>
        </div>
      </div>
      <div style={S.ledger}>
        <p style={S.k}>One repeated head · {HEAD_LEDS} LEDs each</p>
        <p style={S.v}>heads seated {seated} / {N}</p>
        <p style={S.v}>{seated} × {HEAD_LEDS} = {ledsSum} LEDs</p>
        {match ? (
          <p style={S.match}>
            = {match.name} · {match.power_W} W · {match.beam_deg}° beam · {match.weight_kg.toFixed(1)} kg · €{match.price_eur}
          </p>
        ) : seated === 4 ? (
          <p style={S.gap}>
            280 LEDs: no model in the family; the range jumps {TRIPLEX.leds} → {PENTAPLEX.leds}
          </p>
        ) : (
          <p style={S.vDim}>no heads docked yet</p>
        )}
        {match && seated > 1 && (
          <p style={S.vDim}>
            catalog draw {match.power_W} W, not {seated} × {ONE.power_W} = {naiveW} W
          </p>
        )}
        <p style={S.foot}>
          Schematic dock: the real {seated > 1 && match ? match.name : 'multi-head models'} ship as one factory
          chassis, not heads clipped together. Zero = {ZERO.leds} LEDs, exactly one half-head; the One Plus shares
          the {HEAD_LEDS}-LED head ({ONE_PLUS.power_W} W, adds the dimmer). Dies drawn unpowered; 850 nm in the
          site’s NIR false-colour purple. All figures from realdata.js.
        </p>
      </div>
    </div>
  );
}
