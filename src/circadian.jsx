import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/* CIRCADIAN ENGINE (shared by both variants).
   ── z=0 (hard UI): isDay is DISCRETE. The theme is `white` (day) or `g100`
      (night) and only flips when the real boundary is crossed, so text/bg are
      ALWAYS high-contrast. The visual flip is a fast ~700ms CSS color crossfade
      (see index.scss .theme-flip) — never a 50-min low-contrast blend, never a
      hard snap. (round-3 fix)
   ── z<0 (organic ambiance): `--amb` (0 noon → 1 midnight) drives per-section
      backgrounds, with hue routed the dusk path (orange→red→magenta→violet) so
      it NEVER desaturates through grey/mud. (round-3 fix)
   ── override: a manual day/night/time pick persists across pages for ~2 DAYS,
      then releases back to circadian.
   ── LOCATION (2026-07-02): sunrise/sunset are the viewer's REAL local times,
      derived from an IP geolocation lookup + a solar calc. Both the theme flip
      and the dial arc read this single source, so they can never disagree. Falls
      back to the fixed FALLBACK_SUNRISE/SUNSET if the lookup or calc fails. */

const FALLBACK_SUNRISE = 6.5, FALLBACK_SUNSET = 21.0, KEY = 'cyto-override-v2', TWO_DAYS = 172800000, TAU = Math.PI * 2;
const Ctx = createContext(null);
export const useCircadian = () => useContext(Ctx);
const q = new URLSearchParams(window.location.search);
const FORCED = q.get('mode'), T = q.get('t');

function realMinutes() {
  if (T && /^\d{1,2}:\d{2}$/.test(T)) { const p = T.split(':'); return (+p[0]) * 60 + (+p[1]); }
  const d = new Date(); return d.getHours() * 60 + d.getMinutes();
}
const isDayAt = (m, sr, ss) => { const h = m / 60; return h >= sr && h < ss; };
const label = (m) => { const h = ((m / 60) | 0) % 24, mm = (m % 60) | 0; return `${h < 10 ? '0' : ''}${h}:${mm < 10 ? '0' : ''}${mm}`; };
const nightness = (m) => 0.5 + 0.5 * Math.cos((m / 1440) * TAU); // noon=0, midnight=1

/* Sunrise/sunset for a lat/lng on a given date, returned as LOCAL decimal hours
   (SunCalc-core algorithm; verified vs known Amsterdam/NYC times to within ~2min).
   Uses the browser's local timezone for the hour conversion — consistent with
   realMinutes(), which also reads the clock in local time. Returns NaN for polar
   day/night (caller falls back). */
function sunTimes(lat, lng, date) {
  const rad = Math.PI / 180, dayMs = 86400000, J1970 = 2440588, J2000 = 2451545;
  const toDays = (d) => (d.valueOf() / dayMs - 0.5 + J1970) - J2000;
  const e = rad * 23.4397;
  const solarMeanAnomaly = (d) => rad * (357.5291 + 0.98560028 * d);
  const eclipticLongitude = (M) => { const C = rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)); return M + C + rad * 102.9372 + Math.PI; };
  const J0 = 0.0009;
  const approxTransit = (Ht, lw, n) => J0 + (Ht + lw) / (2 * Math.PI) + n;
  const solarTransitJ = (ds, M, L) => J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
  const hourAngle = (h, phi, dec) => Math.acos((Math.sin(h) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec)));
  const fromJulian = (J) => new Date((J + 0.5 - J1970) * dayMs);
  const lw = rad * -lng, phi = rad * lat, d = toDays(date);
  const n = Math.round(d - J0 - lw / (2 * Math.PI));
  const ds = approxTransit(0, lw, n);
  const M = solarMeanAnomaly(ds), L = eclipticLongitude(M), dec = Math.asin(Math.sin(e) * Math.sin(L));
  const Jnoon = solarTransitJ(ds, M, L);
  const w = hourAngle(-0.833 * rad, phi, dec);
  const Jset = solarTransitJ(approxTransit(w, lw, n), M, L);
  const Jrise = Jnoon - (Jset - Jnoon);
  const toLocalH = (dt) => dt.getHours() + dt.getMinutes() / 60 + dt.getSeconds() / 3600;
  return { sunrise: toLocalH(fromJulian(Jrise)), sunset: toLocalH(fromJulian(Jset)) };
}

