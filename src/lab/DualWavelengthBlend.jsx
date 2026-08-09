import React, { useEffect, useRef } from 'react';

/* NEW animation in the category Maurits liked (concentric-ring / radial mandala,
   warm-to-cool, on-brand), married to a real product fact: every CytoLED panel
   emits BOTH 660 nm and 850 nm, in a fixed ~1.3 : 1 ratio (more visible red than
   near-infrared). This shows that literally: from the LED at the centre, two
   families of concentric wavefronts radiate - orange 660 nm and violet 850 nm -
   the 660 rings carrying ~1.3x the amplitude of the 850 rings, interleaved a
   half-wavelength apart, combining into one warm field.

   PURE function of scroll progress (Lab/PinnedMech contract): scroll drives the
   wavefronts outward from the source. Deterministic, no clocks. Reads theme from
   the DOM (tones the ground only; the two wavelength colours are literal). Motion-
   safe: a slow single outward emanation, no rotation, no strobe. */

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

// real ratio: 660 nm is ~1.3x the 850 nm (from realdata "660 + 850 nm in a fixed 1.3:1 ratio")
const AMP_660 = 1.3, AMP_850 = 1.0;
const RINGS = 11;

export const meta = {
  name: 'DualWavelengthBlend',
  referent:
    'Every CytoLED panel emits 660 nm AND 850 nm in a fixed ~1.3:1 ratio: from the LED at the centre two families of concentric wavefronts radiate, orange 660 nm at ~1.3x the amplitude of the violet 850 nm, interleaved a half-wavelength apart and combining into one warm field. The ratio is the real spec (realdata), the colours are literal.',
  selfAssessment:
    'Pure in progress (each wavefront radius and brightness is closed-form in the scroll-advanced front). New concept (the dual-wavelength 1.3:1 blend) in the rated concentric-ring style; ties to a real spec no other piece animates. Motion-safe: slow outward emanation, no rotation, no flash.',
};

export default function DualWavelengthBlend({ progress = 0 }) {
  const mountRef = useRef(null);
  const stateRef = useRef(null);
  const pRef = useRef(progress);
  pRef.current = progress;

  useEffect(() => {
    const mount = mountRef.current;
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'width:100%;height:100%;display:block';
    mount.appendChild(canvas);
    stateRef.current = { canvas, ctx: canvas.getContext('2d'), mount };
    const onResize = () => draw();
    window.addEventListener('resize', onResize);
    const obs = new MutationObserver(() => draw());
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-carbon-theme'] });
    draw();
    return () => { window.removeEventListener('resize', onResize); obs.disconnect(); if (canvas.parentNode) canvas.parentNode.removeChild(canvas); stateRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function draw() {
    const st = stateRef.current;
    if (!st) return;
    const { canvas, ctx, mount } = st;
    const night = document.documentElement.getAttribute('data-carbon-theme') === 'night';
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = mount.clientWidth || 900, H = mount.clientHeight || 520;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const p = clamp(pRef.current);
    const cx = W * 0.5, cy = H * 0.52;
    const maxR = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.02;
    const front = smooth(p) * 1.12;          // the wavefront sweep (past the corner by p=1)

    const bg = night ? '#0b0817' : '#f4ead9';
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // warm central source glow (the LED)
    const src = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.5);
    src.addColorStop(0, night ? 'rgba(255,150,80,0.5)' : 'rgba(255,150,70,0.45)');
    src.addColorStop(0.4, night ? 'rgba(255,110,60,0.12)' : 'rgba(255,120,60,0.14)');
    src.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalCompositeOperation = night ? 'lighter' : 'source-over';
    ctx.fillStyle = src;
    ctx.beginPath(); ctx.arc(cx, cy, maxR * 0.5, 0, TAU); ctx.fill();

    // two ring families: 660 (orange) and 850 (violet), interleaved a half-step,
    // 660 carrying 1.3x the amplitude. Additive at night, source-over on paper.
    const draw660 = night ? 'lighter' : 'source-over';
    for (let i = 1; i <= RINGS; i += 1) {
      for (const [wl, amp, col, phase] of [
        ['660', AMP_660, night ? [255, 120, 56] : [230, 92, 24], 0],
        ['850', AMP_850, night ? [168, 116, 255] : [122, 70, 200], 0.5],
      ]) {
        const rNorm = (i - phase) / RINGS;
        if (rNorm <= 0) continue;
        const rp = rNorm * maxR;
        // brightness: only rings the front has reached, faded by inverse-square-ish falloff
        const reached = smooth((front - rNorm) / 0.14);
        if (reached <= 0.01) continue;
        const falloff = amp / (1 + Math.pow(rNorm * 2.4, 2));
        const a = clamp(reached * falloff * (night ? 1.3 : 1.1));
        if (a <= 0.008) continue;
        ctx.globalCompositeOperation = draw660;
        // soft halo
        ctx.globalAlpha = clamp(a * 0.4);
        ctx.strokeStyle = `rgb(${col[0]},${col[1]},${col[2]})`;
        ctx.lineWidth = 7 * amp;
        ctx.beginPath(); ctx.arc(cx, cy, rp, 0, TAU); ctx.stroke();
        // crisp core
        ctx.globalAlpha = clamp(a);
        ctx.lineWidth = 1.5 * amp;
        ctx.beginPath(); ctx.arc(cx, cy, rp, 0, TAU); ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;

    // the LED source dot
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, TAU);
    ctx.fillStyle = night ? '#ffe6c8' : '#3a2412';
    ctx.fill();

    // labels: the two wavelengths + the ratio
    const ink = night ? '#e7ddff' : '#3a2412';
    const dim = night ? 'rgba(210,196,250,0.7)' : 'rgba(100,66,38,0.85)';
    ctx.textAlign = 'left';
    ctx.font = '600 13px var(--mono, monospace)';
    // 660 swatch + label
    ctx.fillStyle = night ? '#ff8a4c' : '#c8500e';
    ctx.fillRect(20, 22, 12, 12);
    ctx.fillStyle = ink; ctx.fillText('660 nm  visible red', 40, 32);
    ctx.fillStyle = dim; ctx.font = '600 11px var(--mono, monospace)';
    ctx.fillText('amplitude ×1.3', 40, 48);
    // 850 swatch + label
    ctx.font = '600 13px var(--mono, monospace)';
    ctx.fillStyle = night ? '#a884ff' : '#7a46c8';
    ctx.fillRect(20, 62, 12, 12);
    ctx.fillStyle = ink; ctx.fillText('850 nm  near-infrared', 40, 72);
    ctx.fillStyle = dim; ctx.font = '600 11px var(--mono, monospace)';
    ctx.fillText('amplitude ×1', 40, 88);
    // ratio note bottom-right
    ctx.textAlign = 'right';
    ctx.font = '600 12px var(--mono, monospace)';
    ctx.fillStyle = dim;
    ctx.fillText('a fixed 1.3 : 1 blend, from one board', W - 16, H - 14);
  }

  useEffect(() => { draw(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ });

  return <div ref={mountRef} style={{ width: '100%', height: '100%', minHeight: 440 }}
    role="img"
    aria-label="Two families of concentric wavefronts radiate from the LED at the centre: orange 660 nm at 1.3 times the amplitude of the violet 850 nm near-infrared, interleaved and combining into one warm field, the fixed 1.3 to 1 blend the panels emit." />;
}
