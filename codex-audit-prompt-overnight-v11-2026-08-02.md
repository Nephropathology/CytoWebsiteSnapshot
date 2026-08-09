# CytoLED overnight deep audit v11 — FINAL 2026-08-02 (supersedes the 08-01 draft)

> **HOW TO RUN (for the human): in Codex Desktop, exactly as every previous audit.**
> The built-in browser is the instrument, as always. The 2026-08-02 window storm was
> caused by shell overuse, not by the environment — the SHELL RATION below fixes it and
> is mandatory. (`run-audit-v11.cmd` remains as an optional CLI fallback only.)

You are running an OVERNIGHT pass on the CytoLED storefront. Serve `variant-a-text-2026-07-29/dist/` over local HTTP from the PROJECT ROOT (absolute `/forge-assets/...` URLs; Range-capable server required for videos; the machine usually has one on `127.0.0.1:8146`). **Pin the build FIRST**: hash `dist/index.html` + the `index-*.js`/`index-*.css` assets, copy `dist/` to an immutable audit origin, and re-verify the hash whenever a number surprises you — a mid-audit rebuild polluted v10 and the CLS dispute below may hinge on exactly this failure mode. Budget **6-8 hours**. **Timebox law: the per-phase budgets are HARD. When a box expires, mark remaining rows `not-run (timebox)` and move on** — an honestly truncated phase beats shallow checkbox coverage. All performance numbers are LOCAL-SERVING; say so in the report, and note whether your server compresses (the archived Lighthouse baseline ran UNCOMPRESSED — a known caveat, not a bug).

## ENVIRONMENT ADDENDUM (2026-08-02, MANDATORY — this is what caused the aborted run's window storm)
You run in Codex Desktop with the **built-in browser as the instrument for ALL browser work**, exactly like v6-v10 (continuity matters: Phase B settles a dispute about numbers YOUR browser produced — it must be re-measured on the SAME instrument). Binding rules:
1. **SHELL RATION: max 10 `tools.shell_command` invocations for the ENTIRE night.** On this machine every shell command spawns a visible console window (GUI-parented console-subsystem chain — root-caused 2026-08-02; the aborted run fired 107+ and made the desktop unusable). Batch aggressively: if you need shell, write ONE orchestrator script and run it ONCE.
2. **Everything non-browser goes through the node_repl JS tool as pure in-process Node** (fs, crypto hashing, JSON, report assembly — no child processes; `child_process` is subject to the same ration). The aborted run already proved this path works here.
3. **Throttle-requiring rows** (waterfalls under Fast-3G/6x, governor demote under load): if the built-in browser cannot throttle — same as v9/v10 — mark them not-testable exactly as before; the builder's local harness owns those numbers. Do NOT reach for other browser tooling; report honestly instead.
4. **Phase B method honesty in the built-in browser**: pin as much as its API allows (clean state, metrics before navigation, buffered observer). Whatever you CANNOT guarantee (e.g. pre-navigation metrics ordering), say so explicitly in the verdict line — an instrument that cannot pin its method is itself evidence about the disputed number.
5. **The prior partial run** left a pinned copy at `../_audit-pins/cytoled-v11-2026-08-02-1d80a8be/` (served via 8146). Verify its hashes against `dist/` via node_repl; if stale versus HEAD, re-pin fresh and say so.

