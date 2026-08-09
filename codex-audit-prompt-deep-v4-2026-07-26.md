# CytoLED DEEP AUDIT v4 — 2026-07-26 (go beyond v3 in every dimension)

You are auditing a built React + IBM Carbon storefront. v3 (2026-07-25) produced 1,327 screenshots, 47 datasets, 357 route×viewport×theme cells and 12,447 occlusion probes — **v4 must exceed it**: more viewports, complete rankings of the CURRENT variant families (they changed), the full matrices v3 left uncovered, dial-sweep QA that is now unblocked, and regression proof for every v3 finding. No time cap. Honest gaps beat fake passes.

## Targets

- Site: `http://127.0.0.1:8146/variant-a-responsive-2026-07-22/dist/index.html` (or the same path on `:8155`)
- Repo (READ-ONLY cross-checks): `C:\Users\mclgm\Documents\WJRDirectedWebsite\variant-a-responsive-2026-07-22`
- Output: `cytoled-deep-audit-v4-2026-07-26/CYTOLED-DEEP-AUDIT-V4-REPORT.md` + `screenshots/` + `data/` under your outputs directory.

## Law Zero (unchanged)

1. Real pointers only: a control works only if `elementFromPoint` at its visual center resolves to it/descendant AND a real click there produces the effect. Programmatic `.click()` lies.
2. Every finding: severity, confidence %, exact viewport+theme+state, screenshot, dataset where relevant. Every PASS states what was exercised.
3. Coverage ledger + explicit NOT COVERED with reasons. Never imply coverage you didn't do.
4. Dev chrome ("Variant Control ›" panel, `#/lab`) is a tool you USE, never a finding target.
5. Screenshot clips are PAGE coordinates; full-page captures un-stick pinned scenes — shoot those viewport-only.

## Harness knowledge (updated since v3 — several of your v3 blockers are gone)

- **Theme forcing**: `sessionStorage.setItem('cyto-override-v2', JSON.stringify({m: 720, ts: Date.now()}))` day / `{m: 60,...}` night, then reload (same tab). Remove key to restore the clock.
- **Variant-state files now exist for ALL nine categories** (`/variant-state/current{bg,orbs,hero,buy,cards,cart,depth,graph,mela}variant.json`, all GET 200). They apply OVER localStorage on boot. Consequences: (a) localStorage seeding + reload does NOT stick — switch variants via the LIVE lab UI or by POSTing the file; (b) your v3 restore-blocker is gone: snapshot each file via GET before touching it, POST the snapshot back after, and verify byte-equality. That full save/reload/fresh-context test you skipped is now REQUIRED (Part H).
- **The lab's range sliders were repaired** (they no longer overflow/wrap). If direct pointer/keyboard input still doesn't move them in your bridge, drive them the way the site's own test suite does — it is proven to work:
  `const el = document.querySelector('input[aria-label="Background intensity"]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '6'); el.dispatchEvent(new Event('input', {bubbles: true}));`
  The same native-setter technique works on the `<select>`s and the per-category dial sliders (open them with the `≡` button beside each picker; each `input[aria-label]` names its category + dial). **"The bridge could not drive the dials" is not an acceptable NOT-COVERED this time** — use the setter.
- **Per-category dials** land as `--lab-<cat>-<key>` custom properties on `<html>`; per-page backgrounds via the BG row's "all pages / this page" scope select.
- The BG canvas alphas ride a breathing `--amb`; pin `document.documentElement.style.setProperty('--amb','0.4')` for pixel-diff work, and use `prefers-reduced-motion` emulation if your bridge has it to freeze time for static comparisons.

## Viewports (superset of v3's 17)

Day, all 22 routes, top+mid+bottom: `3440x1440, 2880x1800, 2560x1305, 1920x1080, 1728x1117, 1536x864, 1366x768, 1280x800, 1024x768, 768x1024, 430x932, 412x915, 393x852, 390x844, 390x664, 375x667, 360x780, 360x640, 320x568`, landscape `844x390, 932x430`.
Night: all 22 routes at `2560x1305, 1536x864, 390x844, 375x667, 844x390, 320x568`.
Routes: the 21 from v3 PLUS `#/science/at-home-versus-research-dosing` (this list IS the manifest — do not derive your own).

