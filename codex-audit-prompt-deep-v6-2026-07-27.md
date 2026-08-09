# CytoLED DEEP AUDIT v6 — 2026-07-27 (post-R4 build; supersedes v5)

You are auditing a built React + IBM Carbon storefront. v5 delivered 2,046 screenshots, a 18-row regression battery and complete per-family rankings, but ran out of budget in Parts D–I and judged every variant at factory dial settings. **v6's three mandates: (1) TWEAK THE KNOBS — variants are judged across their dial space, not at defaults; (2) new measurement axes (zoom, DPR, clock, soak, network, Lighthouse, bundle/main-thread anatomy); (3) survive the 2-hour session ceiling by design — priorities, time-boxes, and a continuation manifest are part of the deliverable.** Honest gaps beat fake passes; measurements over impressions, always.

## Targets

- Site: `http://127.0.0.1:8146/variant-a-responsive-2026-07-22/dist/index.html` (or the same path on `:8155`)
- Repo (READ-ONLY cross-checks): `C:\Users\mclgm\Documents\WJRDirectedWebsite\variant-a-responsive-2026-07-22`
- Output: `cytoled-deep-audit-v6-2026-07-27/CYTOLED-DEEP-AUDIT-V6-REPORT.md` + `screenshots/` + `data/` + `lighthouse/` under your outputs directory.

## Session budget protocol (NEW — this is a deliverable, not advice)

You get ~2 hours per session. Therefore:

1. Parts are ordered by value below. Work them IN ORDER; never let a low part starve a high one. Each part carries a **time-box** — when it expires, write what you have, mark the rest NOT COVERED, move on.
2. **Checkpoint continuously**: save screenshots/datasets as you go, and after EVERY part append to `data/continuation-manifest.json`: `{ part, status: done|partial|skipped, evidence: [paths], remaining: ["exact next actions"] }`.
3. If a second session runs this same prompt, it MUST read the manifest first and resume from the first non-done part — never redo finished work.
4. The report is written incrementally (a stub with all part headings first, filled as parts complete), so an interrupted session still leaves a coherent report.

## Law Zero (unchanged, non-negotiable)

1. Real pointers only: a control works only if `elementFromPoint` at its visual center resolves to it/descendant AND a real click there produces the effect. Programmatic `.click()` lies.
2. Every finding: severity, confidence %, exact viewport+theme+state+dial values, screenshot, dataset where relevant. Every PASS states what was exercised.
3. Coverage ledger + explicit NOT COVERED with reasons. Never imply coverage you didn't do.
4. Dev chrome (the "Variant Control ›" panel, `#/lab`) is a tool you USE, never a finding target.
5. Screenshot clips are PAGE coordinates; full-page captures un-stick pinned scenes — shoot those viewport-only.
6. KNOWN-ACCEPTED, do not re-report: the 1px `scrollWidth` excess with the cart drawer closed; the lab strip itself; `#/lab`; the hero video's 1.8px cover-fit rounding at 2560.

## Harness knowledge (updated for R4 — read before testing)

- **Theme forcing**: `sessionStorage.setItem('cyto-override-v2', JSON.stringify({m: 720, ts: Date.now()}))` day / `{m: 60,...}` night, then reload (same tab). Remove the key to restore the clock. The `?t=HH:MM` query param also pins the clock (useful for the clock-axis part).
- **Variant-state files exist for SIXTEEN categories** (`/variant-state/current{bg,orbs,hero,buy,cards,cart,depth,graph,mela,huelink,dial,fam,bgq,orbeng,glass,video}variant.json`). They apply OVER localStorage on boot: switch variants via the LIVE lab UI (native setter below) or by POSTing files. GET-snapshot every file before testing, POST snapshots back after, verify byte-equality.
- **Driving the lab** (proven; "the bridge could not drive the dials" is not an acceptable NOT-COVERED):
  `const el = document.querySelector('input[aria-label="Background intensity"]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '6'); el.dispatchEvent(new Event('input', {bubbles: true}));`
  Same for `<select>`s (HTMLSelectElement + `change`) and per-category dial sliders (open with `≡`; each `input[aria-label]` names category + dial).