## Strategic context (read before allocating minutes)
1. **The site will convert to a Shopify THEME with React islands** (decided 2026-08-02). Consequences for YOU: the custom cart/checkout code is scheduled for replacement by Shopify-native (so commerce testing is SMOKE only), while the visual engines (BG canvas, orbs GL, circadian runtime, pinned scenes) SURVIVE the conversion — findings there are permanent value.
2. **Lighthouse baseline is archived** (`perf-baselines/lighthouse-2026-08-02/`): mobile perf 55, FCP ~14.3s local-uncompressed, pinned by ~1,150KiB unused CSS. Decomposition on record: the sheet is **64% Carbon core (784KB), 22% site core, only 10% variant chrome**. The #1 planned fix is a **Carbon diet** (import only used component styles). Your Phase C exists to feed that diet with facts.
3. Since v10, this build shipped (commits `b8f424e..90dd41d`): the v10 fix set (M-01 root-caused, M-02 closed with hit-grid evidence, M-03/M-04), H-01 attribution doc (real 0.197@320 throttled; YOUR 0.263@390 unreproduced, severity open), **45 new variants** (BGs s10/h7/ap19/cb9/du5 + hyperbolic hy12-16; buy b37-39; cards k20-22; cart c18-20; graph g23-25; mela m14-16; orbs o23-25 GL+DOM-lite; hero h11-13; dial w11-13; fam f17-19; depth d41-43), a **liveness round** (15 previously-static BGs given legible motion; whole halo family included), and **measurement-integrity fixes** you can and should use:
   - `window.__cytoPinAmb = 0.4` — pins the ambient (the circadian engine rewrites `--amb` every ~15s; unpinned measurements swing 100x on wash draws).
   - `window.__cytoGovernor = { disable: true }` + `window.__cytoGovState` — governor off/observe. Your own getImageData readbacks stall rAF and can otherwise throttle the thing you measure.
   - **HOOKS PROTOCOL (Sol, mandatory)**: for every measurement class that uses a hook, run a **hooks-OFF baseline row first**, then the hook-assisted row, and label both. A behavior that only passes with hooks on is itself a FINDING (the hooks exist to remove measurement artifacts, not to suppress real-world behavior). Disclosure of every hook use is required in the report.
   - New standing suites you may cross-check but must NOT trust: `scripts/_verify-bg-liveness.mjs`, `_verify-flash-hz.mjs`, `_verify-bg-dials.mjs`, `_verify-orbs-r2.mjs`, `_verify-newskins.mjs`, `_verify-interaction-states.mjs`.
4. **Owner kill list**: if `KILL-LIST-2026-08-02.md` exists at the repo root **at audit start** (record its hash + mtime in the report), every variant ID in it is DEAD — spend zero minutes on them. IDs added after your run started do NOT retroactively invalidate findings (Sol: a kill list frozen at start cannot become a post-hoc excuse). If absent, audit the current picker menus.

**Standing method laws** (violations were real past bugs): drive the live lab UI; variant-state files clobber seeded localStorage at boot; the clock override needs `{m, ts}` in sessionStorage (`cyto-override-v2`); theme-force via the slider, never the attribute; un-hover before resting reads; scroll into view before hovering; let 240ms transitions settle; disable HTTP cache; true device-metrics emulation for phone widths; canvas motion is MEASURED (rad/s, flash Hz, liveness), never eyeballed.

## Run order and budgets

### Phase A — regression table (45min; every row: confirmed-fixed / regressed / not-testable+why)
1. M-01: `#/glasses` AND `#/panels` at 280/320/390 true metrics — scrollWidth == innerWidth == device width; thumbs >=44px; glasses wraps to 2 rows at 280.
2. M-02 (measure BOTH ways): visible orb box sizes AND pointer-accepting extent at 280/320 via REAL pointer dispatch at DPR-aware coordinates + a disc-edge boundary sweep. Builder claims: boxes 33.9-39.8px, hit extent exactly 44x44, zero occluders (13/13 grid). STANDARDS NOTE: WCAG 2.2 SC 2.5.8 minimum is 24x24 CSS px; 44 is SC 2.5.5/platform guidance and THIS PROJECT'S stricter floor — cite it as project law.
3. M-03: contact empty submit focuses Name; invalid email focuses Email; status line announces; corrections never steal focus. M-04: header slider `aria-valuetext` is clock time and updates on arrows.
4. The 3 known-OPEN a11y structurals still present? (lab-strip-in-landmark, duplicate menu-button id, language-button label — tracking row, not re-discovery.)
5. v10 holds: boot re-assert protocol (file wins after >3s; a 2-3s live pick NOT reverted; blocked/hung state request warns and boot proceeds), hero poster-first lifecycle, SAVE-ALL tier protection, FAQ brand hover, B27 press != hover.

### Phase B — the 390 CLS dispute: SETTLE IT (45min; method is everything)
Your v10 number: 0.263@390x844 on `#/` (H8). Builder, on HEAD: 0 unthrottled at 390 AND 320; throttled 6x/Fast-3G: 0.0006@390, 0.1969@320 (mechanism: an A->B->A late-boot double-apply + font swap; trace committed in `H01-CLS-ATTRIBUTION-2026-08-01.md`).
1. Re-measure with the method PINNED: (a) device metrics applied BEFORE navigation — state how your runtime guarantees ordering, with CDP/log evidence, or say you cannot prove it; (b) buffered `layout-shift` observer registered pre-document; (c) report EVERY entry: startTime, value, source nodes, previousRect->currentRect; (d) unthrottled AND throttled (name your throttle mechanism; if none exists, say so).
2. **n>=5 runs per condition on a CLEAN profile each run; report min/median/max.** Never a single sample.
3. Test the font-arrival hypothesis: block/delay font responses until after the variant-state fetch, then release — does late font arrival re-wrap the H1 at 390?
4. Hypothesis order if 0.263 does not reproduce: (a) **stale build/cache in your v10 run** (the mid-audit rebuild is documented — hash what you measure against your pinned copy), (b) boot-timing difference in your runtime, (c) font arrival (plausibility only, never attribution).
5. **Mandatory verdict line**: "my v10 0.263@390 reproduces under [conditions]" OR "does not reproduce; attributed to [mechanism, evidence class]" OR "unresolvable because [exact blocker]".

