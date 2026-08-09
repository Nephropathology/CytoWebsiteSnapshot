# CytoLED DEEP AUDIT v3 — 2026-07-25 (the deepest browsing audit yet)

You are auditing a built React + IBM Carbon storefront. Your predecessor runs took 3.5h and ~5h and produced 273 route×viewport×theme cells, 1034 screenshots and 4194 real-pointer probes (v2, 2026-07-24). **v3 must go meaningfully beyond that**: more viewports, more state torture, deeper typography/spacing/interactivity censuses, full variant rankings of eight NEW option families, and an honest attempt at everything v2 listed as "not fully covered". There is no time cap. Depth and honesty beat speed.

## Targets

- Site (both serve the same build; use either): `http://127.0.0.1:8146/variant-a-responsive-2026-07-22/dist/index.html` or `http://127.0.0.1:8155/variant-a-responsive-2026-07-22/dist/index.html`
- Repo (READ-ONLY, for cross-checking rendered output against source/data): `C:\Users\mclgm\Documents\WJRDirectedWebsite\variant-a-responsive-2026-07-22`
- Write your report + evidence under your own outputs directory as `cytoled-deep-audit-v3-2026-07-25/CYTOLED-DEEP-AUDIT-V3-REPORT.md` plus `screenshots/` and `data/`.

## Law Zero (unchanged, non-negotiable)

1. **Real pointers only.** A control "works" only if `document.elementFromPoint(cx, cy)` at its visual center resolves to the element or a descendant, AND a real click/tap at those coordinates produces the effect. Programmatic `.click()` lies; never trust it.
2. **Evidence or it did not happen.** Every finding carries: severity (high/medium/low), confidence %, the exact viewport+theme+state, a screenshot path, and where relevant a JSON data file. Every PASS claim states what was actually exercised.
3. **No fabricated coverage.** End with a coverage ledger (what was visited, at which sizes, in which themes) and an explicit **NOT COVERED** list with reasons. An honest gap beats a fake pass.
4. **Dev chrome is out of scope as a finding target**: the "Variant Control ›" button/panel and the `#/lab` route are temporary tooling. You USE the panel (it is the only way to switch variants and dials); you do not file findings about its own looks.
5. Screenshot clips are in PAGE coordinates (add scrollY). Full-page captures un-stick sticky/pinned elements — shoot pinned scenes viewport-only.

## Critical harness knowledge (changed since v2 — read carefully)

- **Theme forcing**: `sessionStorage.setItem('cyto-override-v2', JSON.stringify({m: 720, ts: Date.now()}))` = forced day, `{m: 60, ...}` = night; then reload (same tab keeps sessionStorage). Remove the key to restore the live clock.
- **VARIANT-STATE FILES (new)**: on boot the app fetches `/variant-state/current*variant.json` and applies them OVER localStorage. Consequence: **seeding `cyto-varlab-v1`/`cyto-bglab-v7` in localStorage and reloading does NOT stick** — the files win. To switch variants/dials you must either (a) drive the LIVE lab UI (open "Variant Control ›", set `<select>`s and `<input type=range>`s via the native value setter + dispatched `input`/`change` events — they apply without reload), or (b) POST a file: `POST http://127.0.0.1:8155/save-variant` with JSON `{"name":"currentorbsvariant","data":{"pick":"o6","dials":{}}}` then reload. **If you use (b), first GET the current file and restore it byte-identical when done.** Do not leave the user's saved state altered. Do not press the lab's SAVE/SAVE ALL buttons except in the one save-system test in Part H, with the same GET-first/restore-after discipline.
- The background canvas alphas ride a breathing `--amb` variable and hairline draws crawl even at low speed; for pixel-diff comparisons of static properties, pin `document.documentElement.style.setProperty('--amb','0.4')` and compare same-phase or frozen states, or your diffs measure the breath, not the thing.

## Viewports (grown set)

Day sweep (top + bottom of every route at each):
`3440x1440`, `2560x1305`, `1920x1080`, `1536x864`, `1366x768`, `1280x800`, `1024x768`, `768x1024`, `430x932`, `412x915`, `390x844`, `390x664`, `375x667`, `360x780`, `320x568`, and landscape phones `844x390`, `932x430`.

Night sweep: all 21 routes at `1536x864`, `390x844`, `375x667`, `844x390`, `2560x1305`.

Routes: `#/`, `#/panels`, `#/glasses`, `#/science`, `#/about`, `#/faq`, `#/contact`, `#/manuals`, `#/affiliates`, the 8 `#/science/<slug>` articles/interviews, and the 4 `#/policy/<slug>` pages.

---

# Part A — Regression re-verification of last night's fixes (each one individually, with evidence)

