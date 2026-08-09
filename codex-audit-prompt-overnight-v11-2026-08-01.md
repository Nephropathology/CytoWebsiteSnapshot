# CytoLED overnight deep audit v11 — 2026-08-01 (dispute settlement + new-surface regression + performance/first-packet + resilience + commerce + time engine)

You are running an OVERNIGHT pass on the CytoLED storefront. Serve `variant-a-text-2026-07-29/dist/` over local HTTP from the PROJECT ROOT (absolute `/forge-assets/...` URLs; Range-capable server required for videos). Budget **6-8 hours**, phased; finish each phase's report section before starting the next so a crash never loses the night. **Timebox law (Sol): the per-phase budgets below are HARD. When a box expires, mark the remaining rows `not-run (timebox)` and move on - an honestly truncated phase beats nine shallow checkbox phases.** All performance numbers are LOCAL-SERVING — say so in the report. Pin the build first (hash `index.html` + the two `index-*` assets, copy dist/ to an immutable audit origin) — a mid-audit rebuild polluted v10; do not let that recur.

Since v10, this build shipped (commits `b8f424e..957e811`): M-04 slider aria-valuetext, M-03 contact focus-first-error, F2 video lifecycle on a dead component, F5 dead-CSS purge, M-01 fixed by root cause (a dead `repeat(6,1fr)` re-assertion source-order-killed the <=480 thumb auto-fill; min-content forced viewport expansion at 280), M-02 closed measured-not-a-defect (44px `::after` hit discs, full-grid 13/13), an H-01 attribution doc (real 0.197@320 throttled from an A->B->A late-boot double-apply; YOUR 0.263@390 unreproduced, severity open), and **40 new variants**: BGs s10/h7/ap19/cb9/du5 + the hyperbolic five hy12-16 (Geodesic sway = oscillating Mobius translation, Horocycle rain = half-plane metric fall, Honeycomb anneal = {4,3,5} distance-shell crystallization with a STATIC camera, Horolation = parabolic isometry, Pseudosphere lamp = light sweep on a tractricoid; NONE animate by spinning the picture - verify that claim), buy b37-39, cards k20-22, cart c18-20, graph g23-25, mela m14-16, orbs o23-25 (GL presets + DOM-lite), hero h11-13, dial w11-13, fam f17-19, depth d41-43. ALSO since v10: a LIVENESS pass found 15 backgrounds that did not visibly animate (the whole halo family, three slow-suns, f2/f3/f6, hy7, du2, plus first-pass ap19/du5) - all were given legible motion (embers, radial breath + luminance ripple, comet trails, rate corrections). Two standing suites were added: _verify-bg-liveness.mjs (temporal floor, every variant) and _verify-bg-dials-live.mjs (in-motion dial response vs self-motion churn).

**Standing method laws** (violations were real past bugs): drive the live lab UI; variant-state files clobber seeded localStorage at boot; the clock override needs `{m, ts}`; theme-force via the slider, never the attribute; un-hover before resting reads; scroll into view before hovering; let 240ms transitions settle; disable HTTP cache; true device-metrics emulation for phone widths; canvas motion is measured (rad/s, flash Hz), never eyeballed.