### Phase C — performance: the Carbon-diet inventory + first-packet + fallback (1.5h; the night's most valuable deliverable is C2)
1. **First-packet audit**: `index.html` is ~2.3KB. What paints from packet one alone? What COULD (inlined critical CSS + H8 geometry reservation = the planned H-01 fix)? Report bytes-before-first-paint and the render-blocking chain per key route, including WHICH of the 19 woff2 fonts actually fetch pre-paint (8 were observed fetching up-front — list them).
2. **CARBON COMPONENT INVENTORY (the diet's input — be exhaustive here)**: a passive DOM scan is NOT enough (Sol: lazy/stateful components hide). For each key route (`#/`, `#/panels`, `#/glasses`, `#/science`, `#/faq`, `#/contact`, `#/lab`), **first ACTIVATE the stateful surface**: open the cart drawer, open the mobile menu, open an FAQ accordion, drive the model switcher, trigger a toast (a lab SAVE does it), produce the contact form's error state — THEN enumerate every `.cds--*` component family in the DOM (dedupe to family level). Cross-check with runtime CSS coverage. Deliver ONE table: component family x routes/states-used-in. Print the caveat: this inventory is input ONE of THREE for the diet — the builder must still cross-check source imports and interactive-state CSS before deleting anything; it is a candidate list, never a delete list.
3. **CSS coverage map**: % of the sheet used per route + the biggest unexercised blocks. Same caveat.
4. **Cold + warm waterfalls**: `#/` and `#/panels`, Fast-3G+6x only, n>=3, report spread: first paint, LCP element+time, CLS, TBT, bytes-pre-paint. Compare v9/v10 where numbers exist. If you cannot throttle, mark not-testable — the local harness owns it.
5. **Tier/governor — NOW OBSERVABLE**: with `window.__cytoGovState` polled, drive a heavy scene (HY10 or HY14, SPD 16, DEN 3.5) under throttle: watch costEma/gapEma climb, engagement flip, and (on a `full` file preset with no user choice) the once-per-session demote breadcrumb after ~10s. Then verify NO demote when bgq was explicitly chosen, and reload self-heal. If you cannot throttle, drive dials to the heaviest honest state and report the observed governor state trajectory anyway — observation is finally possible; do not fabricate load.
6. **Transfer discipline**: cold `#/` — poster paints before any large video transfer; ZERO video bytes under stills tier; thumbs actually used for gallery images.

### Phase D — new-surface regression, PROBE-DISTRUST (1.5h; skip everything on the kill list)
The builder's suites verified all of this; your job is INDEPENDENT measurement with your own method. A divergence between your numbers and the committed probe claims is a top-value finding (it means a probe oracle lies).
Priorities: rows 1-2 MUST complete; 3-5 are quota'd (name what you skipped).
1. **Motion + flash law, measured**: at SPD 16 / COVER 1 — H7 ring emission, AP19 landing flashes, HY13 lock flashes, HY14 shell fronts, HY16 sweep: fixed-point luminance <3Hz (builder's own worst measured: 1.67Hz). CB9 rotation <=0.2 rad/s (claim: 0.198 via capped clock). HY12/HY15 are oscillating ISOMETRIES on quantized flow — measure peak pattern speed at SPD 16 against the cubicflight precedent (~1.0 units/s).
2. **Liveness law spot-check (the new invariant)**: pick 8 backgrounds — at least 2 fixed-this-round (suggested: h3 halo, s6 corner) + 2 hyperbolic + 2 of the newest — each must show unmistakable visible animation within 10s at SPD 1, by YOUR method. Disclose if you pinned `__cytoPinAmb`.
3. Orbs o23-25: GL active (not DOM fallback), identity distinct from o18/o19/o20/o21 by eye + pixel sample, one 60s watch each for returning smudges/off-palette wedges; DOM engine (`orbeng` dom) shows three distinct lite materials.
4. Skins: 6 of the 15 minimum (must include b37 night hover — the b33 source-order trap class), hover/focus/active/Added both themes; glass-lite kills their blurs.
5. Hero h11-13 at 320/390/430: text never intersects the stage, no overflow, dial draggable, keyboard contract; depth d41-43: band order/labels unchanged (truth law), chip gap holds at odd sizes.

### Phase G — circadian engine edges (45min; survives the theme conversion — permanent value)
Drive via `{m, ts}` override + Date mocking pre-load where needed:
1. DST transition day (Europe/Amsterdam, last Sunday of October): open across the 03:00->02:00 repeat — no double-fire, no stuck theme, slider gradient still maps real sunrise/sunset.
2. Midnight rollover live: 23:59->00:00 — theme, label, dial position roll correctly.
3. Degenerate latitude (if the engine consumes location; if fixed-coords, say so and test that path): sunrise==sunset must not NaN the gradient stops.
4. Suspend/resume: tab hidden 10min then visible — clocks resync without lurch, no rAF catch-up burst.
5. Wrong system clock (hours of skew): coherent behavior; Now button recovers. 6. Override held across 3 re-check cycles: NEVER snaps back.

### Phase E — resilience/chaos, trimmed (45min)
1. Lazy route chunk 404 (block `ContentPage-*.js`, hit `#/faq`): ErrorBoundary or white screen? Recovery on unblock?
2. All fonts blocked: layout sane, no infinite FOIT, CLS impact. 3. Hero video + poster 404: layout holds, no broken-media chrome.
4. localStorage/sessionStorage unavailable (throwing shims pre-load): boot completes on defaults, no crash loop.
5. Offline mid-session: hash navigation still works; recovery on reconnect. 6. Races: triple-click add-to-cart (count correct), rapid route flips during boot (state settles correctly), refresh mid-pinned-scroll.
7. Network hygiene: ZERO third-party requests, no mixed content, `/save-variant` never called by the production bundle.
8. Form abuse: 100KB paste in Comment, emoji + RTL in Name, autofill; phone inputmode/type keyboards (email/tel); no crash, validation coherent. (JS-off: one descriptive line, no more.)

### Phase H — dead-control truth sweep (20min)
Every visible interactive control on the key routes does something real. Named suspect: the header "Language: English" button — if dead, say so plainly (truth law). NOTE: the COVER dial now greys out on non-pulse backgrounds BY DESIGN — that is the law working, not a finding.

### Phase F — commerce SMOKE (25min; replacement is DECIDED but this build SHIPS until conversion — the smoke must cover the whole revenue-critical path, Sol's correction)
1. **Full path, end to end, both product routes**: land -> select a model/option -> price updates -> add -> drawer opens -> quantity up/down -> line + cart totals correct -> remove -> re-add -> reload persists -> proceed to the checkout HANDOFF POINT and verify the truth law there (nothing pretends an order happened; tax/shipping language honest about placeholder status).
2. Deep links: cold-load `#/panels`, `#/glasses`, one article, `#/policy/privacy-policy`, one bad slug — report actual behavior.
Do NOT deep-test two-tab sync or currency edge cases.

## Output
ONE markdown report: executive verdict (ship-readiness 1-10, deltas vs v10, three most valuable next actions), the Phase B **verdict line** (mandatory), the **Carbon component inventory table** (the deliverable the daylight work consumes), the Phase A regression table, findings ranked CRITICAL/HIGH/MEDIUM/LOW with exact repro (route/viewport/theme/variant/dials) + screenshot evidence, probe-divergence callouts (your measurement vs the builder's committed claims), the governor state trajectory, chaos/circadian/commerce tables (attack -> held/broke + how), what you could NOT test with reasons, evidence index. Disclose every use of `__cytoPinAmb`/`__cytoGovernor`. Short and honest beats long and padded.

## Explicitly OUT of v11 (do not spend hours)
Cross-engine WebKit/Firefox (builder's Playwright harness owns it — if your runtime is Chromium-only, one line suffices), NVDA/AT smoke, forced-colors, WebGL context-loss lifecycle, build determinism (all v12), SEO (the theme conversion supersedes it; Lighthouse SEO 100s are hygiene, not strength), H-02/Carbon-diet IMPLEMENTATION (daylight work — your Phase C feeds it), deep commerce (replacement decided).
