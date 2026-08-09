import React, { useEffect, useRef, useState } from 'react';
import { IR_RULES } from '../ledpattern.js';

/* Brief 17 KEEPER (family-scaling, "One head, multiplied"), brief 33 REPAIR:
   on the panels page the svg kept its intrinsic 980x560 aspect inside the
   544px pmech frame and the bottom 40% (baseline, labels, lower bricks) was
   CLIPPED - the section read as empty outlined boxes. The svg now fits the
   frame (width+height 100%, meet). And per the brief the bricks read as the
   actual DEVICE: dark chassis, warm glowing LED grid (circles centred in
   their cells), a soft light wash per head - not abstract outline boxes.

   ONE concept: the whole CytoLED family is ONE 70-LED head repeated an
   integer number of times. As you scroll, the real catalog members build
   themselves out of identical stacked head-bricks (Zero = a half-head). The
   seams between bricks make the repeat countable; every LED count is an
   exact multiple of the real 70-LED head (PANELS in realdata.js). No x4
   member - the labels step x3 straight to x5 (brief 17). PURE function of
   progress (Lab/PinnedMech contract).

   Codex audit 2026-07-22 M3: one scaled desktop drawing rendered 4-7px labels
   at phone widths. Same cure as CircadianTwilightLadder/Melanopsin480Sweep:
   TWO AUTHORED LAYOUTS, not one scaled drawing - rendered glyph size is
   (font units x containerWidth / viewBox width), so the compact layout uses a
   narrower 620-unit viewBox, wider bricks and larger type; neighbouring
   name/count labels alternate between two rows so the big type never
   collides across the tighter columns. */

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (t) => t * t * (3 - 2 * t);

/* Maurits pass 2026-07-22, item 7: the head is now the VERIFIED One lattice
   (photo-counted on OneImage2.jpg): 5 STAGGERED columns x 14 rows = 70, with
   the 660/850 mix a per-row checkerboard ((row+col)%2) that the stagger turns
   into the real diagonal chains. Same source of truth as PinnedPanelLight.
   Brick proportions follow the real One face (22 x 33.5 cm). */
const HEAD_COLS = 5;
const HEAD_ROWS = 14;
const HEAD_LEDS = 70;

/* two authored layouts. fonts are in viewBox units; the compact set keeps
   every label >= 12 rendered px down to a ~296px container (296/620 = 0.48). */
const LAYOUTS = {
  wide: {
    W: 980, H: 560, BASE: 472, TW: 38, TH: 58, GAP: 5, MARGIN: 62,
    multF: 22, nameF: 15, ledsF: 15, legendF: 15, legendSubF: 15,
    multDY: () => 24, nameDY: () => 44, ledsDY: () => 62,
    legendY: 16, legendLabelY: 38, legendSubY: 58,
  },
  compact: {
    W: 620, H: 780, BASE: 580, TW: 56, TH: 85, GAP: 7, MARGIN: 24,
    multF: 32, nameF: 26, ledsF: 26, legendF: 26, legendSubF: 26,
    /* stagger WHOLE label blocks: even columns high, odd columns low - 26-unit
       type is wider than the 114-unit column span, so labels on a shared row
       would collide across neighbouring columns (verified, not guessed). The
       38-unit name-to-count gap clears the full text em boxes, not just ink. */
    multDY: (order) => (order % 2 ? 110 : 40),
    nameDY: (order) => (order % 2 ? 144 : 74),
    ledsDY: (order) => (order % 2 ? 182 : 112),
    legendY: 16, legendLabelY: 46, legendSubY: 84,
  },
};

// The real catalog family (counts verified against realdata.js PANELS).
const MEMBERS = [
  { id: 'zero', name: 'Zero', mult: '×½', heads: 1, half: true, leds: 35, order: 0 },
  { id: 'one', name: 'One', mult: '×1', heads: 1, leds: 70, order: 1 },
  { id: 'duplex', name: 'Duplex', mult: '×2', heads: 2, leds: 140, order: 2 },
  { id: 'triplex', name: 'Triplex', mult: '×3', heads: 3, leds: 210, order: 3 },
  { id: 'pentaplex', name: 'Pentaplex', mult: '×5', heads: 5, leds: 350, order: 4 },
];

