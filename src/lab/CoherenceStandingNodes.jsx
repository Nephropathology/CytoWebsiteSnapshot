import React, { useEffect, useRef } from 'react';
import './CoherenceStandingNodes.scss';

/* LAB MECHANIC (2026-07-08): COHERENCE / STANDING-WAVE NODES.
   Reimplemented from the standalone demo `coherence-standing-nodes.html`.

   Demo idea: an LED dot-field driven OFF-RESONANCE scatters as noise; tuning the
   drive onto a standing-wave eigenmode condenses the dots onto the symmetric
   nodal lines of a vibrating square plate (Chladni sand) - complexity resolving
   into order. This is the QRI symmetry-of-valence theme rendered as a physical
   resonance, NOT a claim about measured product numbers.

   The demo was a STATEFUL particle simulation (per-frame gradient descent + random
   jitter + a wall clock), which is not pure-in-progress. This reimplementation
   makes the whole frame a pure function of `progress`:
     - coherence = ease(progress). At coherence 0 the field is a fixed noise
       superposition (several off-target modes); at 1 it is the pure (3,2)
       symmetric eigenmode. The nodal-line guide is sampled from that blended
       field, so the Chladni pattern visibly SHARPENS out of noise.
     - each dot interpolates from a fixed seeded scatter position to a fixed
       target sampled on the pure-eigenmode nodal set (translate + colour + size
       lerp only). At progress 1 every dot sits on a nodal line.
   No clock, no rAF loop, no CSS animation: the canvas is repainted only when
   `progress` changes, so any progress value yields one coherent still frame.

   Honest data note: the readout numbers (coherence r, nodal lock, detune) are
   the scrub value and simple functions of it - a metaphor for order-from-noise,
   explicitly NOT spectrometer/irradiance data. Orange is the coherent/settled
   hue (brand 660/day/warm); the scattered field is neutral grey. */

const S = 460;            // canvas internal pixel buffer (square)
const MARGIN = 30;        // plate inset
const PLATE = S - MARGIN * 2;
const N_MODE = 3;
const M_MODE = 2;         // target symmetric eigenmode (N,M)
const COUNT = 700;        // sand dots

// fixed off-target modes with fixed weights = the incoherent (off-resonance) field
const NOISE_MODES = [
  { n: 2, m: 4, w: 0.70 },
  { n: 4, m: 1, w: -0.50 },
  { n: 1, m: 3, w: 0.45 },
  { n: 4, m: 3, w: -0.35 },
  { n: 2, m: 2, w: 0.55 },
];

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

// symmetric Chladni combination on a square plate; x,y in 0..1
function eigen(x, y, n, m) {
  return (
    Math.cos(n * Math.PI * x) * Math.cos(m * Math.PI * y) +
    Math.cos(m * Math.PI * x) * Math.cos(n * Math.PI * y)
  );
}

// blended field: coherence 0 -> fixed noise superposition, 1 -> pure eigenmode
function fieldAt(x, y, coh) {
  const e = eigen(x, y, N_MODE, M_MODE);
  let nz = 0;
  for (const q of NOISE_MODES) nz += q.w * eigen(x, y, q.n, q.m);
  nz *= 0.5;
  return coh * e + (1 - coh) * nz;
}

