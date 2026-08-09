import React from 'react';
import { PANELS, PANEL_SPEC_EXPLAIN } from '../realdata.js';
import './WattBudgetSankey.scss';

/* WattBudgetSankey, lab mechanic (overnight 2026-07-07, power + heat).
   REFERENT: the honest input-power story. The Pentaplex draws 506 W from the
   wall (PANELS spec in realdata.js). Our own spec note (PANEL_SPEC_EXPLAIN.power)
   says, verbatim: "Only about a third of it becomes the red and near-infrared
   you want; the rest leaves as heat. It is an electrical input figure, not a
   light-output claim." This mechanic renders exactly that sentence as a square
   Sankey: a neutral INPUT trunk (thickness proportional to 506 W) runs into the
   LED wall and divides there into an accent-colored target-band duct (~1/3,
   flowing on toward the body) and a dim heat duct (~2/3) that turns a square
   elbow and leaves the flow downward. progress = one global flow front sweeping
   left to right; the ledger counters are conservation-exact at every position
   (heat = input - light after rounding). The thirds are rendered with an
   approx sign and declared illustrative in-render; the ONLY hard number is the
   rated 506 W input, and it is labeled INPUT per the law.
   Pure in progress: no clocks, no rAF, no CSS animation, no transitions. */

const PENTA = PANELS.find((m) => m.id === 'pentaplex');
const W_IN = PENTA.power_W; // 506 W, rated wall draw (spec, realdata.js)
const W_RAD = W_IN / 3; // ~168.7 W, "about a third" per our spec note
const W_HEAT = W_IN - W_RAD; // ~337.3 W, "the rest leaves as heat"
const W_MAX = Math.max(...PANELS.map((m) => m.power_W)); // family strip scale

/* Geometry in viewBox units (1000 x 460), stretched to the stage with
   non-scaling 1px strokes. Duct thickness is proportional to watts:
   240 units = 506 W, so the light duct is exactly 80 and heat exactly 160. */
const XL = 60; // inlet
const XSPLIT = 480; // the LED wall: where electricity becomes light + heat
const XR = 950; // target-band outlet (rightward, toward the body)
const YT = 90; // trunk top
const K = 240 / W_IN; // viewBox units per watt
const YMID = YT + W_RAD * K; // 170: boundary light / heat
const YB = YT + W_IN * K; // 330: trunk bottom
const XDROP = XSPLIT + (YB - YMID); // 640: heat elbow is a square, t x t
const YEXIT = 440; // heat leaves the frame downward

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export const meta = {
  name: 'WattBudgetSankey',
  referent:
    'The honest input-power story as a square Sankey: the Pentaplex rated wall draw of 506 W (PANELS spec, realdata.js) enters as a neutral trunk labeled INPUT ("an electrical input figure, not a light-output claim"), hits the 350-LED wall, and divides per our own spec note, quoted verbatim in-render, into an approx 1/3 target-band duct (about 169 W, 660+850) flowing on and an approx 2/3 heat duct (about 337 W) that elbows down and leaves the flow. Duct thickness is proportional to watts; the family footer shows all six rated inputs to scale.',
  selfAssessment:
    'Pure in progress and conservation-exact at every scrub position (light + heat counters always sum to the input counter because heat is computed as the remainder); the only hard number is the spec 506 W, and the thirds carry an approx sign plus the verbatim spec-note quote so nothing reads as a measured output. NOT seen rendered: the square heat elbow (fill turning downward inside a 160-unit box) and five overlay labels are reasoned geometry that could crowd a narrow stage, and the count-up ledger is a narrative device, watts being a rate rather than a quantity that accumulates along a duct, which the counter caption tries to defuse with "budget accounted at scrub".',
};

