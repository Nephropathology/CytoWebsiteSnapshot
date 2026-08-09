import React from 'react';
import { PANELS } from '../realdata.js';

/* ExplodedHeadStack (lab mechanic, overnight 2026-07-07, domain: hardware assembly)

   REFERENT: the CytoLED One head as a physical stack of parts. Five layers in
   an exploded elevation converge along one axis into the assembled unit:
     1  rear shell        vented chassis rear
     2  driver stage      the real 106 W wall draw (PANELS.one.power_W)
     3  LED board         the real 70 dies, 660 + 850 nm (PANELS.one.leds)
     4  lens plate        sets the real 30° beam (PANELS.one.beam_deg)
     5  front bezel       seats last; the unit is the real 4.0 kg assembled
   Every numeral is imported from PANELS in realdata.js. The LAYER ORDER is a
   plausible construction read off the product photos and copy, NOT a factory
   teardown; the render says "schematic section" on its face and the ledger
   footnote repeats it. No invented numbers anywhere.

   MECHANIC: progress 0..1 collapses the explosion. Layer i travels from its
   exploded slot (spread left-to-right, back layer first) to its seat in a
   10 px down-right cascade, so every layer's edge stays visible when closed
   (no rotation needed for depth). Windows overlap LEDIgnition-style:
   t = p * (5 - 1 + W), k_i = smoothstep((t - i) / W), so the rear shell
   leads and the bezel lands exactly at progress 1. A spec row LATCHES
   (dim -> full text, orange tick) the moment its layer seats. This is
   mechanical assembly of unpowered parts - deliberately the complement of
   LEDIgnition's electrical power-on.

   Motion contract: PURE function of progress. No clocks, no rAF, no CSS
   animations, no transitions. Channels: translate (via left/top interpolation
   of absolutely positioned layers) + opacity. No rotation, no flash: the LED
   dies render as unpowered 1 px outline pads, luminance is monotonic in p.
   Any progress value renders a coherent still. */

const ONE = PANELS.find((p) => p.id === 'one');
const COLS = 7;
const ROWS = ONE.leds / COLS; // 10
const SIZE = 84; // layer square, px
const GAP = 12; // exploded spacing
const STEP = 10; // seated cascade step, px
const W = 1.6; // seat crossfade window, in layer slots

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smoothstep = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;

const ORANGE = 'var(--orange, #ff6a2c)';
const PURPLE = 'var(--purple, #6e3cff)';

const LAYERS = [
  { id: 'shell', label: 'rear shell', spec: 'vented chassis rear' },
  { id: 'driver', label: 'driver stage', spec: `${ONE.power_W} W from the wall` },
  { id: 'board', label: 'LED board', spec: `${ONE.leds} dies · 660 + 850 nm` },
  { id: 'lens', label: 'lens plate', spec: `${ONE.beam_deg}° beam` },
  { id: 'bezel', label: 'front bezel', spec: `${ONE.weight_kg.toFixed(1)} kg assembled` },
];
const N = LAYERS.length;
const DIAG_W = (N - 1) * (SIZE + GAP) + SIZE; // 468
const DIAG_H = SIZE + (N - 1) * STEP + 6; // seated cascade height

const S = {
  root: { display: 'flex', flexDirection: 'column', gap: 'var(--cds-spacing-05)', margin: '0 auto' },
  scroller: { overflowX: 'auto', maxInlineSize: '100%' },
  stage: { position: 'relative', inlineSize: `${DIAG_W}px`, blockSize: `${DIAG_H}px` },
  layer: { position: 'absolute', inlineSize: `${SIZE}px`, blockSize: `${SIZE}px`, border: '1px solid var(--frame)', padding: '6px', boxSizing: 'border-box' },
  tag: { position: 'absolute', insetBlockStart: '2px', insetInlineStart: '4px', fontFamily: 'var(--mono)', fontSize: '0.5625rem', letterSpacing: '0.06em', color: 'var(--txt-dim)', textTransform: 'uppercase' },
  vent: { blockSize: '1px', background: 'var(--frame)', marginBlockStart: '9px' },
  comp: { border: '1px solid var(--frame)', position: 'absolute' },
  grid: { display: 'grid', gridTemplateColumns: `repeat(${COLS}, 5px)`, gridAutoRows: '5px', gap: '2px', position: 'absolute', insetBlockStart: '10px', insetInlineStart: '50%', transform: 'translateX(-50%)' },
  ledger: { display: 'flex', flexDirection: 'column', gap: 'var(--cds-spacing-03)', maxInlineSize: '26rem' },
  k: { color: 'var(--txt-dim)', fontFamily: 'var(--mono)', fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase' },
  row: { display: 'flex', alignItems: 'center', gap: 'var(--cds-spacing-03)', fontFamily: 'var(--mono)', fontSize: '0.8125rem', fontVariantNumeric: 'tabular-nums' },
  tick: { inlineSize: '8px', blockSize: '8px', border: '1px solid var(--frame)', flex: 'none' },
  lab: { inlineSize: '7.5rem', flex: 'none' },
  foot: { fontFamily: 'var(--mono)', fontSize: '0.6875rem', color: 'var(--txt-dim)', maxInlineSize: '30rem', lineHeight: 1.5 },
};

function layerFace(id) {
  if (id === 'shell') {
    return (
      <div aria-hidden="true" style={{ paddingBlockStart: '12px' }}>
        {[0, 1, 2, 3].map((i) => <div key={i} style={S.vent} />)}
      </div>
    );
  }
  if (id === 'driver') {
    return (
      <div aria-hidden="true">
        <div style={{ ...S.comp, insetBlockStart: '18px', insetInlineStart: '10px', inlineSize: '26px', blockSize: '16px' }} />
        <div style={{ ...S.comp, insetBlockStart: '18px', insetInlineEnd: '10px', inlineSize: '18px', blockSize: '16px' }} />
        <div style={{ ...S.comp, insetBlockStart: '46px', insetInlineStart: '10px', inlineSize: '62px', blockSize: '10px' }} />
      </div>
    );
  }
  if (id === 'board') {
    const pads = [];
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const hue = (r + c) % 2 === 0 ? ORANGE : PURPLE;
        pads.push(<span key={r * COLS + c} style={{ border: `1px solid color-mix(in srgb, ${hue} 45%, var(--frame))` }} />);
      }
    }
    return <div aria-hidden="true" style={S.grid}>{pads}</div>;
  }
  if (id === 'lens') {
    return (
      <div
        aria-hidden="true"
        style={{ position: 'absolute', inset: '12px', border: `1px solid color-mix(in srgb, ${ORANGE} 55%, var(--frame))` }}
      />
    );
  }
  return null; // bezel: the thick frame IS the face
}