- **BG global sliders are now NINE**: int, spd, den, scl, hue, glo, **center** (the anchor glow, 0 = none — new), posX, posY. `glo` drives animated glow features LINEARLY; `center` drives the ambience blob alone.
- **ORBS now have TEN dials**: mirror, glass, frost, refract, tint + NEW prism (dispersion), rim light, ember (inner core), moon size, orbit speed. HUE LINK has a **shift speed** dial.
- **Fallback tier rows in the lab** (all persisted): BG QUALITY full/lite/off, ORB ENGINE gl/dom, GLASS full/lite, VIDEO motion/stills.
- Pin `document.documentElement.style.setProperty('--amb','0.4')` for pixel-diff work; `prefers-reduced-motion` emulation freezes canvas time (draws are STRUCTURED at t=0 by design — flat/blank frozen frames are findings).
- **Theme-convergent skins exist by design** (B23's night face IS B2's gel): run uniqueness comparisons in DAY unless testing the split itself.
- Local video needs a Range-capable server (both provided servers are); if your bridge cannot decode the codecs, test presence/dimensions/network behavior and mark playback NOT COVERED.

## Current inventory (derive live counts from the UI; this is the expected baseline)

- **BG: 55 + Off** — keepers S1–S6, H1/H3–H6, C1/C2, M2/M7, X1/X4, Q1/Q4/Q6/Q8/Q10, W8; R2 AP1–AP5, CB1–CB4, F1–F6; R3 survivors HY6/HY7, AP6–AP8, CB5/CB6, DU2, FR3; **R4 new: HY8 dodecahedral rooms {5,3,4}, HY9 cubic chambers {4,3,5}, HY10 hyperbolic atrium {7,3} (face-rendered rooms / geodesic-edged floor — judge whether these FINALLY deliver the legible inside-a-honeycomb feeling), AP11 recrystallize, AP12 zone refine, AP13 anneal breath, DU3 sunbeam dust, CB7 room grid.**
- **ORBS: 18** — o1, o3, o6, o7, o9 (favorite), o10, o11–o14 (text-in), o15–o17, **NEW o18 iridescent shell, o19 molten core, o20 mercury, o21 ice, o22 plasma shell.**
- **HERO: 6** (h3, h6–h10, phone-only presentation) · **BUY: 17** (b1, b2, b17–b27, **NEW b29 split aurora, b30 dawn press, b31 day lantern, b32 deep cap**) · **CARDS: 8** (k2, k9, k11–k16) · **CART: 7** (c2, c6, c11–c15) · **DEPTH: 6** (d14 + **NEW d31 amber specimen, d32 lightbox film, d33 living flush, d34 frosted laminae, d35 ink section**) · **GRAPH: 7** (g9, g14, g16–g20) · **MELA: 5** (m2, m10–m13) · **DAY DIAL: 5** (w2, w3 + **NEW w8 horizon line, w9 light ledger, w10 golden cards**) · **ONE HEAD: 11** (f1–f6 + **NEW f7 x-ray, f8 showroom spot, f9 gallery bronze, f10 light floor, f11 seam wipe**) · **HUE LINK on/off + speed dial** · the four tier rows.
- Routes: the 22 from v5 (that list IS the manifest). Deleted and must NOT appear anywhere: hy5, ap9, ap10, du1, fr1, fr2, d19–d30, w4–w7, b28.

---

# Part A — REGRESSION BATTERY v2 (time-box 25 min; 22 rows, one check each, evidence each)