const N_COLS = MEMBERS.length;

const STAGGER = 0.15; // gap between successive towers starting to build
const DUR = 0.42;     // how long one tower takes to fully assemble

/* one (half-)head drawn as the real device: dark chassis + the VERIFIED
   staggered lattice - odd rows offset half a pitch, 660s warm and 850s dim
   violet-grey on the photo-true checkerboard (item 7). */
function HeadBrick({ x, yTop, rows, hr, tw, th }) {
  const bh = (th / HEAD_ROWS) * rows;
  const cellH = th / HEAD_ROWS;
  const pitch = tw / (HEAD_COLS + 0.5);
  const r = Math.min(pitch, cellH) * 0.34;
  const reds = [];
  const nirs = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < HEAD_COLS; col += 1) {
      const dot = (
        <circle
          key={`${row}-${col}`}
          /* even-row stagger (2026-07-23): chains lean down-LEFT like the
             upright lit reference */
          cx={(x + (col + (row % 2 ? 0 : 0.5) + 0.5) * pitch).toFixed(1)}
          cy={(yTop + (row + 0.5) * cellH).toFixed(1)}
          r={r.toFixed(1)}
        />
      );
      if (IR_RULES.diagr(row, col)) nirs.push(dot); else reds.push(dot);
    }
  }
  return (
    <g>
      <rect x={x} y={yTop} width={tw} height={bh} rx="3" fill="#221317" stroke="rgba(255, 255, 255, 0.22)" strokeWidth="1" />
      <rect x={x} y={yTop} width={tw} height={bh} rx="3" fill="url(#fsGlow)" opacity={(0.55 * hr).toFixed(3)} />
      <g fill="#ff7a4d" opacity={(0.45 + 0.55 * hr).toFixed(3)}>{reds}</g>
      <g fill="#9b8aa4" opacity={(0.35 + 0.35 * hr).toFixed(3)}>{nirs}</g>
    </g>
  );
}

export const meta = {
  name: 'FamilyScaling',
  referent:
    'The CytoLED panel family as one 70-LED head repeated an integer number of times (PANELS in realdata.js): Zero 35 (half-head), One 70, Duplex 140, Triplex 210, Pentaplex 350. Device-read head-bricks stack into a staircase; the seams make the repeat countable; the multiplier jumps x3 -> x5 with no x4 model.',
  selfAssessment:
    'Pure in progress (each tower assembles bottom-to-top on a staggered smoothstep; the LED count only counts fully seated bricks so it is always an exact real multiple). Codex M3 2026-07-22: two authored layouts - the compact portrait composition keeps every label >= 12 rendered px on phones instead of scaling the desktop drawing to 4-7px.',
};