## Phase A — regression table (~45min; every row: confirmed-fixed / regressed / not-testable+why)
1. M-01: `#/glasses` AND `#/panels` at 280/320/390 true metrics — documentElement.scrollWidth == innerWidth == device width; thumbs >=44px; glasses wraps to 2 rows at 280.
2. M-02 (dispute row — measure BOTH ways): visible orb box sizes AND the pointer-accepting extent at 280/320. State both numbers explicitly. The builder claims box 33.9-39.8px but hit extent exactly 44x44 with zero foreign occluders (13/13 disc grid). STANDARDS NOTE (Sol correction): WCAG 2.2 SC 2.5.8 Target Size (Minimum) requires **24x24 CSS px**; 44px is SC 2.5.5 Enhanced / platform guidance and is THIS PROJECT'S stricter standing floor - cite it as the project law, not as 2.5.8. Method: real pointer dispatch at DPR-aware page coordinates (not synthetic element clicks), boundary sweep at the disc edge. Confirm or refute the HIT EXTENT.
3. M-03: contact empty submit focuses Name; invalid email focuses Email; status line announces; corrections do not steal focus.
4. M-04: header time slider exposes aria-valuetext as clock time and updates on arrow step.
5. The 3 OPEN a11y structurals: lab-strip-in-landmark, duplicate menu-button id, language-button visible label — still present? (They are known-open; row is for tracking, not re-discovery.)
6. v10 holds: boot re-assert protocol (file wins after >3s; 2-3s live pick NOT reverted; blocked/hung state request warns and boot proceeds), hero poster-first lifecycle, SAVE-ALL tier protection, FAQ brand hover, B27 press != hover.