1. **Hero copy vs the dial**: at every width 1024–1920 (step ≤ 100px, height 864) AND the odd aspects 1450x1200, 1366x864, 1280x1024: no hero text rect may intersect the dial svg by more than 0px. Below 1500px the layout must be stacked.
2. **Spectrum scene (home)**: on phones (≤560px) the four marker captions under the numbers exist, are visible at the scene's end state, never collide pairwise, and cause no horizontal overflow; tick lines stop clear of the wavelength numbers at EVERY viewport.
3. **Home science section on phones**: the three-graph stack is absent ≤720px; the "See the transmission data" button still present and clickable.
4. **Glasses transmission charts**: minimum rendered font across all chart text ≥ 12px at every viewport (measure via getScreenCTM, not the computed px).
5. **Reveal behavior**: on `#/panels` at 390x844, walk the page in 6% scroll steps; after each settle (≥1s) no in-viewport copy block may sit below 0.85 effective opacity.
6. **Sun/moon video tiles**: with each CARDS skin active, hover both tiles — no gloss sweep, no backdrop change, no artifact band at the tile bottom (frame-sequence the bottom 40px during hover in/out).
7. **Session clock**: drag or keyboard-step the hero dial, wait 1s, reload the SAME tab → time survives; close context/new tab → real clock returns; `localStorage` must never contain `cyto-override-v2`.
8. **Cart layering (the v2 F1 pair)**: with the drawer open at 1536 and 390: the header cart toggle closes it with a real pointer; the Day/Night control flips theme with the drawer open; the drawer's own Close button passes elementFromPoint; Escape and scrim still work.
9. **B11 regression is gone** from the menus, but check its replacement family (Part C) keeps price+label structure in idle/hover/Added at 320–430px widths.
10. **Hero dial keyboard**: focus the dial svg (`role="slider"`), press ArrowRight/ArrowLeft/PageUp/PageDown/Home/End — aria-valuenow moves 15/60/limits, the readout updates, a visible focus ring appears on the handle.

# Part B — VARIANT RANKINGS (the main decision input; be opinionated and complete)

For every family: exercise EVERY option at 1536x864 day + night AND 390x844 day; screenshot each; rank ALL options with per-option verdicts (keep / usable / prune, one sentence why); name a winner and a runner-up; where dials exist (the ≡ button next to each picker), find and REPORT the dial values that make the winner best (list the exact numbers).

- **BG (39 + Off)**: rank the top 8 overall. Judge the new families specifically: HY1–HY4 must read as *genuinely three-dimensional hyperbolic geometry that makes sense* (not flat diagrams — that was the rejection reason last round); Q8–Q10 against Q1/Q4/Q6; W1–W8 against the S/H keepers. Verify theme purity (day = warm family only, night = violet family only) on every NEW option at slider defaults AND at intensity 6 / density 4 / scale 2. Flag any moiré, shimmer, or motion-law concern (rotation must stay ≤ 0.2 rad/s at speed ≤ 16).
- **ORBS (o1, o3, o6–o10)**: the brief was "genuine glass that reflects properly and has the right kind of transparency". Judge each as a MATERIAL: does o6 read as solid clear glass, o7 as tinted lens glass, o8 as a thin bubble, o9 as water, o10 as dense lead crystal with dispersion? Check: page shows through the transparent ones; moons lens/refract through the ball; reflections stay physical during the armillary orbit (sample 8 frames over 30s); nothing decays to brown in day. Rank + winner. Test the ORBS dials (mirror/glass/frost/refract/tint) actually change the render live.
- **HERO (h2–h5, phone-only)**: at 390x844, 375x667, 412x915, 320x568 — which makes the instrument dominant WITHOUT clipping problems or unreadable copy? h5 deliberately crops the arc: judge whether that works or fails. Check the h4 chip never overlaps the orbs and its nowrap title never overflows at 320.
- **BUY (b1, b2, b12–b16)**: full state machine per option (idle/hover/focus/active/Added/drawer-open/linger) at 1536 day+night and 390. Added state must keep the price visible and the skin intact on every option. Rank for "premium instrument commerce, works in BOTH themes".
- **CARDS (k2, k6–k10)**: on the science hub, home reading cards, and article end cards; day+night; hover transitions must be smooth (no property snapping — census in Part E cross-references this). Rank.
- **CART (c2, c3, c6–c10)**: open the drawer over a busy page (glasses) in both themes per option; readability of items/totals, checkout prominence, empty state. Rank.
- **DEPTH (d11–d18)**: scrub the home two-depths scene to 25/50/75/100% per option; judge tissue-read (must not be muddy brown), beam legibility, label contrast (measure the label color vs its band). Rank.
- **GRAPH (g1, g5, g9, g11–g15)**: on glasses charts + panels research window, both themes. The incumbent to beat is g9 floating. Rank.
- **MELA (m2, m4, m5–m9)**: on the glasses melanopsin sweep AND its new second mount at the top of `#/science/melatonin`. The incumbent is m2 transparent. Rank.
- **Combination matrix (bigger than v2)**: capture at minimum — top-3 BG × winner CARDS × science hub (1536 night + day); top-2 BG × winner ORBS × winner HERO on home phone (390 night + day); winner BUY × top-2 BG on glasses phone; winner GRAPH × top-2 BG on glasses desktop; winner CART over winner BG. Verdict per cell; name the single best full composition for phone home and desktop science.