Every row was a real shipped defect. A FAIL here leads the report. Rows 1–18 are v5's battery verbatim (sticky/pinning kill with the html/body overflow assertion; header/drawer z-order; `.is-added` skin hold — now across ALL 17 buy options; SVG type floor ≥12px at 320–390; spectrum caption overlap; theme-flip contrast (NOTE: night→day now deploys a dark glyph halo on the hero copy — measure GLYPH EDGE legibility mid-flip, frames at ~80/160/300ms, not just box percentiles); orb moon z-order; mojibake/C1; RM source-order defeat; hue-link stale-target after orb-click navigation; honeycomb wrap seam HY6 at speed 8; dead dials (see Part B — full matrix); canvas motion law at speed 16 + flashing >3Hz; video delivery/no banned paths; cart timing+torture; orb shader seams o9/o11/o16; boot clobber with empty file dials; contact form truth). NEW rows:

19. **VIDEO stills is AUTHORITATIVE**: set VIDEO=stills, then scroll a SectionVideo out and back into view, flip tab visibility, and navigate to a route with videos — nothing may ever play until VIDEO=motion (which must resume the hero).
20. **BG QUALITY off is truly off**: with bgq=off, the bg canvas buffer must be 1×1 and NO rAF work may occur (count wakeups via a patched requestAnimationFrame over 3s — expect ~0 attributable to the bg engine, vs 60/s at full).
21. **GLASS lite coverage**: under glass=lite, enumerate EVERY element whose computed backdrop-filter ≠ none. Expected: zero (any leak = finding with the selector).
22. **glo linearity**: on three glow-heavy BGs (q8, f6, beaconline f5), measure painted-glow area at glo = 1 / 2 / 4 — the response must be roughly proportional (flag clearly super-linear blowups; the quadratic call sites were normalized in R4).

# Part B — KNOB-DEEP VARIANT RANKINGS (time-box 45 min; THE primary deliverable)

**The v5 flaw you must not repeat: judging variants at factory settings.** A variant's ranking is now the best it can look anywhere in its dial space.

## B1. BG recipe grids (top priority)

For EVERY BG option (55): capture a **recipe contact sheet** — the variant at these seven recipes, day AND night, 1536×864 (14 cells per variant; drive the real sliders):

- `default` (int 2.4 / spd 1 / den 1 / scl 1 / glo 1 / center 1 / pos .5/.5)
- `calm` (int 1.6, spd 0.4, den 0.7, glo 0.7, center 0.6)
- `bold` (int 6, den 4, scl 2, glo 2)
- `sparse-large` (den 0.4, scl 2.6)
- `dense-small` (den 5, scl 0.5)
- `no-center` (**center 0**, glo 1.6 — the new zeroable anchor)
- `repositioned` (posX 0.2, posY 0.75)

Rank every option on its BEST cell, and record WHICH recipe that was. For the **top 12**, go deeper: hunt the dial space freely and publish 2–3 named **ship recipes** (exact nine-value lists) per variant, at least one with center=0. Flag any dial position producing clipping, banding, moiré, blown whites, or apparent motion-law violations (exact values = finding). Specifically judge: do HY8/HY9/HY10 deliver a *legible, serious* inside-the-geometry feeling at their best recipes (their reason to exist); are AP11–AP13 better than W8/AP6; does DU3's sunbeam beat M7/DU2.

## B2. Non-BG families (each at min/mid/max of every category dial, day + night + 390 phone)