## Phase B — the 390 CLS dispute: SETTLE IT (~45min; this is a measurement-methods dispute, method is everything)
Your v10 number: 0.263@390x844. The builder's, on HEAD: 0 unthrottled, 0.0006@390 / 0.1969@320 under 6x CPU + Fast-3G, observer installed pre-document, device metrics set BEFORE navigation.
1. Re-measure `#/` H8 CLS at 390x844 and 320x568 with the method PINNED: (a) device metrics applied before navigation starts — state HOW your runtime guarantees this; (b) buffered `layout-shift` PerformanceObserver registered before any document script; (c) report EVERY entry: startTime, value, source nodes, previousRect->currentRect; (d) run unthrottled AND throttled (state your throttle mechanism; if you cannot throttle, say so).
2. Test the font-threshold hypothesis (Sol's): delay/block font responses until after the variant-state fetch completes, then release — does a late font arrival re-wrap the H1 at 390 and produce a large shift?
3. Method hardening (Sol): **n>=5 runs per condition on a CLEAN profile each run**, report the distribution (min/median/max), never a single sample; include CDP/log evidence that metrics + observer preceded navigation, or say you cannot prove ordering. Hypothesis order if 0.263 does not reproduce: (a) **stale build/cache in the v10 run** (the mid-audit rebuild incident is documented - hash the bundle you are measuring against your pinned copy), (b) boot-timing difference (the A->B->A double-apply landing differently in your runtime), (c) font arrival (the font-block test shows PLAUSIBILITY only, never attribution).
4. Verdict line required: "my v10 0.263@390 reproduces under [conditions]" OR "does not reproduce; v10 number attributed to [mechanism, with evidence class]". If neither is establishable, say exactly what blocked it.

## Phase C — performance, first-packet, fallback (~1.5h)
1. **First-packet audit**: `index.html` is ~2.3KB. Dump the first 14KB of the critical path per key route: what paints from packet one alone? What COULD (inline critical CSS + H8 geometry reservation — the planned H-01 fix)? Report bytes-before-first-paint and the render-blocking chain (CSS ~147KB gz + which of the 19 woff2 fonts actually fetch pre-paint, per route).
2. **CSS split map (H-02 prep)**: coverage-profile `#/`, `#/panels`, `#/glasses`, `#/science`, `#/faq` — % of the 1.23MB sheet actually used per route. CAVEAT (Sol): coverage means UNEXERCISED in that session, not dead - hover/focus/theme/variant states inflate the truly-needed set; deliver it as a CANDIDATE list with that label, never a delete list. Name the biggest unexercised blocks (lab/preview skins expected to dominate).
3. **Cold + warm waterfalls** — TRIMMED per Sol: `#/` and `#/panels` only, Fast-3G+6x only (one Slow-3G spot-check on `#/` if time remains); first paint, LCP element+time, CLS, TBT, bytes-pre-paint. n>=3 runs, report spread. Compare v9/v10 numbers where they exist and attribute deltas to shipped work. If your runtime cannot throttle, mark not-testable - the local harness owns it.
4. **Fallback/tier matrix live**: 4GB/4-core -> bgq lite + glass lite + video MOTION; <=2GB -> min/lite/still; saveData/3g on strong -> stills. Per-category user-choice pins honored. Governor: under sustained heavy load (HY10 SPD16 DEN3.5 + throttle) it ENGAGES (half-rate), demotes ONCE with breadcrumb, does NOT demote user-chosen bgq, self-heals on reload — this has never been observed live; if your runtime still cannot throttle, mark it not-testable - host-load pressure is NOT valid throttling (Sol); anything observed under it is reported as observational only, never pass/fail.
5. **Transfer discipline**: cold `#/` — poster paints before any large video transfer; no video bytes at all under stills tier; largest images have thumbs actually used.

## Phase D — the 35 new variants, PROBE-DISTRUST regression (~1.5h)
Priority order (Sol scope ruling): rows 1 and 3 are MUST-COMPLETE (motion safety + long-watch are the photosensitive/quality laws); rows 2/4/6 are QUOTA'D spot-checks - minimum 3 of 5 BGs' dials, 6 of 15 skins, name what you skipped; row 5 full.
The builder's own suites verified these (dial audit, fingerprints, orbs battery, smudge watch, interaction states). Your job is INDEPENDENT verification — do NOT reuse his probe logic; measure with your own method. Divergence between your measurement and his committed probe claims is itself a top-value finding (it means a probe oracle is wrong).
1. Motion law on the new BGs at SPD 16: H7 ring emission + AP19 landing flashes + HY13 lock flashes + HY14 shell fronts + HY16 sweep at a fixed point <=3Hz; CB9 rotation <=0.2 rad/s (capped clock claim: 0.198); HY12/HY15 are OSCILLATING ISOMETRIES on the plain clock - measure their peak pattern speed at SPD 16 against the cubicflight boost precedent (~1.0 units/s). MEASURE, don't trust the comments.
1b. LIVENESS spot-check (the new law): pick any 6 backgrounds incl 2 of the fixed 15 (halo h3, slow-sun s5 suggested) and 2 hyperbolic - each must show unmistakable visible animation within 10s at SPD 1 by your own method.
2. New BG dials respond (spot-check 3 dials x 5 BGs) + FAM theme purity day/night + lite/min tiers actually thin them + MIN is truly static.
3. Orbs o23-25: GL renders (not fallback), identities distinct from each other AND from o18/o21/o19/o20 by eye + pixel sample, 60s watch each for returning smudges / off-palette wedges; DOM-lite engine (orbeng dom) shows three distinct materials.
4. The 15 skins: hover/focus/active/Added in BOTH themes for b37-39 (b37's night hover is explicit — verify it survives night base rules); k20-22 + c18-20 + g23-25 + m14-16 render distinctly and glass-lite kills their blurs.
5. Hero h11-13 at 320/390/430: text never intersects the stage, no overflow, readout/eyebrow placement per label, dial still draggable, keyboard contract intact.
6. Depth d41-43: band ordering/labels unchanged (truth law), only lighting/material differs; chip gap law still holds at weird sizes.

## Phase E — resilience / chaos (~1h)
1. Lazy route chunk 404 (block `ContentPage-*.js`, navigate to `#/faq`): ErrorBoundary or white screen? Recovery on unblock?
2. All font requests blocked: layout sane, no infinite FOIT, CLS impact.
3. One video 404 + poster 404: layout holds, no broken-media icons in the hero.
4. localStorage unavailable (inject a throwing shim before load): boot completes, defaults apply, no crash loop; same for sessionStorage (the clock override path).
5. Offline mid-session: navigate routes (hash router should work), then interact; restore network and confirm recovery.
6. JS disabled: what does first paint show? (Row is descriptive — SPA, expectations low — but the answer belongs in the report.)
7. Races: triple-click add-to-cart (cart count correct?), rapid route flips during boot (state re-assert still correct after settling?), refresh mid-pinned-scroll (scene state sane?).
8. Network hygiene (Sol): the production bundle makes ZERO third-party requests and no mixed-content requests - verify from the network log across the key routes; confirm the dev-only `/save-variant` endpoint is never called.
9. Form abuse (Sol): contact form - 100KB paste into Comment, emoji + RTL text in Name, autofill; correct inputmode/type keyboards on phone (email/tel); no crash, no layout break, validation still coherent.

## Phase F — commerce-state correctness (~1h)
1. Cart math: quantities via UI and keyboard (0, 1, 99, garbage input), line totals + cart total, currency formatting consistency.
2. Persistence: reload keeps cart; duplicate tab — do the two tabs converge (storage events) or diverge silently? State which, with evidence.
3. Variant selection on `#/panels` + `#/glasses`: option -> image -> price mapping consistent; no dead combos; Added state per variant.
4. Deep links: cold-load every route hash directly (incl a section anchor and `#/policy/privacy-policy`); bad slug -> what? bad route -> what? Report actual behavior.
5. Back/forward: through a buy flow + drawer open/close + pinned scenes — scroll restoration, drawer state, no boot re-clobber.
6. Truth law: the checkout handoff is NOT wired (headless Shopify pending) — confirm nothing pretends otherwise (no fake "order placed"); any displayed tax/shipping/total language must be honest about placeholder status (Sol: no implied claims the data cannot back).
7. Real-touch buy flow (Sol): at 390x844 with touch events (not mouse emulation), complete select-variant -> add -> open drawer -> change quantity -> remove; every step acknowledges the tap; nothing requires hover.

## Phase G — the circadian engine's edges (~45min; the brand rides on this engine)
Drive the clock via the override mechanism `{m, ts}` and, where needed, JS Date mocking before load:
1. DST transition day (Europe/Amsterdam, last Sunday of October): page open across 02:59->02:00 — no double-fire, no stuck theme, slider gradient still maps the real sunrise/sunset.
2. Midnight rollover while the page stays open: 23:59->00:00 — theme, label, and dial position all roll correctly.
3. Extreme latitude (mock geolocation/latitude if the engine consumes it; if it uses fixed coords, SAY SO and test the fixed path): sunrise==sunset degenerate cases do not NaN the gradient stops.
4. Suspend/resume simulation (tab hidden 10min, then visible): clocks resync without a visible lurch; no rAF catch-up burst; BG dt clamp holds.
5. Wrong system clock (skew hours): behavior is coherent (real-time-driven, no crash); the Now button recovers.
6. The 15s re-check: with an override held, confirm it NEVER snaps back across 3 cycles.

## Phase H — dead-control truth sweep (~20min)
Every visible interactive control on every key route: does it DO something real? Known suspect: the header "Language: English" button (flagged for a11y label tonight) — if it is a dead control it violates the truth law and the report should say so plainly. List any control whose interaction produces no observable effect.

## Output
ONE markdown report: executive verdict (ship-readiness 1-10, deltas vs v10, three most valuable next actions), the Phase A regression table, the Phase B verdict line (the dispute MUST close or the blocker named), findings ranked CRITICAL/HIGH/MEDIUM/LOW with exact repro (route/viewport/theme/variant/dials) + screenshot evidence, the CSS split map, the tier/governor outcomes, the chaos/commerce/circadian tables (attack -> held/broke + how), probe-divergence callouts (your measurement vs the builder's committed probe claims), what you could NOT test with reasons, evidence index. Short and honest beats long and padded.

## Explicitly OUT of v11 (queued v12, do not spend hours)
Cross-engine WebKit/Firefox (lands in the builder's Playwright harness — if your runtime is Chromium-only, one line saying so suffices), NVDA/AT smoke, forced-colors/High-Contrast, WebGL context-loss lifecycle, build determinism, SEO/share surface (raised as architecture flag for Shopify go-live; not a tonight problem).