// deterministic hash in 0..1 so the field/dots are identical every render
function hash01(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

// --- precompute (module load): target points ON the pure-eigenmode nodal set ---
const NODAL_PTS = [];
{
  const G = 130;
  for (let a = 0; a < G; a += 1) {
    for (let b = 0; b < G; b += 1) {
      const x = (a + 0.5) / G;
      const y = (b + 0.5) / G;
      if (Math.abs(eigen(x, y, N_MODE, M_MODE)) < 0.05) NODAL_PTS.push([x, y]);
    }
  }
}

// --- precompute dots: fixed scatter home + fixed nodal target + mild stagger ---
const DOTS = [];
for (let i = 0; i < COUNT; i += 1) {
  const hx = hash01(i * 2 + 1);
  const hy = hash01(i * 2 + 7);
  const t = NODAL_PTS[Math.floor(hash01(i * 3 + 5) * NODAL_PTS.length)] || [0.5, 0.5];
  DOTS.push({ hx, hy, tx: t[0], ty: t[1], delay: hash01(i * 5 + 3) * 0.3 });
}

function draw(ctx, progress) {
  const coh = smooth(clamp01(progress));
  const px = (u) => MARGIN + u * PLATE;

  // ground: fixed near-black plate (reads the same in both themes, like the
  // PenetrationDepth tissue block). Warms very slightly as it locks.
  ctx.fillStyle = `rgb(${lerp(13, 22, coh) | 0},${lerp(9, 12, coh) | 0},${lerp(18, 16, coh) | 0})`;
  ctx.fillRect(0, 0, S, S);

  // nodal-line guide: sample a coarse grid, mark cells where |field| is small.
  // Sharpens as coherence rises (noise -> symmetric pattern).
  const G = 58;
  const cell = PLATE / G;
  for (let a = 0; a < G; a += 1) {
    for (let b = 0; b < G; b += 1) {
      const x = (a + 0.5) / G;
      const y = (b + 0.5) / G;
      const af = Math.abs(fieldAt(x, y, coh));
      if (af < 0.12) {
        const near = 1 - af / 0.12;
        ctx.fillStyle = `rgba(255,106,44,${(0.04 + 0.5 * coh) * near})`;
        ctx.fillRect(px(x) - cell * 0.5, px(y) - cell * 0.5, cell, cell);
      }
    }
  }

  // dots: scatter -> nodal target (pure translate/colour/size lerp, staggered)
  for (const d of DOTS) {
    const local = smooth(clamp01((coh - d.delay) / 0.7));
    const x = lerp(d.hx, d.tx, local);
    const y = lerp(d.hy, d.ty, local);
    const settled = local;
    const r = lerp(150, 255, settled) | 0;
    const g = lerp(145, 106, settled) | 0;
    const bl = lerp(166, 44, settled) | 0;
    const al = lerp(0.32, 0.9, settled);
    const rad = lerp(0.7, 1.35, settled);
    ctx.fillStyle = `rgba(${r},${g},${bl},${al})`;
    ctx.fillRect(px(x) - rad, px(y) - rad, rad * 2, rad * 2);
  }

  // hard 1px plate frame + top reticle tick
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(MARGIN + 0.5, MARGIN + 0.5, PLATE, PLATE);
  ctx.strokeStyle = `rgba(255,106,44,${0.12 + 0.4 * coh})`;
  ctx.beginPath();
  ctx.moveTo(S / 2 + 0.5, MARGIN - 8);
  ctx.lineTo(S / 2 + 0.5, MARGIN - 2);
  ctx.stroke();
}

export const meta = {
  name: 'CoherenceStandingNodes',
  referent:
    'A vibrating square plate driven onto a standing-wave eigenmode (Chladni figure): an off-resonance LED dot-field scatters as noise, and tuning onto the symmetric (3,2) eigenmode condenses the sand onto its nodal lines - order resolving out of noise, the QRI symmetry-of-valence / coherence theme rendered as a physical resonance. Not a measured-data mechanic: the readout is the scrub value and functions of it, labelled derived, not spectrometer numbers.',
  selfAssessment:
    'Faithfully reimplements the demo AND fixes its contract violation: the original was a stateful particle sim with per-frame random jitter + a wall clock (not pure); here coherence = ease(progress), the nodal-line field is sampled from a noise->eigenmode blend, and every dot lerps from a fixed seeded scatter to a fixed point on the pure-eigenmode nodal set, so any progress renders one coherent still and progress 1 sits exactly on the nodes. Canvas is repainted only on progress change (no clock/rAF/CSS-anim). HONEST DOUBT: it shares a convergence motion-primitive with DotfieldCoalesce, so a curator may judge them siblings - I kept it building because the referent (physical standing-wave resonance / order-from-noise) and the distinct rendered artifact (the emerging Chladni FIELD, not a logo point-cloud) differ; the dots land on continuous nodal LINES, not discrete mark points. Other doubts: unshot by me (a verifier will screenshot); the 58x58 field sample + 700 dots repaint each scrub tick, fine at 20s auto-sweep but heavier than the SVG mechanics; and mid-scrub (coherence ~0.4) the field can still read as speckle before the pattern crisps.',
};

export default function CoherenceStandingNodes({ progress = 0 }) {
  const ref = useRef(null);
  const p = clamp01(progress);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    draw(ctx, p);
  }, [p]);

  const coh = smooth(p);
  let state = 'OFF-RESONANCE';
  if (coh > 0.9) state = 'RESONANT - NODES LOCKED';
  else if (coh > 0.45) state = 'TUNING';

  return (
    <div className="csn">
      <div className="csn-plate">
        <canvas
          ref={ref}
          width={S}
          height={S}
          className="csn-canvas"
          role="img"
          aria-label="A vibrating square plate: an off-resonance dot-field scatters as noise and condenses onto the symmetric nodal lines of a standing wave as coherence rises."
        />
      </div>
      <div className="csn-readout" aria-hidden="true">
        <p className="csn-row"><span className="csn-k">drive detune</span><span className="tnum">{((1 - coh) * 100).toFixed(1)} %</span></p>
        <p className="csn-row"><span className="csn-k">eigenmode</span><span className="tnum">({N_MODE},{M_MODE}) sym</span></p>
        <p className="csn-row"><span className="csn-k">nodal lock</span><span className="tnum">{coh.toFixed(3)}</span></p>
        <p className="csn-row"><span className="csn-k">coherence r</span><span className="tnum">{p.toFixed(3)}</span></p>
        <p className="csn-state">{state}</p>
        <p className="csn-note">Derived from scrub, not measured data.</p>
      </div>
    </div>
  );
}