- **ORBS (18)**: sweep all TEN dials on o9, the best text-in, and each NEW option (o18–o22). Judge material believability across an orbit (8 frames), label legibility for text-ins, nothing brown in day, dispersion/rim/ember dial ranges that stay tasteful. Rank; name best classic + best text-in + best NEW.
- **BUY (17)**: idle/hover/focus/active/**Added**/drawer-open per option, both themes; glow/depth/corner sweeps; do b29–b32 beat b24 (the v5 winner)? Premium-in-BOTH-themes remains THE test.
- **DEPTH (6)**: do d31–d35 finally beat d14? Scrub 25/50/75/100, chip contrast ≥4.5:1, band/ruler alignment, glow+ground sweeps; d34's stepped real blur judged explicitly.
- **DAY DIAL (5)** and **ONE HEAD (11)**: scrub-walk each variant (10 steps); the assembly must EASE (fam ease dial visibly paces it); rank w8–w10 vs w2/w3 and f7–f11 vs f2–f6 ("more creative" was the order — are they?). Check f7/f8's dark stages keep ghost docks + labels legible at scrub 0%.
- **CARDS (8) / CART (7) / GRAPH (7) / MELA (5)**: quick re-rank only if something changed your v5 view; otherwise reconfirm winners in two sentences each (v5 winners: k11, c12, g9, m11).
- **HUE LINK**: real-hover behavior (try raw CDP `Input.dispatchMouseEvent` moves before declaring hover impossible): ease in/out, register hold (mean luminance within ~20%), the SPEED dial at 0.25/1/3, off = fully inert, leak check after orb-click navigation. Then the **hue-link × BG matrix**: hover each family over the top-8 BGs — flag families that CLASH with a background's own palette.
- **Combination matrix**: winner composition per context (phone home / desktop science / glasses commerce), actually tested cells this time (top-3 BG × winners), plus one **whole-journey walk** (home→panels→science→article→glasses with your recommended per-page assignments, screenshots as one narrative sequence — does the site cohere as a journey?).

# Part C — FALLBACK TIER + PERFORMANCE ANATOMY (time-box 20 min)

1. **Tier visual audit**: full vs lite vs off screenshots per element (BG top-3 variants, orbs, glass surfaces, videos) — is lite *shippable*, not just functional? Judge the **all-lite composition** on phone as a whole.
2. **Measured deltas**: rAF interval distribution + long tasks over 10s idle and 10s scroll, per tier switch (full vs lite vs off; gl vs dom; glass full vs lite). The tier earns its existence with numbers.
3. **BG cost league table**: frame-time distribution for EVERY BG option at defaults (3s sample each) — rank all 55; flag any that can't hold ~60fps at 1536 and anything whose lite mode doesn't materially help.
4. **Main-thread anatomy**: over a 15s mixed session (scroll home + one pinned scene + a variant switch), attribute long tasks: canvas painting vs React renders vs scroll handlers. This directly informs a planned OffscreenCanvas worker move — report the % of main-thread time the BG engine consumes.
5. **Bundle anatomy**: from dist/, report chunk count + sizes (there is ONE ~1MB js chunk by design right now), and the top 5 code-splitting opportunities with estimated first-load savings (route-level lazy candidates, vendor split, lab chrome). Read-only analysis.

# Part D — LIGHTHOUSE (time-box 12 min; labeled LAB-ON-LOCALHOST, never launch-predictive)

Run `npx lighthouse` (Chrome present) on 4 routes (/, /glasses, /science, one article) × mobile + desktop presets × day forced; save JSON+HTML under `lighthouse/`. Rules of honesty:

- The localhost baseline is doubly distorted: no real network/CDN (inflates) AND the static server sends uncompressed HTTP/1.1 (deflates — the 1MB JS would ship ~343KB brotli/h2 in production). Therefore: **quote the Performance score only with the LAB label**; lead instead with TBT/long-tasks, CLS, and the opportunity lists (unused JS/CSS, render-blocking chain, font-display, image sizing) — those transfer.
- Accessibility / Best-Practices / SEO categories are hosting-independent — report those in full; a11y flags feed the findings table.
- **Differential runs are fully valid**: home with everything FULL vs everything LITE (same hosting both sides) — report the measured Lighthouse delta the fallback tier buys.
- The production verdict is explicitly deferred to a post-deploy field pass (PSI on the Shopify-hosted build).

# Part E — NEW AXES (time-box 25 min; sample-based, not exhaustive)