/* ROUND 8 gate 4 — VISIBLE intra-mode grading. The page background grades through
   phase-specific colours WITHIN each mode (morning≠midday≠dusk; night grades too),
   while the light↔dark switch stays a HARD flip at sunrise/sunset (day stops are all
   light → dark text AA; night stops all dark → light text). */
/* Night-2 foundation: lawful day arc (white/grey noon, amber dusk; hue h28-40 only) */
const DAY_STOPS = [[6, [250, 236, 220]], [9, [248, 242, 236]], [13, [246, 245, 243]], [16.5, [249, 240, 230]], [19, [251, 232, 212]], [21, [250, 226, 202]]];
const NIGHT_STOPS = [[0, [9, 7, 19]], [4, [12, 12, 34]], [6, [12, 12, 34]], [21, [33, 16, 52]], [24, [9, 7, 19]]];                                                // deep indigo ↔ dusk violet (more saturated)
function lerpStops(h, stops) {
  if (h <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) { if (h <= stops[i][0]) { const a = stops[i - 1], b = stops[i], t = (h - a[0]) / (b[0] - a[0]); return a[1].map((v, k) => Math.round(v + (b[1][k] - v) * t)); } }
  return stops[stops.length - 1][1];
}
const phaseBg = (m, isDay) => { const c = lerpStops(m / 60, isDay ? DAY_STOPS : NIGHT_STOPS); return `rgb(${c[0]},${c[1]},${c[2]})`; };

/* GPT-5.6 sanity 2026-07-23: centralized ref-counted theme-scrub (the class
   that suppresses the 700ms crossfade while a time control is dragged) with
   global safety clears - a missed pointerup, blur, tab switch or unmount can
   never leave the page stuck transition-free. */
let scrubCount = 0;
export function beginThemeScrub() {
  scrubCount += 1;
  document.documentElement.classList.add('theme-scrub');
}
export function endThemeScrub() {
  scrubCount = Math.max(0, scrubCount - 1);
  if (scrubCount === 0) document.documentElement.classList.remove('theme-scrub');
}
export function clearThemeScrub() {
  scrubCount = 0;
  document.documentElement.classList.remove('theme-scrub');
}
if (typeof window !== 'undefined') {
  window.addEventListener('blur', clearThemeScrub);
  window.addEventListener('pagehide', clearThemeScrub);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearThemeScrub(); });
}

/* Maurits 2026-07-24: the 2-day persisted override meant one touch of the
   theme toggle froze the site's clock for days ("the page doesn't load in
   the current time of day"). Overrides are SESSION-scoped now: they hold
   across pages within a visit and the next visit opens on the real clock.
   Any old localStorage override is cleared on load. */
function readOverride() {
  try { localStorage.removeItem(KEY); } catch (_) { /* legacy cleanup */ }
  try {
    const raw = sessionStorage.getItem(KEY); if (!raw) return null;
    const o = JSON.parse(raw);
    if (!o || typeof o.m !== 'number' || typeof o.ts !== 'number') return null;
    if (Date.now() - o.ts > TWO_DAYS) { sessionStorage.removeItem(KEY); return null; }
    return o.m;
  } catch (_) { return null; }
}