---

# Part A — Regression proof for every v3 finding (one check each, evidence each)

1. E5-1 cart timing: timeline the drawer's real x-position at 100ms intervals after (a) header-cart click, (b) Add to cart — visually on-screen within 600ms on both.
2. E7-1 contact form: empty submit → inline errors on every field + a summary line; bad email → specific error; valid submit → the mailto hand-off notice appears with a working "Copy message + address" button (click it, read the clipboard if permitted, else assert the button flips to "Copied").
3. A1-1 hero: no copy/dial intersection at ANY width 1490–1510 (step 2px) × heights 768/864/1080, and the stacked/overlay boundary behaves.
4. A2-1 spectrum captions: no pairwise caption overlap at 320, 360, 375, 390; ticks clear of numbers everywhere.
5. A4-1 chart type: minimum RENDERED font (via getScreenCTM) across ALL svg text on glasses + home + melatonin article ≥ 12px at 320/360/390.
6. C1-1 About commitments: all three cards reach effective opacity ≥ 0.95 after reveal at 1536 and 390.
7. E3-1 gallery thumbs: every `.jv-thumb` ≥ 44×44 at 320/360/390 AND its `<img>` src ends in `.thumb.jpg` AND those derivative requests return 200 (network log).
8. E8-1 phone scrim: with the drawer open at 390, a real tap on the exposed strip closes it.
9. D2-1: the melanopsin explanation ≤ ~90ch at 1536. F3-1: zero `http://` external links sitewide. F5-1: `document.scrollWidth == clientWidth` on the dosing route at 844x390 both themes.
10. Asset graph: no route's total transfer exceeds 15MB; list the 10 heaviest requests sitewide; flag any request > 3MB or any 404.

# Part B — VARIANT RANKINGS (the primary deliverable; current families, every option)

Method per family: exercise EVERY option at 1536×864 day AND night AND 390×844 day (screenshots of all three per option); rank ALL options (keep/usable/prune + one sentence); winner + runner-up; then **dial tuning**: for the winner, sweep each of its category dials min→max in 5 steps (native setter), screenshot the sweep, and report the values you would ship. Also flag any dial position that produces a broken/ugly state (that is a finding, not a preference).