# Part C — NEW CONTENT quality (built last night; judge it hard)

1. **About** (`#/about`): full-page judgment at 1536, 390, 2560, both themes. Is it now a sensible, coherent page? Check: no dead vertical space anywhere (measure the largest content-free vertical gap; flag > 220px), the sun/moon band's discs stay inside their cards at all widths, the engineering split stacks cleanly ≤900px, the exploded-head video plays/loops without a visible seam (sample first/last frames), the three commitment cards are fully readable once revealed.
2. **Utility sheet integration**: About/FAQ/contact/manuals/affiliates/policy pages now use translucent themed sheets. Verify: text contrast on the sheet passes pixel-sampled AA math (compute contrast from actual rendered pixels: text ink vs its real local background) in BOTH themes at 1536 and 390; the sheet never renders as pure white in day or pure black at night; backdrop blur doesn't tank scroll smoothness on these pages (sample scroll frame intervals).
3. **Hero video (new cut)**: it is now 13s — Jordan reading (0–9s) then one red portrait (9–13s). Verify in the rendered hero: no white product-only segment remains; the 9s cut lands cleanly inside the mark mask; the 13s→0s loop seam is not a hard luminance jump (compare last vs first frame region inside the mask); playback quality shows no obvious upscaling artifacts at 2560.
4. **Melatonin article**: opens masthead → melanopsin-480 sweep scene → body. Judge whether the mech placement reads as intentional; scrub it fully; confirm the unboxing flat-lay image is gone from the whole article; remaining images load and fit.
5. **Dosing article**: confirm NO animation scene between masthead and body; check the page for leftover dead space where it used to sit.

# Part D — Typography, spacing, rhythm (deeper than v2's censuses)

1. **Type census v2 delta**: recount distinct rendered (family, size, weight, line-height) tuples across three representative routes at 1536 and 390. Compare against v2's count of 70; list the current top offenders (near-duplicate sizes within 1.5px).
2. **Line-length census**: every text block > 2 lines — flag measures > 95ch or < 25ch at any tested viewport.
3. **Vertical rhythm**: on home, science hub, glasses at 1536: measure every section boundary gap (last content baseline → next heading top); report the distribution; flag outliers > 1.8× or < 0.4× the route median (the historical bug class).
4. **Heading-margin consistency**: for each heading level per route family, list distinct (margin-top, margin-bottom) pairs; flag inconsistency within the same template.
5. **Letter-spacing + case census**: all uppercase micro-labels — tracking should be consistent per role; flag strays.
6. **Micro-label optical size at 3440 and 2560**: after last night's 13/14px caps — is anything STILL optically undersized on the biggest screens? Is anything now too large at 320?
7. **Numeric alignment**: all price/figure columns (cart, spec sheets, charts) use tabular figures (widths of '1' vs '8' equal) — sample rendered widths.

# Part E — Interactivity depth (new dedicated part)

