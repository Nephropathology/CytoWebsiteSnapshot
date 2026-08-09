import React, { useEffect, useRef } from 'react';

/* Brief 16 keeper (eclipse-swap, Maurits: "very nice") given its deliberate home:
   the homepage panels<->glasses handoff. The panels SUN is occulted by the glasses
   MOON as you scroll - a warm corona flares at totality, then the sky cools to
   violet and a crescent moon remains. It IS the CytoLED brand metaphor (sun = panels
   / day, moon = glasses / night), so it needs no placeholder copy: the gallery's
   "Your day / Panels on" labels are GONE (Maurits's rule).

   PURE function of scroll progress (Lab/PinnedMech contract): 0 = the panels sun,
   1 = the glasses crescent moon. Deterministic canvas draw, no clocks. The site
   theme only TONES the sky (brighter in day, darker at night); the sun->moon story
   is the same either way, so it reads theme from the DOM at draw time and redraws
   on a theme flip. Motion-safe: a slow occultation, no rotation, no strobe. */

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const smoother = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const ss = (a, b, x) => smoother((x - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const hx = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mix = (c1, c2, t) => {
  const a = Array.isArray(c1) ? c1 : hx(c1);
  const b = Array.isArray(c2) ? c2 : hx(c2);
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
};
const css = (arr, a = 1) => `rgba(${Math.round(arr[0])},${Math.round(arr[1])},${Math.round(arr[2])},${clamp(a, 0, 1)})`;
const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

function palette(night) {
  return {
    daySkyIn: night ? '#f6cf98' : '#ffe6b4',
    daySkyOut: night ? '#a8410f' : '#c85416',
    totSkyIn: '#4a2a1c',
    totSkyOut: night ? '#0c0512' : '#120716',
    nightSkyIn: '#2a1d54',
    nightSkyOut: night ? '#0a0720' : '#160b2c',
    sunCore: '#fff7e6',
    sunEdge: '#ffb14a',
    coronaWarm: '#ffbf6a',
    coronaCool: '#b48cff',
    crescentCore: '#f2ecff',
    crescentCool: '#9e7bff',
    moonDay: ['#2a1a10', '#120a08'],
    moonTot: ['#241512', '#0b0608'],
    moonNight: ['#1c1440', '#0a0722'],
    star: '#ecdfff',
  };
}

export const meta = {
  name: 'EclipseSwap',
  referent:
    'The CytoLED panels<->glasses handoff as a solar eclipse: the panels sun is occulted by the glasses moon over scroll, a warm corona flares at totality, then the sky cools to violet and a crescent moon (the glasses) remains. Sun = panels/day, moon = glasses/night - the real brand metaphor, so no placeholder copy.',
  selfAssessment:
    'Pure in progress (moon position, coverage, corona bell, crescent carve are all closed-form in p). Faithful port of the rated gallery piece minus its "Your day / Glasses on" labels; the site theme only tones the sky. Motion-safe: slow occultation, no rotation, no flash.',
};

export default function EclipseSwap({ progress = 0 }) {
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
    const night = document.documentElement.getAttribute('data-carbon-theme') === 'night';
    const W = mount.clientWidth || 960;
    const H = mount.clientHeight || 540;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const P = palette(night);
    const p = clamp(pRef.current);

    const cx = W * 0.5;
    const cy = H * 0.47;
    const Rs = Math.min(W, H) * 0.16;
    const Rm = Rs * 1.08;
    const off = W * 0.66;

    const eIn = smoother(clamp(p / 0.5));
    let moonX;
    if (p <= 0.5) moonX = cx + (1 - eIn) * off;
    else moonX = cx - ss(0.5, 1, p) * Rm * 0.16;
    const moonY = cy;

    const d = Math.abs(moonX - cx);
    const coverage = 1 - smooth((d - (Rm - Rs)) / (2 * Rs));
    const corona = Math.exp(-Math.pow((p - 0.5) / 0.11, 2));
    const crescentAmt = ss(0.52, 0.86, p);
    const nightAmt = ss(0.5, 0.82, p);
    const starAmt = ss(0.6, 0.92, p);

    let skyIn, skyOut;
    if (p <= 0.5) {
      const t = coverage;
      skyIn = mix(P.daySkyIn, P.totSkyIn, t);
      skyOut = mix(P.daySkyOut, P.totSkyOut, t);
    } else {
      const t = nightAmt;
      skyIn = mix(P.totSkyIn, P.nightSkyIn, t);
      skyOut = mix(P.totSkyOut, P.nightSkyOut, t);
    }
    const sky = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(W, H) * 0.72);
    sky.addColorStop(0, css(skyIn));
    sky.addColorStop(1, css(skyOut));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    if (starAmt > 0.01) {
      for (let i = 0; i < 46; i++) {
        const sx = rnd(i * 3 + 1) * W;
        const sy = rnd(i * 3 + 2) * H * 0.82;
        if (Math.hypot(sx - cx, sy - cy) < Rm * 2.4) continue;
        const tw = 0.35 + 0.65 * rnd(i * 3 + 3);
        const r = 0.6 + 1.1 * rnd(i * 7 + 5);
        ctx.beginPath();
        ctx.fillStyle = css(hx(P.star), 0.5 * tw * starAmt);
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const sunLight = 1 - coverage;
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(cx, cy, Rs * 0.2, cx, cy, Rs * 3.1);
    halo.addColorStop(0, css(hx(P.sunEdge), 0.5 * sunLight));
    halo.addColorStop(0.4, css(hx(P.sunEdge), 0.22 * sunLight));
    halo.addColorStop(1, css(hx(P.sunEdge), 0));
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    ctx.globalCompositeOperation = 'source-over';
    const sunVis = Math.pow(sunLight, 0.6);
    const disc = ctx.createRadialGradient(cx - Rs * 0.15, cy - Rs * 0.15, Rs * 0.1, cx, cy, Rs);
    disc.addColorStop(0, css(hx(P.sunCore), 0.96 * sunVis));
    disc.addColorStop(0.7, css(mix(P.sunCore, P.sunEdge, 0.7), 0.9 * sunVis));
    disc.addColorStop(1, css(hx(P.sunEdge), 0.85 * sunVis));
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(cx, cy, Rs, 0, Math.PI * 2);
    ctx.fill();

    let moonHi, moonLo;
    if (p <= 0.5) { moonHi = mix(P.moonDay[0], P.moonTot[0], coverage); moonLo = mix(P.moonDay[1], P.moonTot[1], coverage); }
    else { moonHi = mix(P.moonTot[0], P.moonNight[0], nightAmt); moonLo = mix(P.moonTot[1], P.moonNight[1], nightAmt); }
    const mg = ctx.createRadialGradient(moonX - Rm * 0.3, moonY - Rm * 0.3, Rm * 0.1, moonX, moonY, Rm);
    mg.addColorStop(0, css(moonHi));
    mg.addColorStop(1, css(moonLo));
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(moonX, moonY, Rm, 0, Math.PI * 2);
    ctx.fill();

    if (corona > 0.004) {
      const warmth = p <= 0.5 ? 1 : (1 - ss(0.5, 0.82, p));
      const cCol = mix(P.coronaCool, P.coronaWarm, warmth);
      const ro = Rm * 2.5;
      ctx.globalCompositeOperation = 'lighter';
      const ring = ctx.createRadialGradient(cx, cy, 0, cx, cy, ro);
      ring.addColorStop(0, css(cCol, 0));
      ring.addColorStop(clamp((Rm * 0.82) / ro), css(cCol, 0));
      ring.addColorStop(clamp((Rm * 1.03) / ro), css(cCol, 0.85 * corona));
      ring.addColorStop(clamp((Rm * 1.5) / ro), css(cCol, 0.26 * corona));
      ring.addColorStop(1, css(cCol, 0));
      ctx.fillStyle = ring;
      ctx.fillRect(0, 0, W, H);

      const N = 40;
      for (let i = 0; i < N; i++) {
        const ang = (i / N) * Math.PI * 2;
        const longRay = i % 2 === 0;
        const len = Rm * (longRay ? 1.7 + rnd(i) * 0.7 : 1.32 + rnd(i + 99) * 0.34);
        const x0 = cx + Math.cos(ang) * Rm * 0.99;
        const y0 = cy + Math.sin(ang) * Rm * 0.99;
        const x1 = cx + Math.cos(ang) * len;
        const y1 = cy + Math.sin(ang) * len;
        const lg = ctx.createLinearGradient(x0, y0, x1, y1);
        lg.addColorStop(0, css(cCol, (longRay ? 0.5 : 0.34) * corona));
        lg.addColorStop(1, css(cCol, 0));
        ctx.strokeStyle = lg;
        ctx.lineWidth = longRay ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }

      ctx.strokeStyle = css(cCol, 0.4 * corona);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(cx, cy, Rm * 1.92, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 48; i++) {
        const ang = (i / 48) * Math.PI * 2;
        const rin = Rm * 1.86, rout = Rm * (i % 4 === 0 ? 2.02 : 1.96);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * rin, cy + Math.sin(ang) * rin);
        ctx.lineTo(cx + Math.cos(ang) * rout, cy + Math.sin(ang) * rout);
        ctx.stroke();
      }

      const dr = Math.exp(-Math.pow((p - 0.44) / 0.03, 2));
      if (dr > 0.01) {
        const gx = cx - Rm * 0.98, gy = cy;
        const gGlow = ctx.createRadialGradient(gx, gy, 0, gx, gy, Rm * 0.9);
        gGlow.addColorStop(0, css(hx(P.sunCore), 0.95 * dr));
        gGlow.addColorStop(0.4, css(hx(P.coronaWarm), 0.5 * dr));
        gGlow.addColorStop(1, css(hx(P.coronaWarm), 0));
        ctx.fillStyle = gGlow;
        ctx.beginPath();
        ctx.arc(gx, gy, Rm * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (nightAmt > 0.02) {
      ctx.globalCompositeOperation = 'lighter';
      const hr = Rm * 2.2;
      const hg = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, hr);
      hg.addColorStop(0, css(hx(P.crescentCool), 0));
      hg.addColorStop(clamp((Rm * 0.92) / hr), css(hx(P.crescentCool), 0));
      hg.addColorStop(clamp((Rm * 1.03) / hr), css(hx(P.crescentCool), 0.2 * nightAmt));
      hg.addColorStop(1, css(hx(P.crescentCool), 0));
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, W, H);
    }

    if (crescentAmt > 0.004) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(moonX, moonY, Rm, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalCompositeOperation = 'lighter';
      const lx = moonX - Rm * 0.9, ly = moonY - Rm * 0.04;
      const lg = ctx.createRadialGradient(lx, ly, Rm * 0.02, lx, ly, Rm * 1.5);
      lg.addColorStop(0, css(hx(P.crescentCore), 1.0 * crescentAmt));
      lg.addColorStop(0.34, css(hx(P.crescentCool), 0.9 * crescentAmt));
      lg.addColorStop(0.7, css(hx(P.crescentCool), 0.34 * crescentAmt));
      lg.addColorStop(1, css(hx(P.crescentCool), 0.1 * crescentAmt));
      ctx.fillStyle = lg;
      ctx.fillRect(moonX - Rm, moonY - Rm, Rm * 2, Rm * 2);
      ctx.globalCompositeOperation = 'source-over';
      const shOff = Rm * (0.08 + 0.3 * crescentAmt);
      const shR = Rm * 1.02;
      const sg = ctx.createRadialGradient(
        moonX + shOff - Rm * 0.3, moonY - Rm * 0.3, Rm * 0.1,
        moonX + shOff, moonY, shR,
      );
      sg.addColorStop(0, css(moonHi, crescentAmt));
      sg.addColorStop(1, css(moonLo, crescentAmt));
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(moonX + shOff, moonY, shR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.globalCompositeOperation = 'source-over';
    const vig = ctx.createRadialGradient(cx, cy, Math.min(W, H) * 0.3, cx, cy, Math.hypot(W, H) * 0.62);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;

    // the panels->glasses caption, drawn on-canvas so it rides the sky (no
    // placeholder "Your day" copy - the sun/moon ARE the products)
    const sunLabel = 1 - ss(0.06, 0.4, p);
    const moonLabel = ss(0.6, 0.92, p);
    ctx.textAlign = 'center';
    ctx.font = '600 12.5px var(--mono, monospace)';
    ctx.save();
    ctx.shadowColor = 'rgba(10,4,20,0.85)';   // dark backing so the label reads on the bright day sky too
    ctx.shadowBlur = 8;
    if (sunLabel > 0.01) {
      ctx.fillStyle = css(hx('#fff0d6'), 0.95 * sunLabel);
      ctx.fillText('THE SUN · PANELS', cx, H - 26);
    }
    if (moonLabel > 0.01) {
      ctx.fillStyle = css(hx('#ddd0ff'), 0.95 * moonLabel);
      ctx.fillText('THE MOON · GLASSES', cx, H - 26);
    }
    ctx.restore();
  }

  useEffect(() => { draw(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ });

  return <div ref={mountRef} style={{ width: '100%', height: '100%', minHeight: 440 }}
    role="img"
    aria-label="A solar eclipse as the CytoLED handoff: the panels sun is occulted by the glasses moon, a warm corona flares at totality, then a violet crescent moon remains as night falls." />;
}
