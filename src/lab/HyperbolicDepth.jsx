import React, { useEffect, useRef } from 'react';

/* Brief 17 mandate #3: HYPERBOLIC geometry MARRIED to real product content (the
   retry). Not a decorative mandala with a caption: the hyperbolic geometry here
   STRUCTURALLY ENCODES the physics of light in tissue.

   THE MARRIAGE. Model the skin as the Poincare disk: the centre is the surface,
   and radius outward is tissue DEPTH measured in the hyperbolic metric
   (d = 2*artanh(rho)). In hyperbolic space equal steps of depth crowd exponentially
   toward the boundary - and light in tissue ALSO fades exponentially with depth
   (Beer-Lambert, I = I0 * exp(-mu*d)). So the geometry's exponential crowding IS
   the light's exponential attenuation: the rim is a depth HORIZON the light never
   fully reaches, the same way intensity never truly hits zero. The concentric
   depth rings are placed at EQUAL hyperbolic intervals, so their visible crowding
   toward the rim is the exponential falloff made geometric.

   Left lobe = 660 nm (visible red, absorbed nearer the surface: high mu, short
   reach). Right lobe = 850 nm (near-infrared, scatters less, reaches deeper: low
   mu, its glow pushes further toward the horizon). This is the ONE real claim the
   site makes about the two wavelengths (the ORDERING, 850 deeper than 660); the
   exact depths are illustrative and relative, NOT to scale - stated in-render,
   same honesty as the linear PenetrationDepth piece.

   PURE function of progress (Lab/PinnedMech contract): scroll drives the two light
   fronts from the surface down toward their steady reach. Deterministic, no clocks.
   Motion-safe: a slow radial advance, no rotation, no flash. On-brand orange/violet. */

const clamp = (v) => Math.max(0, Math.min(1, v));
const TAU = Math.PI * 2;
const smooth = (t) => { const x = clamp(t); return x * x * (3 - 2 * x); };

// hyperbolic depth <-> Euclidean disk radius
const rhoOfDepth = (d) => Math.tanh(d / 2);       // depth (hyperbolic) -> radius in [0,1)
const depthOfRho = (rho) => 2 * Math.atanh(Math.min(0.9999, rho));

// illustrative RELATIVE reach (not to scale): the real claim is 850 > 660.
const D660 = 2.1;   // hyperbolic depth where 660 nm has effectively faded
const D850 = 4.6;   // 850 nm reaches ~2.2x deeper (the honest ordering)
const RING_STEP = 0.8;                 // equal hyperbolic depth between rings
const RING_DEPTHS = [];
for (let d = RING_STEP; d <= 7.2; d += RING_STEP) RING_DEPTHS.push(d);

export const meta = {
  name: 'HyperbolicDepth',
  referent:
    'Light penetration in tissue as the Poincare disk: centre = skin surface, radius = tissue depth in the hyperbolic metric (d = 2 artanh rho). Equal hyperbolic depth-steps crowd exponentially toward the rim, encoding the exponential Beer-Lambert attenuation of light with depth; the rim is a depth horizon the light never fully reaches. Left lobe 660 nm (short reach, absorbed near the surface), right lobe 850 nm (reaches ~2.2x deeper). Depths are illustrative and relative (the real claim is the ordering 850 > 660), not to scale.',
  selfAssessment:
    'A genuine structural marriage: the hyperbolic metric ENCODES the exponential physics rather than being captioned onto it - equal-depth rings crowd to the rim exactly as intensity decays, and the two lobes carry the site\'s one real two-wavelength claim (850 deeper). Pure in progress (both fronts are exp() of the scroll-advanced hyperbolic depth). Honest limit: depths are illustrative, same as the linear PenetrationDepth; and it revisits the depth topic, so it earns its place only by saying what the linear column cannot (the exponential horizon).',
};