- **BG (37 + Off)**: keepers S1-S6, H1/H3/H4/H5/H6, C1/C2, M2/M7, X1/X4, Q1/Q4/Q6/Q8/Q10, W8 + NEW AP1-AP5 (anneal family), CB1-CB4 (cube family), F1-F6. The user's favorites: Q1, Q8, the slow suns (S1 above all), the halos, W8. Judge the NEW anneal/cube options specifically against W8/Q1/Q8 (they are deliberate descendants — are they better?). Verify theme purity on every new option at defaults AND at intensity 6 / density 4 / scale 2 (you can drive the sliders now). Flag shimmer/moiré/motion-law concerns. Rank the top 10 overall.
- **ORBS (13)**: o1, o3, o6, o7, o9 (the favorite), o10 + NEW o11 text-in-crystal, o12 text-in-water, o13 text-in-tinted, o14 museum vitrine (these four put the LABEL INSIDE the glass), o15 deep water, o16 polished water, o17 heavy crystal. For the text-in-glass four: measure label legibility (pixel-sample the label region vs its glass surroundings, both themes, both the orange and violet spheres) and judge whether the inside-the-sphere effect reads as physical. For all: material believability, reflections during orbit (sample 8 frames over 30s), nothing brown in day. Rank; name the best text-in option separately from the best classic option.
- **HERO (6, phone)**: h3 instrument-only + NEW h6 time-above, h7 title-above-time-below, h8 stacked brand, h9 time-chip-below, h10 split top bar. Hard rule to verify per option at 320/360/390/412: instrument LARGE, the time (and title where present) fully above or below the instrument — zero overlap; no horizontal overflow; title single-line where designed. Rank.
- **BUY (9)**: b1, b2 + NEW b17 ink frame, b18 dark-line gel, b19 charcoal plate, b20 framed capsule, b21 solid ink, b22 under-plate, b23 day-solid/night-gel. THE test: which looks premium in BOTH themes (b2's day weakness is the reference failure; b18/b23 are explicit cures — did they work?). Full state machine per option: idle/hover/focus/active/Added/drawer-open/linger at 1536 day+night and 390 day — complete matrix this time.
- **CARDS (8)**: k2, k9 + k11 glass aperture, k12 etched frame, k13 soft float, k14 accent spine, k15 deep glass, k16 print plate. Science hub + home reading cards + article end cards, both themes; hover states must transition smoothly (no snapping properties, no layout shift).
- **CART (7)**: c2, c6 + c11 warm glass deep, c12 framed instrument, c13 day ink, c14 violet dusk, c15 soft handle sheet. Judge over a busy page in both themes; readability of items/totals; checkout prominence; empty state.
- **DEPTH (7)**: d14 + d19 measured plate, d20 amber glass block, d21 ink on vellum, d22 night specimen, d23 gradient core, d24 film plate. Scrub to 25/50/75/100%; measure the wavelength-label contrast against its chip AND the chip against its band (all options now use chips — verify ≥ 4.5:1 everywhere); genuinely-different check: call out any two options that read as near-duplicates.
- **GRAPH (7)**: g9, g14 + g16 under-halo float, g17 hairline float, g18 trace glow, g19 shadow shelf, g20 blueprint float. On the glasses charts + panels research window, both themes. Incumbent: g9.
- **MELA (5)**: m2 + m10 baseline rule, m11 side scale, m12 ghost plate, m13 peak glow. Both mounts (glasses + top of the melatonin article), both themes. Incumbent: m2.
- **Combination matrix — COMPLETE this time**: top-3 BG × winner CARDS × science (1536 day+night); top-2 BG × winner ORBS × winner HERO × home phone (390 day+night); winner BUY × top-2 BG × glasses (1536 + 390 day); winner GRAPH × top-2 BG × glasses desktop; winner CART over winner BG. Verdict per cell + the single best full composition for phone home, desktop science, and glasses commerce.

# Part C — Content and template quality

1. About: coherence judgment at 2560/1536/390 both themes; largest content-free vertical gap (flag > 220px); engineering loop seam; commitments readable.
2. Utility sheets (About/FAQ/contact/manuals/affiliates/policies): pixel-sampled AA contrast of body text on the translucent sheets in BOTH themes at 1536 and 390 (compute from rendered pixels; formal ratios, not eyeballs). Sheet never pure-white/pure-black.
3. Hero video: still 13.0s (Jordan → red portrait, no device-only segment); loop-seam luminance delta inside the mask; no upscaling artifacts at 2560.
4. Melatonin article: masthead → melanopsin sweep → body; scrub the sweep; no unboxing flat-lay anywhere. Dosing article: no scene between masthead and body, no dead space where it sat.
5. Reviews/affiliate sections: captions present, images load, no C0/C1 corruption anywhere sitewide (rendered-text scan).

# Part D — Typography, spacing, rhythm (deeper than v3)

1. Re-count distinct rendered type tuples (family/size/weight/line-height) on home+glasses+one article at 1536 and 390. v3 counted 54 — did the new skins regress it? List the worst near-duplicate clusters (especially the 10/11px mono family).
2. Line-length census: flag > 95ch and < 25ch blocks at every tested width.
3. Vertical rhythm: section-gap distribution per route at 1536 AND 390; outliers > 1.8× / < 0.4× the route median.
4. Heading-margin + letter-spacing consistency per template; tabular figures in all numeric columns (rendered-width test of '1' vs '8').
5. Micro-labels at 3440/2880: still optically balanced after the 13/14px caps?
6. NEW: baseline alignment in multi-column rows (cards, stat rows) — flag columns whose text baselines drift > 3px.

# Part E — Interactivity (complete the v3 gaps)

1. **Hover census**: v3 had no hover primitive. Do BOTH: (a) parse CSSOM for every `:hover` rule and diff its properties against the base rule — flag transitions missing for changed properties and any layout-affecting property; (b) where your bridge can synthesize `pointerover`/`mouseenter`, spot-verify the top 20 interactive elements visually.
2. **Focus census**: full tab-order walk per route (JS focus-stepping fallback allowed, note it); visible focus on every stop (pixel-diff), logical order, Escape paths return focus.
3. **Touch sweep** at 320/360/390/412: every interactive ≥ 44×44 effective with ≥ 8px separation — sitewide, including the fixed jv-thumbs, accordions, qty steppers, footer, orb links, TOC rails.
4. **Occlusion probes** at 1536, 390x664, 3440, 844x390 + NEW 2880x1800 — every interactive center on all 22 routes.
5. **Cart torture — complete**: add both products + a stand; qty 99 → 1; exact totals cross-checked against src/realdata.js prices; drawer open across route change, theme flip, rotate, reload; all four dismissal paths via real input; empty-cart state.
6. **Hero dial**: three full drag sweeps (sample every 2h) — no strobe at theme boundaries (mid-drag frames), readout sync, "Now" reset; full keyboard contract (arrows/Page/Home/End + focus ring).
7. **Pinned scenes — complete**: for ALL scenes (spectrum, depth, day-dial, panel-light, shutter, melanopsin ×2, family scaling): 21-step walks at 1536 AND 390; copy never under the sticky header; then resize-mid-scrub 1536→390 at 50% on EVERY scene (progress preserved ±0.15).
8. **Forms**: the Part A.2 contact matrix plus keyboard-only completion.
9. NEW: **variant-switch stress**: cycle every option of every family in one session while watching the console — zero errors/warnings; then 20 rapid random switches — the page must stay responsive and the canvas must never blank.

# Part F — Technical sweeps

1. Console per route load + full scroll + during the Part E.9 stress: anything above info is a finding.
2. Network per route: totals, 404s, oversized responses; verify `.thumb.jpg` derivatives are what galleries actually fetch; fonts served once; no request to a banned `/forge-assets/video/overnight/` path.
3. Link integrity crawl (all 22 routes): internal links resolve; external all https + noreferrer on _blank; footer labels match destinations.
4. Overflow patrol: scrollWidth == clientWidth at top/mid/bottom on all 22 routes × all 21 viewports.
5. History chaos: 12 random routes, then 12× back + 12× forward — correct route, top scroll, no console noise.
6. Fresh-context matrix: 6 routes in brand-new contexts — correct clock-based first paint, no wrong-theme flash, and the variant-state defaults visibly applied (data-* attributes match the files).
7. Perf sampling (honest): nav timings per route; rAF-interval distribution over a 10s scroll on home + one article at 1536 and 390; long tasks if observable. Numbers or NOT COVERED — nothing invented.

# Part G — Night parity

All 22 routes × the 6 night viewports: overflow, media, corruption, footer, charts, the NEW skins (dark-day-border BUY options must not look wrong at night; c13/c14/k16/d22 have explicit night variants — verify them), no warm strays at night / violet strays in day on every NEW BG option (computed-pixel classification).

# Part H — Save/load system (now fully testable — v3's blocker is gone)

1. GET-snapshot all nine files.
2. Lab UI: change ORBS pick + one dial → save → file changed → reload → survives → fresh context shows the same. Repeat for one more category (CARDS).
3. Per-page BG: scope "this page" on `#/science`, different bg, save bg → `#/science` differs from `#/` across reloads and in a fresh context; "un-page" clears it.
4. POST every snapshot back; verify byte-equality. Mandatory cleanup — leave the files exactly as found.
5. Failure modes: malformed name → 400 + visible UI error; save attempted with only the 8146 page open still succeeds (CORS to :8155).

# Part I — Reduced motion (attempt, then be honest)

If your bridge can emulate `prefers-reduced-motion`: BG canvas frozen but STRUCTURED (not blank/flat — the anneal fronts start on-screen by design), orb moons frozen, pinned content reachable at every scroll position, no CSS animation runs. If not emulatable: NOT COVERED, one line, no guessing.

---

## Report format

1. Executive verdict (scores /10: design, usability, consistency, commerce; three sentences; five most important next moves).
2. Parts A–I findings with IDs, severity, confidence, evidence.
3. **Consolidated variant rankings first-class**: complete tables for all nine families + the combination matrix + per-winner dial values. This is what the user reads first.
4. Severity-bucketed findings table.
5. What tested clean (exercised only).
6. Coverage ledger + NOT COVERED with reasons.
7. The 30 highest-impact improvements, ranked, one-line implementation direction each.

Save evidence incrementally; assume interruption is possible; measurements over impressions, always.