export function CircadianProvider({ children }) {
  const { pathname } = useLocation();          // re-applies theme/bg on EVERY client-side nav
  const [override, setOv] = useState(() => readOverride());
  const [tick, setTick] = useState(0);
  // viewer's real sunrise/sunset (IP geo + solar calc); fixed fallback until resolved
  const [sun, setSun] = useState({ sunrise: FALLBACK_SUNRISE, sunset: FALLBACK_SUNSET });
  // advance real time. brief 24 (no mode hot-flips mid-page): the tick no longer
  // releases an expired override mid-session - expiry is honoured at the next page
  // load (readOverride at init), so the theme never jumps while someone is reading.
  useEffect(() => { const id = setInterval(() => setTick((t) => t + 1), 30000); return () => clearInterval(id); }, []);

  // SUN TIMES (v11 H-02, 2026-08-03): the ipapi.co IP-geolocation call is GONE -
  // it was the bundle's only third-party request (privacy + the zero-third-party
  // law) and its CORS failure was common anyway. Real seasonal sunrise/sunset are
  // computed LOCALLY from fixed primary-market coordinates (Amsterdam 52.37N
  // 4.90E) and the real date - no network, no permission prompt, still moves
  // through the year. Per-visitor coordinates can return as an edge-injected
  // hint at Shopify go-live (theme conversion), never as a client-side lookup.
  useEffect(() => {
    const t = sunTimes(52.37, 4.90, new Date());
    if (isFinite(t.sunrise) && isFinite(t.sunset) && t.sunset > t.sunrise) {
      setSun({ sunrise: t.sunrise, sunset: t.sunset });
    }
  }, []);

  /* Maurits 2026-07-23 (dial-drag flicker): a drag fired setOverride up to
     60x/s - each call was a synchronous localStorage write plus a whole-app
     re-render. Updates now coalesce to one per animation frame and the
     persist is debounced to the drag's end. */
  const pendingOv = useRef(null);
  const ovRaf = useRef(0);
  const ovSave = useRef(0);
  const ovLast = useRef(0);
  const setOverride = useCallback((m) => {
    const v = ((Math.round(m) % 1440) + 1440) % 1440;
    pendingOv.current = v;
    /* v7 finding 7: a PURELY rAF-deferred apply breaks the controlled
       header range for keyboard steps - React restores the stale prop
       value into the DOM before the deferred state lands, and the
       trailing change event re-syncs state to the clobbered value. The
       FIRST call in a burst now applies synchronously (keyboard just
       works); only rapid follow-ups (drags) coalesce to one per frame. */
    const now = performance.now();
    if (!ovRaf.current && now - ovLast.current > 50) {
      ovLast.current = now;
      setOv(v);
    } else if (!ovRaf.current) {
      ovRaf.current = requestAnimationFrame(() => {
        ovRaf.current = 0;
        ovLast.current = performance.now();
        if (pendingOv.current != null) setOv(pendingOv.current);
      });
    }
    clearTimeout(ovSave.current);
    ovSave.current = setTimeout(() => {
      try { sessionStorage.setItem(KEY, JSON.stringify({ m: pendingOv.current, ts: Date.now() })); } catch (_) {}
    }, 400);
  }, []);
  const clearOverride = useCallback(() => { setOv(null); try { sessionStorage.removeItem(KEY); } catch (_) {} }, []);

  const value = useMemo(() => {
    const eff = override != null ? override : realMinutes();
    const isDay = FORCED ? FORCED === 'day' : isDayAt(eff, sun.sunrise, sun.sunset);
    // GRADE PINNING (2026-07-08): when ?mode= forces a theme, the continuous grade must NOT
    // keep tracking the real clock (dusk verification shots rendered "day" mode pink). Forced
    // day grades as canonical MIDDAY (solar noon); forced night as canonical MIDNIGHT. Without
    // ?mode (real clock or slider override) gradeMin === effMin — behavior unchanged.
    const gradeMin = FORCED ? (FORCED === 'day' ? ((sun.sunrise + sun.sunset) / 2) * 60 : 0) : eff;
    const forceNight = pathname.startsWith('/k');                 // K (Coherence) stays dark
    // ONE source of truth for the theme — both the <html> data-carbon-theme attribute AND
    // App.jsx's Carbon <GlobalTheme> read this, so the custom token block and Carbon's own
    // component tokens can never desync (sanity-review catch on the dual mechanism).
    const carbonTheme = (forceNight || !isDay) ? 'g100' : 'white';
    return {
      effMin: eff, gradeMin, isDay, nightness: nightness(gradeMin), overrideMin: override, hasOverride: override != null,
      setOverride, clearOverride, label: label(eff), sunrise: sun.sunrise, sunset: sun.sunset, forced: !!FORCED,
      forceNight, carbonTheme,
    };
    // `tick` keeps the live clock honest (GPT-5.6 sanity catch: without it the
    // memo cached realMinutes() forever and the readout froze at load time).
    // The designed sunrise/sunset boundary flip therefore still happens on the
    // real clock; brief 24's fixes target the SURPRISE flips (arc clicks,
    // cross-tab overrides, mid-session expiry), not the circadian boundary.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [override, setOverride, clearOverride, pathname, sun, tick]);

  // ROUND 7: official Carbon theming swap — set data-carbon-theme on <html> so the
  // theme() token blocks ([data-carbon-theme='white'|'night']) apply at runtime.
  // 2026-06-29 (critique C21): TWO fixes. (1) Variant C used to FORCE 'night' regardless of
  // clock, so its Day toggle "did nothing" — C now follows the real day/night state like
  // A/B (its day look is the warm-cinematic override in index.scss); only K (Coherence,
  // not in this review) stays forced-dark. (2) The old apply() was driven by a `hashchange`
  // listener, which React-Router <Link> nav (pushState) does NOT fire — so the theme LEAKED
  // from the previous page on client-side navigation (the "navigation-path-dependent /
  // stuck" bug). It's now keyed on useLocation().pathname, so it re-applies deterministically
  // on EVERY route change + initial load. useLayoutEffect (not useEffect) so the attribute is
  // written BEFORE the browser paints — no one-frame flash of the wrong theme (sanity-review).
  useLayoutEffect(() => {
    const prev = document.documentElement.getAttribute('data-carbon-theme');
    const next = value.carbonTheme === 'white' ? 'white' : 'night';
    document.documentElement.setAttribute('data-carbon-theme', next);
    /* V5-02 (audit): the night->day flip inverts text/ground polarity, and
       ANY continuous crossfade schedule bottoms out near sqrt(endpoint
       contrast) ~2.8:1 while the two luminances cross (measured 2.37:1 in
       the first 220ms; a masking veil made the METRIC worse - it washes
       the glyphs too). The working cure is glyph-level: during the flip
       the hero copy wears a transient dark halo, so pale glyphs keep a
       dark edge while the ground lightens underneath. Night-ward keeps
       the plain crossfade (measured clean >=7.9:1: dark arrives under
       still-dark text, no crossing). */
    if (next === 'night' || document.documentElement.classList.contains('theme-scrub')) {
      /* rapid reversal or an active scrub: drop any live halo immediately */
      document.documentElement.classList.remove('cyto-flip2day');
      clearTimeout(window.__cytoFlipT);
    }
    if (prev === 'night' && next === 'white'
        && !document.documentElement.classList.contains('theme-scrub')) {
      const el = document.documentElement;
      el.classList.remove('cyto-flip2day');
      /* restart on rapid double flips */
      void document.body.offsetWidth;
      el.classList.add('cyto-flip2day');
      clearTimeout(window.__cytoFlipT);
      window.__cytoFlipT = setTimeout(() => el.classList.remove('cyto-flip2day'), 760);
    }
  }, [value.carbonTheme]);

  // z<0 ambiance: continuous amb + dusk-path hue + sun/moon arc position. NO grey midpoint.
  useEffect(() => {
    const root = document.documentElement.style;
    const h = value.gradeMin / 60;                            // grade-pinned under ?mode= (see above)
    const amb = value.nightness;                              // 0 day → 1 night
    root.setProperty('--amb', amb.toFixed(3));
    // Night-2 foundation: theme-split hue (day warm 32->12deg; night violet -60->-95deg)
    const hue = value.isDay && !value.forceNight ? 32 - amb * 20 : -60 - amb * 35;
    root.setProperty('--bg-hue', hue.toFixed(1) + 'deg');
    const dayFrac = Math.min(1, Math.max(0, (h - value.sunrise) / (value.sunset - value.sunrise)));
    root.setProperty('--sun-x', (8 + dayFrac * 84).toFixed(1) + '%');
    root.setProperty('--sun-y', (74 - Math.sin(dayFrac * Math.PI) * 56).toFixed(1) + '%'); // arc: low→high→low
    root.setProperty('--moon-x', (92 - (1 - dayFrac) * 84).toFixed(1) + '%');
    // VISIBLE intra-mode grading: override the page background with the phase colour
    // (stays light in day / dark at night, so the sunrise/sunset flip is still hard).
    // Variant K is always dark, so it always grades through the NIGHT stops; C now follows
    // the real day/night state (critique C21). Keyed on pathname so it re-grades on nav.
    const bg = phaseBg(value.gradeMin, value.forceNight ? false : value.isDay);
    root.setProperty('--cds-background', bg);
    root.setProperty('--bg', bg);
  }, [value.gradeMin, value.nightness, value.isDay, value.forceNight, value.sunrise, value.sunset]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