export const meta = {
  name: 'ExplodedHeadStack',
  referent:
    'The CytoLED One head as buildable hardware: a five-layer exploded elevation (rear vented shell, driver stage at the real 106 W wall draw, the real 70-die LED board, the lens plate that sets the real 30° beam, front bezel) converging along one axis into the 4.0 kg assembled unit; every figure the One row of PANELS in realdata.js, each spec latching in the ledger the moment its layer seats.',
  selfAssessment:
    'Pure in progress (per-layer left/top interpolation + opacity, LEDIgnition-style overlapping smoothstep windows so the bezel lands exactly at p=1), all numerals from PANELS, dies drawn unpowered so nothing flashes, and the deliberate contrast with LEDIgnition is mechanical seating vs electrical ignition. Honest doubts: the five-layer order is plausible LED-panel construction inferred from photos and copy, not a verified teardown (the render itself says "schematic section"), and the seated 10 px cascade keeping every edge legible is checked by geometry reasoning, not by a screenshot.',
};

export default function ExplodedHeadStack({ progress = 0 }) {
  const t = clamp01(progress) * (N - 1 + W);
  const ks = LAYERS.map((_, i) => smoothstep(clamp01((t - i) / W)));
  const seatedCount = ks.filter((k) => k >= 0.999).length;

  const layers = LAYERS.map((L, i) => {
    const k = ks[i];
    const left = lerp(i * (SIZE + GAP), i * STEP, k);
    const top = lerp(0, i * STEP, k);
    const opaqueBody = L.id === 'shell' || L.id === 'driver' || L.id === 'board';
    return (
      <div
        key={L.id}
        aria-hidden="true"
        style={{
          ...S.layer,
          insetInlineStart: `${left.toFixed(1)}px`,
          insetBlockStart: `${top.toFixed(1)}px`,
          zIndex: i,
          background: opaqueBody ? 'var(--cds-layer-02)' : 'transparent',
          borderWidth: L.id === 'bezel' ? '3px' : '1px',
          opacity: (0.45 + 0.55 * k).toFixed(3),
        }}
      >
        <span style={S.tag}>{i + 1} · {L.id}</span>
        {layerFace(L.id)}
      </div>
    );
  });

  return (
    <div style={S.root}>
      <div style={S.scroller}>
        <div
          style={S.stage}
          role="img"
          aria-label={`Exploded One head, schematic section: ${seatedCount} of ${N} layers seated${seatedCount === N ? ', unit assembled' : ''}.`}
        >
          {layers}
        </div>
      </div>
      <div style={S.ledger}>
        <p style={S.k}>One head · exploded elevation · schematic section</p>
        {LAYERS.map((L, i) => {
          const seated = ks[i] >= 0.999;
          return (
            <p key={L.id} style={{ ...S.row, color: seated ? 'var(--txt)' : 'var(--txt-dim)' }}>
              <span style={{ ...S.tick, background: seated ? ORANGE : 'transparent' }} />
              <span style={S.lab}>{L.label}</span>
              <span>{L.spec}</span>
            </p>
          );
        })}
        <p style={{ ...S.row, color: 'var(--txt-dim)' }}>
          <span style={{ ...S.tick, borderColor: 'transparent' }} />
          <span style={S.lab}>layers seated</span>
          <span>{seatedCount} / {N}</span>
        </p>
        <p style={S.foot}>
          Layer order is a schematic read of the product, not a factory teardown. The wall draw, die count, beam
          angle and assembled weight are the real One figures from realdata.js; dies drawn unpowered (850 nm in
          the site’s NIR false-colour purple).
        </p>
      </div>
    </div>
  );
}