export default function WattBudgetSankey({ progress = 0 }) {
  const p = clamp(Number(progress) || 0, 0, 1);
  const front = XL + p * (XR - XL);

  // ledger: balances exactly at every p (heat = input - light after rounding)
  const wIn = Math.round(p * W_IN);
  const wRad = Math.round(p * W_RAD);
  const wHeat = wIn - wRad;

  // fills, all driven by the one flow front
  const trunkW = Math.max(0, Math.min(front, XSPLIT) - XL);
  const radW = Math.max(0, Math.min(front, XR) - XSPLIT);
  const heatW = Math.max(0, Math.min(front, XDROP) - XSPLIT);
  const dropH = clamp((front - XDROP) / (XR - XDROP), 0, 1) * (YEXIT - YB);

  return (
    <div className="wbsk">
      <header className="wbsk-cap" aria-hidden="true">
        <span className="wbsk-cap-name">Watt budget &middot; Pentaplex &middot; where the input goes</span>
        <span>duct thickness &prop; watts &middot; split &asymp; &#8531; : &#8532; per spec note (illustrative)</span>
      </header>

      <div
        className="wbsk-plot"
        role="img"
        aria-label={`Power budget flow at ${Math.round(p * 100)} percent: of the ${W_IN} watt rated input, about a third leaves as 660 and 850 nanometre light and the rest as heat. Ledger so far: ${wIn} watts in, about ${wRad} watts target-band, about ${wHeat} watts heat.`}
      >
        <svg className="wbsk-svg" viewBox="0 0 1000 460" preserveAspectRatio="none" focusable="false" aria-hidden="true">
          {/* fills first (flow front), outlines on top */}
          <rect className="wbsk-fill-in" x={XL} y={YT} width={trunkW} height={YB - YT} />
          <rect className="wbsk-fill-rad" x={XSPLIT} y={YT} width={radW} height={YMID - YT} />
          <rect className="wbsk-fill-heat" x={XSPLIT} y={YMID} width={heatW} height={YB - YMID} />
          <rect className="wbsk-fill-heat" x={XSPLIT} y={YB} width={XDROP - XSPLIT} height={dropH} />

          {/* trunk outline (inlet edge + top + bottom) */}
          <path
            className="wbsk-duct"
            d={`M${XL},${YT} H${XSPLIT} M${XL},${YB} H${XSPLIT} M${XL},${YT} V${YB}`}
            vectorEffect="non-scaling-stroke"
          />
          {/* target-band duct outline, exit open at right */}
          <path
            className="wbsk-duct"
            d={`M${XSPLIT},${YT} H${XR} M${XSPLIT},${YMID} H${XR}`}
            vectorEffect="non-scaling-stroke"
          />
          {/* heat duct outline: right edge of the elbow + left edge of the drop, exit open below */}
          <path
            className="wbsk-duct wbsk-duct-heat"
            d={`M${XDROP},${YMID} V${YEXIT} M${XSPLIT},${YB} V${YEXIT}`}
            vectorEffect="non-scaling-stroke"
          />
          {/* the LED wall, where electricity becomes light + heat */}
          <line className="wbsk-wall" x1={XSPLIT} y1={YT} x2={XSPLIT} y2={YB} vectorEffect="non-scaling-stroke" />
        </svg>

        <div className="wbsk-in" aria-hidden="true">
          <span className="wbsk-k">Input</span>
          <span className="wbsk-in-big tnum">{W_IN} W</span>
          <span className="wbsk-sub">rated wall draw &middot; an electrical input figure, not a light-output claim</span>
        </div>

        <div className="wbsk-wall-lab" aria-hidden="true">LED wall &middot; {PENTA.leds} LEDs</div>

        <div className="wbsk-rad-lab" aria-hidden="true">
          <span className="wbsk-lab-strong tnum">&asymp; {Math.round(W_RAD)} W &middot; target band</span>
          <span className="wbsk-sub">660 + 850 nm &middot; &asymp; &#8531; per spec note</span>
        </div>

        <div className="wbsk-heat-lab" aria-hidden="true">
          <span className="wbsk-lab-strong tnum">&asymp; {Math.round(W_HEAT)} W &middot; heat</span>
          <span className="wbsk-sub">&asymp; &#8532; leaves the flow</span>
        </div>

        <div className="wbsk-ledger" aria-hidden="true">
          <span className="wbsk-ledger-cap">budget accounted at scrub (W)</span>
          <span className="wbsk-k">Input</span>
          <span className="wbsk-v tnum">{wIn}</span>
          <span className="wbsk-k">Target band</span>
          <span className="wbsk-v wbsk-v-acc tnum">&asymp; {wRad}</span>
          <span className="wbsk-k">Heat</span>
          <span className="wbsk-v tnum">&asymp; {wHeat}</span>
        </div>
      </div>

      <div className="wbsk-family" aria-hidden="true">
        <span className="wbsk-family-cap">Rated wall input across the family (W, spec)</span>
        <div className="wbsk-family-rows">
          {PANELS.map((m) => (
            <div key={m.id} className={`wbsk-fam${m.id === PENTA.id ? ' is-live' : ''}`}>
              <span className="wbsk-fam-name">{m.name}</span>
              <span className="wbsk-fam-bar"><i style={{ inlineSize: `${((m.power_W / W_MAX) * 100).toFixed(1)}%` }} /></span>
              <span className="wbsk-fam-w tnum">{m.power_W}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="wbsk-src">
        Split per our own spec note, verbatim: &ldquo;{PANEL_SPEC_EXPLAIN.power}&rdquo; The thirds are illustrative, not a measured output; the 506 W is the rated input from the spec table.
      </p>
    </div>
  );
}