1. **Hover census**: enumerate EVERY interactive element (a, button, [role], input, summary) per route at 1536; for each, diff computed style on hover; flag any that (a) changes with no transition (snap), (b) transitions properties like width/height/top that cause layout shift of neighbors, or (c) shows no affordance change at all AND no cursor:pointer.
2. **Focus census**: Tab-walk each route (if synthetic Tab is unreliable in your bridge, step focus via JS `focus()` over the tabbable set AND note the caveat): every focusable element must show a visible focus indicator (pixel-diff the element region focused vs not); order must follow visual order; no focus trap outside the cart drawer; Escape paths (cart, language, mobile menu) return focus to their openers.
3. **Touch-target sweep** at 390x844, 412x915, 320x568: every interactive center ≥ 44×44 effective and ≥ 8px from its nearest interactive neighbor (the header cluster was fixed last night — verify sitewide now: accordions, qty steppers, footer links, orb links, pagination if any).
4. **Real-coordinate occlusion sweep** (v2's D2) at 1536x864, 390x664 AND NEW 3440x1440 + 844x390: center-probe every interactive element on all 21 routes. The hero dial svg is now itself keyboard-operable; its center hit ownership by the stage wrapper is ACCEPTED design — do not re-file it.
5. **Cart torture v3**: add→qty 99→qty 1→remove→re-add across BOTH products + a stand; mixed cart totals must be exact (cross-check prices against the repo's realdata.js); drawer open during: route change, theme flip, viewport rotate 390x844→844x390, reload (cart persists, drawer closed-state sane); the four dismissal paths each via real pointer.
6. **Hero dial full contract**: three full pointer sweeps (drag through 24h) sampling every 2h — theme flips at sunrise/sunset without strobing (no full-page flash: sample mid-drag frames); keyboard contract per Part A.10; the "Now" chip resets to the real clock.
7. **Forms**: contact page — submit empty, partial, valid; inline validation messages appear, are readable in both themes, and the layout does not jump.
8. **Scroll-linked scenes**: for EACH pinned scene sitewide (spectrum, depth, day-dial, panel-light, shutter, melanopsin ×2, family scaling): 21-step scrub walk at 1536x864 AND 390x844 — at every step, no copy under the sticky header, no overlap of neighboring sections, beat text legible; then the resize-mid-scrub check (1536→390 at 50% progress: normalized progress must be preserved within ±0.15 — this was fixed last night, verify on EVERY scene, not just home).

# Part F — Technical sweeps (all new or deepened)

1. **Console sweep**: collect console errors/warnings on every route load + one full scroll; anything above info level is a finding (with stack).
2. **Network audit**: per route — any 404/failed request; total transfer; largest assets; images served > 2× their display size (list worst 10); video elements with missing poster; fonts re-requested per navigation.
3. **Link integrity crawl**: every internal link/hash on all 21 routes resolves to a real route (no #/404s); every external link is https and carries rel=noreferrer if target=_blank; footer links match their labels.
4. **Image semantics**: alt-text census (decorative images empty-alt + aria-hidden; content images meaningful alt); loading=lazy below the fold; no layout shift on image load (compare pre/post-load rects on a throttle-free reload).
5. **Overflow patrol**: at ALL 17 day viewports on all routes: `scrollWidth - clientWidth` must be 0 at top, mid, bottom scroll positions.
6. **History chaos**: a 12-step random route walk, then 12× back + 12× forward — every step lands on the right route with scroll at top and no console errors.
7. **Fresh-tab matrix**: 6 routes cold-loaded in brand-new contexts (no storage) — correct first paint theme per real clock, no flash of wrong theme, variant-state files applied (data-cards/data-orbs attributes match the saved files).
8. **Perf sampling (bridge-honest)**: per route: navigation timing (domContentLoaded, load), the heaviest long task if observable, and scroll jank sampling (rAF interval distribution over a 10s scroll) on home + one article at 1536 and 390. If your bridge cannot measure something, say so in NOT COVERED — no fake numbers.

# Part G — The save/load system (Part H referenced above; one careful pass)

1. GET each `/variant-state/current*variant.json`, snapshot contents.
2. Via the lab UI: change ORBS to a different preset + move one dial; press that category's save; verify the file changed (GET); reload; verify the pick+dial survived; open a SECOND context (fresh storage): the same pick+dial must apply there too (the whole point: desktop→phone).
3. BG per-page: set scope "this page" on `#/science`, pick a different background, save bg; verify `#/science` shows it while `#/` keeps the global one, across reloads and in the fresh context; "un-page" removes it.
4. **Restore every file to its step-1 snapshot via POST and verify byte-equality.** This is mandatory cleanup.
5. Failure modes: POST with the 8146-served page open (CORS cross-port) must still succeed; a malformed name must 400 and the UI must surface the failure (flash message), not silently lie.

# Part H — Night parity + reduced-motion best-effort

1. Night parity at the 5 night viewports across all routes (v2 standard: overflow, media, C0/C1 corruption, footer, chart inversion) PLUS: the new sheets, new BG options, new orb presets — no accidental warm strays at night, no violet strays in day (computed-pixel classification, not eyeballing).
2. Reduced-motion: if your bridge can emulate `prefers-reduced-motion`, verify: BG canvas freezes, orb moons freeze at their static pose, pinned scenes remain reachable/readable at every scroll position, no CSS animation continues (census animated elements). If you cannot emulate it, mark NOT COVERED explicitly.

---

## Report format

1. Executive verdict: score /10 for design, usability, consistency, commerce-readiness; three-sentence overall judgment; the five most important things to do next.
2. Parts A–H with findings (`A1-1` style IDs, severity, confidence, evidence links).
3. ALL variant rankings in one consolidated section (the user reads this first — make every ranking table complete, with per-option one-liners and the winner's dial values).
4. Severity-bucketed findings table.
5. What tested clean (only what you actually exercised).
6. Coverage ledger (route × viewport × theme grid) + NOT COVERED list with reasons.
7. The 30 highest-impact improvements, ranked, each with a one-line implementation direction.

Work sequentially, save evidence as you go (assume you may be interrupted), and never let a pretty screenshot substitute for a measurement.