1. **Browser zoom**: 125% / 150% / 200% on home + glasses + one article at 1280×800 — reflow correctness (WCAG 1.4.4), no horizontal scroll, no overlap, pinned scenes still pin.
2. **DPR**: 1536×864 at deviceScaleFactor 1 vs 2 — canvas/orb crispness, halo/border rendering, chart hairlines.
3. **Clock axis**: `?t=` at 06:20, 08:00, 13:00, 16:30, 19:00, 20:58, 21:02, 00:30, 04:00 — intra-mode grading stops visibly grade; the sunrise/sunset flip is hard and clean; the hero dial readout agrees with the forced time.
4. **Soak + leak**: top-5 BGs, 4 minutes each running — frame-rate decay, JS heap slope, listener counts before/after 30 route switches, canvas NaN/blowup watch.
5. **Slow network**: Fast-3G throttle, cold load of home + glasses — first-paint experience, poster-before-video, layout stability while assets trickle, nothing unstyled.
6. **Multi-tab**: theme override and cart mutations in two tabs — define observed behavior (sync or independent), flag only genuine breakage.
7. **Viewport extensions** (spot pass at top+mid+bottom, home + glasses + science): 5120×1440, 2560×1440, 1512×982, 1180×820, 820×1180, 912×1368, 344×882, 280×653. Full 22-route sweep NOT required at these — findings only.

# Part F — COVERAGE DEBT from v5 (time-box 15 min; these were NOT COVERED — attempt with the stated techniques, else one-line NOT COVERED again)

1. Reduced motion: try launching the audit browser with `--force-prefers-reduced-motion`. Canvas frozen-but-structured, orbs frozen, hue-link snaps, zero running transitions (the RM final-word sweep), pinned content reachable.
2. Save/load POST round-trip: change ORBS + one dial → save → file changed → reload survives → fresh context matches → restore snapshots → byte-equality. Malformed name → 4xx + visible error.
3. History chaos: 12 random routes, 12× back/forward — route correctness, top scroll, console silence.
4. Fresh-context matrix: 4 routes in brand-new contexts — clock-correct first paint, no wrong-theme flash, variant-state defaults applied (all sixteen data-*/pick states).
5. Link integrity crawl (internal resolve; external https + noreferrer).
6. Typography stats, scoped to make it happen: distinct rendered type tuples + line-length census on home + glasses only, 1536 + 390.
7. Quick sweeps: EN language chip (does it function; layout with longer strings), per-route `<title>`/meta/og, forced-colors mode render (one route), print stylesheet (one route).
8. Numeric-claims cross-check: prices, LED counts, nm ranges, weights in rendered copy vs `src/realdata.js` — any mismatch is a HIGH (truth law).

# Part G — NIGHT + CONSOLE + OVERFLOW STANDING SWEEPS (time-box 12 min)

22 routes × {1536×864, 390×844, 320×568} × night + the standard overflow patrol (scrollWidth == clientWidth, remembering the accepted 1px case) + console watch during the whole session (anything above info = finding) + a 25-switch rapid variant-cycling burst across ALL sixteen categories watching for errors/blanking/leaked listeners.

---

## Report format

1. Executive verdict (scores /10: design, usability, consistency, commerce, **performance-readiness**; five most important next moves).
2. **Part A regression table first** (22 rows, PASS/FAIL/NOT COVERED, evidence links).
3. **Knob-deep rankings**: per-family tables with best-recipe columns + the ship-recipe lists + the hue-link×BG matrix + the journey verdict. This is what the user reads first — protect its time-box above all.
4. Tier/perf anatomy with the numbers tables (league table, tier deltas, main-thread attribution, bundle anatomy).
5. Lighthouse table with the LAB caveat block + the full/lite differential.
6. Parts E–G findings; severity buckets; what tested clean (exercised only); coverage ledger; **continuation manifest**.
7. The 30 highest-impact improvements, ranked, one-line implementation direction each.

Save evidence incrementally; assume interruption; the manifest is mandatory even on a clean finish.