export default function HyperbolicDepth({ progress = 0 }) {
  const mountRef = useRef(null);
  const stateRef = useRef(null);
  // progress via ref so the resize/theme observers redraw at the CURRENT scroll, not
  // the value captured when the mount effect ran.
  const pRef = useRef(progress);
  pRef.current = progress;

  useEffect(() => {
    const mount = mountRef.current;
    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    mount.appendChild(canvas);
    stateRef.current = { canvas, ctx: canvas.getContext('2d'), mount };
    const onResize = () => draw();
    window.addEventListener('resize', onResize);
    // the piece reads the theme from the DOM at draw time; without scroll a theme
    // toggle would leave a stale-theme frame, so redraw when data-carbon-theme flips
    // (sanity flag). MutationObserver is available in every target browser.
    const themeObs = new MutationObserver(() => draw());
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-carbon-theme'] });
    draw();
    return () => {
      window.removeEventListener('resize', onResize);
      themeObs.disconnect();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      stateRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function draw() {
    const st = stateRef.current;
    if (!st) return;
    const { canvas, ctx, mount } = st;
    const isNight = document.documentElement.getAttribute('data-carbon-theme') === 'night';
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = mount.clientWidth || 900, H = mount.clientHeight || 520;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const p = clamp(pRef.current);
    const cx = W / 2, cy = H / 2;
    const R = Math.min(W, H) * 0.5 * 0.9;

    // scroll advances each light front from the surface to its steady reach
    const front660 = smooth(p / 0.7) * D660;
    const front850 = smooth((p - 0.05) / 0.95) * D850;

    // palette. The two wavelengths keep their site-convention false-colours in BOTH
    // modes so they stay distinct: 660 nm orange (visible red), 850 nm violet (the
    // site's NIR false-colour). Only the GROUND + ink flip with theme so the disk
    // blends into the cream day page instead of sitting in a dark box (briefs 4/13).
    const col660 = [255, 106, 44];
    const col850 = [138, 79, 235];
    const bg = isNight ? '#0b0817' : '#f4ead9';        // day = warm paper, not a dark box
    const ringCol = isNight ? 'rgba(200,180,255,' : 'rgba(120,74,36,';
    const ink = isNight ? '#d9cffb' : '#3a2412';
    const dim = isNight ? 'rgba(217,207,251,0.62)' : 'rgba(90,58,32,0.9)';

    // ground
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // clip to the disk
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.clip();
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // --- the two attenuating light lobes (left 660, right 850) ---
    // brightness at radius rho = exp(-d(rho)/reach) up to the advancing front.
    // NIGHT: additive luminous strokes on the dark ground. DAY: the same field
    // painted source-over as saturated colour fading INTO the paper (additive does
    // nothing on a light ground), so both modes read the exponential fade + the
    // 850-reaches-deeper ordering.
    ctx.globalCompositeOperation = isNight ? 'lighter' : 'source-over';
    const bands = 160;
    for (let i = 1; i <= bands; i += 1) {
      const rho = (i / bands) * 0.995;
      const d = depthOfRho(rho);
      const rp = rho * R;
      for (const [front, reach, col, side] of [
        [front660, D660 * 0.62, col660, -1],
        [front850, D850 * 0.62, col850, 1],
      ]) {
        if (d > front) continue;
        const intensity = Math.exp(-d / reach) * smooth((front - d) / 0.5);
        if (intensity < 0.01) continue;
        ctx.beginPath();
        ctx.arc(cx, cy, rp, side < 0 ? Math.PI / 2 : -Math.PI / 2, side < 0 ? 3 * Math.PI / 2 : Math.PI / 2);
        ctx.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${(intensity * (isNight ? 0.5 : 0.82)).toFixed(3)})`;
        ctx.lineWidth = (R / bands) + 1.2;
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';

    // --- concentric HYPERBOLIC depth rings (equal hyperbolic step -> crowd to rim) ---
    for (const d of RING_DEPTHS) {
      const rp = rhoOfDepth(d) * R;
      const near = d <= Math.max(front660, front850) + 0.3;
      ctx.beginPath();
      ctx.arc(cx, cy, rp, 0, TAU);
      ctx.strokeStyle = ringCol + (near ? (isNight ? 0.5 : 0.4) : (isNight ? 0.22 : 0.16)) + ')';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // vertical divider between the two lobes (the shared surface axis)
    ctx.beginPath();
    ctx.moveTo(cx, cy - R);
    ctx.lineTo(cx, cy + R);
    ctx.strokeStyle = isNight ? 'rgba(217,207,251,0.28)' : 'rgba(90,58,32,0.34)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // surface marker at centre
    ctx.beginPath();
    ctx.arc(cx, cy, 3.2, 0, TAU);
    ctx.fillStyle = ink;
    ctx.fill();

    ctx.restore(); // remove clip

    // boundary ring = the depth horizon
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.strokeStyle = isNight ? 'rgba(200,180,255,0.7)' : 'rgba(120,74,36,0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // --- labels ---
    ctx.font = '600 13px var(--mono, monospace)';
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.fillText('660 nm', cx - R * 0.5, cy + R + 22);
    ctx.fillText('850 nm', cx + R * 0.5, cy + R + 22);
    ctx.font = '600 11px var(--mono, monospace)';
    ctx.fillStyle = dim;
    ctx.fillText('visible red · absorbed near the surface', cx - R * 0.5, cy + R + 38);
    ctx.fillText('near-infrared · reaches deeper', cx + R * 0.5, cy + R + 38);
    ctx.fillText('surface', cx, cy - R - 10);
    // horizon note at the rim
    ctx.textAlign = 'left';
    ctx.fillStyle = dim;
    ctx.font = '600 10.5px var(--mono, monospace)';
    ctx.fillText('the depth horizon: equal steps crowd here, as the light fades', 8, 16);
    ctx.fillText('illustrative relative depth, not to scale', 8, H - 8);
  }

  useEffect(() => { draw(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ });

  return <div ref={mountRef} style={{ width: '100%', height: '100%', minHeight: 440 }}
    role="img"
    aria-label="A Poincare disk models tissue depth: the centre is the skin surface, radius is depth, and equal hyperbolic depth-rings crowd toward the boundary just as light intensity fades exponentially with depth. The left 660 nm lobe is absorbed near the surface; the right 850 nm near-infrared lobe reaches deeper toward the horizon. Illustrative relative depth, not to scale." />;
}