export default function FamilyScaling({ progress = 0 }) {
  const T = clamp01(progress);
  const wrapRef = useRef(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect?.width || 0;
      if (w > 0) setCompact(w < 760);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const L = compact ? LAYOUTS.compact : LAYOUTS.wide;
  const { W, H, BASE, TW, TH, GAP, MARGIN } = L;
  const SPAN = (W - 2 * MARGIN) / N_COLS;
  const cx = (i) => MARGIN + SPAN * (i + 0.5);
  const brickBottom = (j) => BASE - j * (TH + GAP);

  return (
    /* fscale-wrap (2026-07-23): in the centred pmech grid a bare 100% height
       never resolves (the KNOWN trap) - the svg fell back to intrinsic aspect
       and the frame clipped its bottom 120px (all labels) on desktop. The
       class carries place-self: stretch so the % chain is real. */
    <div ref={wrapRef} className="fscale-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" role="img"
        aria-label="The CytoLED panel family is one 70-LED head repeated an integer number of times: Zero 35, One 70, Duplex 140, Triplex 210, Pentaplex 350 LEDs, with no times-four model."
        style={{ display: 'block' }}>

        <defs>
          <radialGradient id="fsGlow" cx="50%" cy="42%" r="75%">
            <stop offset="0%" stopColor="#ff9a5c" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#ff6a2c" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#ff6a2c" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* legend: exactly one head brick = 70 LEDs, drawn top-right as the device */}
        <g>
          <HeadBrick x={W - MARGIN - TW} yTop={L.legendY} rows={HEAD_ROWS} hr={1} tw={TW} th={TH} />
          <text x={W - MARGIN - TW - 12} y={L.legendLabelY} textAnchor="end" fontFamily="var(--mono)" fontSize={L.legendF} fontWeight="700" style={{ fill: 'var(--txt)' }}>1 head</text>
          <text x={W - MARGIN - TW - 12} y={L.legendSubY} textAnchor="end" fontFamily="var(--mono)" fontSize={L.legendSubF} style={{ fill: 'var(--txt-dim)' }}>70 LEDs</text>
        </g>

        {/* baseline the family stands on */}
        <line x1={MARGIN - 10} y1={BASE} x2={W - MARGIN + 10} y2={BASE} stroke="var(--line)" strokeWidth="1.5" />

        {MEMBERS.map((m) => {
          const i = m.order;
          const X = cx(i);
          const tileX = X - TW / 2;

          const local = smooth(clamp01((T - m.order * STAGGER) / DUR));
          const nBricks = m.heads;
          const rowsPerBrick = m.half ? HEAD_ROWS / 2 : HEAD_ROWS; // zero = 7 rows
          const brickH = m.half ? TH / 2 : TH;

          // faint dashed slot outlines (the staircase silhouette before assembly)
          const ghosts = [];
          for (let j = 0; j < nBricks; j += 1) {
            const bY = brickBottom(j);
            const bh = m.half ? brickH : TH;
            const yTop = m.half ? BASE - bh : bY - TH;
            ghosts.push(
              <rect key={`g${j}`} x={tileX} y={yTop} width={TW} height={bh} rx="3" fill="none"
                stroke="var(--line)" strokeWidth="1" strokeDasharray="3 4" />,
            );
          }

          // lit device bricks rising + settling; each reveals bottom -> top
          const bricks = [];
          let seated = 0;
          for (let j = 0; j < nBricks; j += 1) {
            const hr = smooth(clamp01(local * nBricks - j));
            if (hr > 0.5) seated += 1;
            const yTop = m.half ? BASE - brickH : brickBottom(j) - TH;
            const rise = (1 - hr) * (TH * 0.5 + 6);
            if (hr <= 0) continue;
            bricks.push(
              <g key={`b${j}`} transform={`translate(0 ${rise.toFixed(1)})`} opacity={hr.toFixed(3)}>
                <HeadBrick x={tileX} yTop={yTop} rows={rowsPerBrick} hr={hr} tw={TW} th={TH} />
                {/* seam line at the top edge of each brick = countable repeat */}
                <line x1={tileX} y1={yTop} x2={tileX + TW} y2={yTop} stroke="#ffb083" strokeWidth="1" opacity={(0.7 * hr).toFixed(3)} />
              </g>,
            );
          }

          const perHead = m.half ? 35 : HEAD_LEDS;
          const ledsShown = seated * perHead;

          return (
            <g key={m.id}>
              {ghosts}
              {bricks}
              {/* column labels below the baseline. Codex QA AESTH-01 (2026-07-19):
                  names + multipliers are legible from the very first frame (0.55
                  floor, was 0.25), and the LED count only renders once at least
                  one head is seated - a real product must never read "0 LEDs". */}
              <text x={X} y={BASE + L.multDY(m.order)} textAnchor="middle" fontFamily="var(--mono)" fontSize={L.multF} fontWeight="700"
                style={{ fill: 'var(--accent)' }} opacity={(0.55 + 0.45 * local).toFixed(3)}>{m.mult}</text>
              <text x={X} y={BASE + L.nameDY(m.order)} textAnchor="middle" fontFamily="var(--mono)" fontSize={L.nameF} fontWeight="700"
                style={{ fill: 'var(--txt)' }} opacity={(0.55 + 0.45 * local).toFixed(3)}>{m.name}</text>
              {seated > 0 && (
                <text x={X} y={BASE + L.ledsDY(m.order)} textAnchor="middle" fontFamily="var(--mono)" fontSize={L.ledsF}
                  style={{ fill: 'var(--txt-dim)', fontVariantNumeric: 'tabular-nums' }} opacity={Math.max(0.4, local).toFixed(3)}>
                  {ledsShown} LEDs
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
