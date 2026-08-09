# CytoLED DEEP AUDIT v5 — 2026-07-26 (supersedes the unused v4 draft; go beyond v3 in every dimension)

You are auditing a built React + IBM Carbon storefront. v3 (2026-07-25) produced 1,327 screenshots, 47 datasets, 357 route×viewport×theme cells and 12,447 occlusion probes — **v5 must exceed it**: more viewports, a dedicated PAST-FAILURE regression battery (Part A — every failure mode this project has ever shipped gets a standing check), complete rankings of the CURRENT twelve variant families (three are brand new), full dial×variant matrices (not per-category samples — that sampling gap let dead dial combos through last round), and behavioral specs for the new interaction systems. No time cap. Honest gaps beat fake passes.

## Targets

- Site: `http://127.0.0.1:8146/variant-a-responsive-2026-07-22/dist/index.html` (or the same path on `:8155`)
- Repo (READ-ONLY cross-checks): `C:\Users\mclgm\Documents\WJRDirectedWebsite\variant-a-responsive-2026-07-22`
- Output: `cytoled-deep-audit-v5-2026-07-26/CYTOLED-DEEP-AUDIT-V5-REPORT.md` + `screenshots/` + `data/` under your outputs directory.

## Law Zero (unchanged, non-negotiable)

1. Real pointers only: a control works only if `elementFromPoint` at its visual center resolves to it/descendant AND a real click there produces the effect. Programmatic `.click()` lies.
2. Every finding: severity, confidence %, exact viewport+theme+state, screenshot, dataset where relevant. Every PASS states what was exercised.
3. Coverage ledger + explicit NOT COVERED with reasons. Never imply coverage you didn't do.
4. Dev chrome ("Variant Control ›" panel, `#/lab`) is a tool you USE, never a finding target.
5. Screenshot clips are PAGE coordinates; full-page captures un-stick pinned scenes — shoot those viewport-only.
6. KNOWN-ACCEPTED, do not re-report: the 1px `scrollWidth` excess with the cart drawer closed (cosmetic, ruled); the lab/dev strip itself; `#/lab`.

## Harness knowledge (updated since v3 — read before testing)

- **Theme forcing**: `sessionStorage.setItem('cyto-override-v2', JSON.stringify({m: 720, ts: Date.now()}))` day / `{m: 60,...}` night, then reload (same tab). Remove the key to restore the clock.
- **Variant-state files exist for ALL TWELVE categories** (`/variant-state/current{bg,orbs,hero,buy,cards,cart,depth,graph,mela,huelink,dial,fam}variant.json`, all GET 200). They apply OVER localStorage on boot. Consequences: (a) localStorage seeding + reload does NOT stick — switch variants via the LIVE lab UI (native setter below) or by POSTing the file; (b) snapshot each file via GET before touching it, POST the snapshot back after, verify byte-equality.
- **Driving the lab**: the native-setter technique is proven on this site — use it; "the bridge could not drive the dials" is not an acceptable NOT-COVERED:
  `const el = document.querySelector('input[aria-label="Background intensity"]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '6'); el.dispatchEvent(new Event('input', {bubbles: true}));`
  Same for `<select>`s (HTMLSelectElement prototype + `change`) and every per-category dial slider (open with the `≡` button by each picker; each `input[aria-label]` names category + dial).
- **Per-category dials** land as `--lab-<cat>-<key>` custom properties on `<html>`; per-page backgrounds via the BG row's scope select.
- The BG canvas alphas ride a breathing `--amb`; pin `document.documentElement.style.setProperty('--amb','0.4')` for pixel-diff work; emulate `prefers-reduced-motion` to freeze time for static comparisons (the draws are STRUCTURED at t=0 by design — flat/blank frozen frames are findings).
- Local video needs a Range-capable server (both provided servers are) and some CDP bridges cannot decode the codecs — if frames won't decode, test presence/dimensions/network behavior and mark playback NOT COVERED honestly.

## Viewports (24 — superset of v3's 17 and v4's 21)

Day, all 22 routes, top+mid+bottom: `3840x2160, 3440x1440, 2880x1800, 2560x1305, 1920x1080, 1728x1117, 1536x864, 1440x900, 1366x768, 1280x800, 1024x768, 768x1024, 430x932, 414x896, 412x915, 393x852, 390x844, 390x664, 375x667, 360x780, 360x640, 320x568`, landscape `844x390, 932x430`.
Night: all 22 routes at `2560x1305, 1536x864, 1440x900, 390x844, 375x667, 844x390, 320x568`.
Routes: the 21 from v3 PLUS `#/science/at-home-versus-research-dosing` (this list IS the manifest — do not derive your own).

---

# Part A — PAST-FAILURE REGRESSION BATTERY (every failure mode this project has shipped; one standing check each, evidence each)

These are not hypothetical: each one was a real shipped defect. A regression here outranks any new finding.

1. **STICKY/PINNING KILL (the worst one).** A global `html { overflow-x: clip }` once killed every `position:sticky` sitewide — pinned scenes became dead scroll runway with the content scrolling straight through, plus a broken sticky header. Check: on EVERY pinned scene (spectrum, depth, day-dial, panel-light, shutter, melanopsin ×2, family scaling) at 1536×864 AND 390×844, scroll to 25/50/75% of the track and assert the stage's viewport `top` stays pinned (≈0/at its sticky offset, tolerance 3px) rather than drifting negative; assert the header is sticky after 2000px of scroll on 6 routes; assert `getComputedStyle(document.documentElement).overflowX === 'visible'` and same for `body` unless a comment justifies otherwise. Also verify NO pinned scene's sticky element or ancestor gained `position: relative` overrides (CSSOM scan of rules matching the scene selectors).
2. **Header/drawer z-order see-saw.** The sticky header once swallowed real clicks on the drawer close button (programmatic `.click()` hid it). Check: drawer open at 1536 and 390, both themes — real-pointer click each of: drawer close ×, header cart button, header theme toggle. All three must work with the drawer open.
3. **`.is-added` skin shedding.** Carbon flips the Add-to-cart kind after adding, which once silently dropped every buy skin. Check: for EVERY buy variant (b1, b2, b17–b28), click Add, and assert the button's computed background/border/color still match that variant's skinned idle values (not Carbon defaults), day AND night.
4. **SVG chart type collapsing at small widths** (a ratio-converter floor once CAUSED 10.4px text). Check: minimum RENDERED font via getScreenCTM across ALL svg text on glasses + home + the melatonin article at 320/360/375/390 ≥ 12px.
5. **Spectrum caption overlap at 320** — no pairwise caption bbox intersection at 320/360/375/390; ticks clear of numerals.
6. **Theme-flip contrast trough.** Text and background once crossfaded on the same curve and met at mid-grey. Check: trigger a theme flip and sample header + hero copy contrast at ~1/3 and ~2/3 through the transition — never below 2.5:1 momentarily.
7. **Orb satellite z-order.** Moons once never passed IN FRONT of the ball. Check: sample 12 frames over 40s on the hero orbs — each orb's moons must appear both in front of and behind the ball across the cycle (pixel evidence).
8. **Mojibake/C1 controls.** Rendered-text scan sitewide for U+0080–009F and the classic `Ã¢â‚¬` decode families — zero tolerance.
9. **Reduced-motion defeated by source order.** `transition: none` blocks were once overridden by later equal-specificity rules. Check under RM emulation: computed `transitionProperty === 'none'` on a skinned buy button (b24), family-scaling SVG children (f2), day-dial stage stills (w6), and card hover skins; plus zero running CSS animations.
10. **Hue-link stale-target leak.** Clicking a hovered orb navigates without pointerleave and once left the next page permanently hue-shifted. Check: night theme, hover the PANELS orb until the background shifts warm, CLICK it, wait 2.5s on the destination — canvas must be fully cool again and `window.__cytoHueTarget` null. Repeat via the GLASSES orb.
11. **Honeycomb wrap pop.** The hyperbolic flights once popped visibly every boost period. Check: HY5 and HY6 at speed 8, frame-diff every 150ms across ≥ 2 full periods — max diff < 3× median (no seam spike).
12. **Dead dials per COMBINATION.** Category-level sampling let dead combos ship. Check the FULL matrix: for every category, for EVERY variant, sweep EVERY one of that category's dials min→max and pixel-diff (RM-frozen for static dials; pin `--amb`). Every (variant, dial) pair must visibly change something, except explicitly-designed exceptions which you list (known: b20/b27 pills ignore `corner` by design). This is the single largest table in the report.
13. **Canvas motion law (not covered by the repo's own gate).** `check:motion` only scans CSS keyframes. For each of the 8 fastest-moving BG variants (include the metronome FR1, the flights HY5/HY6/CB6, orbits Q8/F1), measure effective angular velocity at speed dial 16 — nothing may exceed ~0.2 rad/s; no luminance flashing above 3 Hz anywhere (sample the canvas at 30fps for 5s on the 5 most pulsing variants at intensity 6).
14. **Video quality/delivery.** No stacked-encode downscale: every `<video>`'s intrinsic size ≥ its rendered size at 2560; hero master is the 13.0s two-scene cut; all video requests 206/200, none 404; nothing fetched from a banned `/forge-assets/video/overnight/` path.
15. **Cart timing + torture.** Drawer visually on-screen within 600ms of (a) header-cart click, (b) Add to cart. Then the full torture: both products + stand, qty 99→1, totals cross-checked against `src/realdata.js`, drawer held open across route change/theme flip/rotate/reload, all four dismissal paths by real input, empty state.
16. **Orb shader glitches (this round's fix).** On o9, o11, o16: sample 10 frames per orb — no hard-edged straight cuts inside the glass (the lensed-moon seam), no bright hard band across the curvature (old softbox), no shearing at the silhouette when moons cross the limb. Gradient-edge scan plus your eyes; screenshot any suspect frame.
17. **Boot clobber.** With a category's state file present but its dials `{}` empty, live localStorage dials must survive a reload (empty file dial-sets must never wipe live dials).
18. **Contact form truth.** No fake success: empty submit → inline errors; valid submit → honest mailto hand-off + working copy button. No network request pretending to send.

# Part B — VARIANT RANKINGS (primary deliverable; CURRENT families — three are new since v3)

Method per family: exercise EVERY option at 1536×864 day AND night AND 390×844 day (screenshots of all three per option); rank ALL options (keep/usable/prune + one sentence); winner + runner-up; then **dial tuning**: for the winner, sweep each category dial min→max in 5 steps, screenshot, report the values you would ship; flag any dial position producing a broken/ugly state (finding, not preference).

- **BG (52 + Off).** Keepers: S1–S6, H1/H3–H6, C1/C2, M2/M7, X1/X4, Q1/Q4/Q6/Q8/Q10, W8. R2: AP1–AP5, CB1–CB4, F1–F6. **NEW R3 (judge these hardest): HY5 dodecahedral honeycomb {5,3,4}, HY6 cubic honeycomb {4,3,5}, HY7 hyperbolic starfield, AP6 anneal bloom, AP7 anneal weave, AP8 crystal growth, AP9 popcorn anneal, AP10 phase rain, CB5 lattice pulse, CB6 lattice flight, DU1 thermal columns, DU2 dust horizon, FR1 metronome arc, FR2 slow meteors, FR3 breath halo.** The user's favorites remain Q1, Q8, the slow suns (S1 top), the halos, W8 anneal pulse. Specifically judge: do HY5/HY6 deliver a *serious* inside-a-hyperbolic-honeycomb feeling (depth, geometry legibility, calm) — they exist because earlier hyperbolic attempts were rejected as "ugly cope"; are the anneal/dust evolutions better than their parents (W8, M7)? Verify theme purity on every R3 option at defaults AND intensity 6 / density 4 / scale 2. Flag shimmer/moiré/motion concerns. Rank the top 12 overall.
- **ORBS (13).** o1, o3, o6, o7, o9 (favorite), o10, o11–o14 (label INSIDE the glass), o15–o17. For the text-in four: label legibility pixel-sampled against the glass in both themes on the orange AND violet spheres; does the inside-the-sphere read as physical? For all: material believability across the orbit (8 frames/30s), nothing brown in day, and specifically confirm the R3 shader fixes hold at the limb (ties to A16). Rank; best text-in option named separately from best classic.
- **HERO (6, phone).** h3 + h6–h10. Hard rule per option at 320/360/390/412: instrument LARGE; time (and title where present) fully above or below it — zero overlap; no horizontal overflow. Rank.
- **BUY (13).** b1, b2, b17–b23, **NEW b24 split polished, b25 glass cap, b26 lantern, b27 split pill, b28 etched press** (all five evolve b23's day-solid/night-gel split — the user called b23 the most promising but needing serious work: did b24–b28 deliver?). THE test: premium in BOTH themes (b2's day weakness is the reference failure). Full state machine per option: idle/hover/focus/active/Added/drawer-open at 1536 day+night and 390 day. Corner dial must restyle every non-pill option (ties to A12).
- **CARDS (8).** k2, k9, k11–k16 — science hub + home reading + article end cards, both themes; hover transitions smooth, zero layout shift.
- **CART (7).** c2, c6, c11–c15 — judged over a busy page, both themes; item/total readability; checkout prominence; empty state.
- **DEPTH (7).** d14 (incumbent) + **NEW d25 glass shelves, d26 watercolor, d27 rose quartz, d28 dawn gradient, d29 soft focus, d30 layered vellum** (d19–d24 are deleted — if any still appear anywhere, that is a finding). Scrub 25/50/75/100%; wavelength-label chip contrast ≥ 4.5:1 on every option; band boundaries must align with the beams and the mm ruler on EVERY option (d25 especially — its shelves were rebuilt to preserve metric geometry); call out near-duplicates.
- **GRAPH (7).** g9 (incumbent), g14, g16–g20 — glasses charts + panels research window, both themes.
- **MELA (5).** m2 (incumbent), m10–m13 — both mounts, both themes.
- **NEW — DAY DIAL (6).** w2 (incumbent baseline), w3 panorama wash, w4 instrument track, w5 split field, w6 photo card, w7 minimal glow (no footage). This is the "Two lights, one rhythm" section the user called "still not quite great" — the ranking question is which presentation finally makes it great. Judge at 1536 + 390, both themes, at scrub 0/33/66/100%; the wash and crossfade dials must read on every option (A12).
- **NEW — ONE HEAD (6).** f1 (incumbent), f2 molten glow, f3 blueprint, f4 night luminous, f5 paper spec, f6 glass vitrine — the "One head, docked more times" section, ordered rebuilt "much more beautifully, including the transitions". Scrub the assembly at 10 steps: steps must EASE (no snapping) with the ease dial visibly pacing it; rank beauty of the family read at 1536 + 390, both themes.
- **NEW — HUE LINK (behavioral spec, not a ranking).** With the switch ON, night theme: hovering PANELS/GLASSES/SCIENCE orbs eases the background toward orange/violet/silver respectively over ~1s while the night lightness register HOLDS (measure mean luminance — must stay within ~20% of baseline); release eases back; switch OFF = no shift at all AND clears any pending shift; reduced-motion = instant snap, no ease; the leak check is A10. Verdict: does the interaction feel congruent and premium? Any jank (dropped frames during the ease, measured)?
- **Combination matrix — COMPLETE.** Top-3 BG × winner CARDS × science (1536 day+night); top-2 BG × winner ORBS × winner HERO × home phone (390 day+night); winner BUY × top-2 BG × glasses (1536 + 390 day); winner GRAPH × top-2 BG × glasses desktop; winner CART over winner BG; winner DAY DIAL and ONE HEAD over the top-2 BG; hue-link ON over the top-3 BG (hover during each — the family shift must not fight the BG variant's own palette). Verdict per cell + the single best full composition for phone home, desktop science, glasses commerce.

# Part C — Content and template quality

1. About: coherence at 2560/1536/390 both themes; largest content-free vertical gap (flag > 220px); engineering loop seam; commitments readable.
2. Utility sheets (About/FAQ/contact/manuals/affiliates/policies): pixel-sampled AA contrast of body text on the translucent sheets, BOTH themes, 1536 and 390 — formal ratios from rendered pixels.
3. Hero video: 13.0s two-scene cut; loop-seam luminance delta inside the mask; no upscaling artifacts at 2560.
4. Melatonin article: masthead → melanopsin sweep → body, sweep scrubs; no unboxing flat-lay. Dosing article: no scene between masthead and body, no dead space where it sat.
5. Reviews/affiliates: captions present, images load; ties to the A8 corruption scan.
6. Copy voice spot-check: 15 random headings/CTAs — instrument-calm register, no marketing froth, no em/en dashes in rendered copy.

# Part D — Typography, spacing, rhythm

1. Distinct rendered type tuples (family/size/weight/line-height) on home+glasses+one article at 1536 and 390; v3 counted 54 — regression? Worst near-duplicate clusters.
2. Line-length census: flag > 95ch and < 25ch at every tested width.
3. Vertical rhythm: section-gap distribution per route at 1536 AND 390; outliers > 1.8× / < 0.4× the route median.
4. Heading margins + letter-spacing per template; tabular figures in numeric columns (rendered-width '1' vs '8').
5. Micro-labels at 3840/3440/2880: optically balanced?
6. Baseline alignment in multi-column rows — flag drift > 3px.
7. NEW: the day-dial and one-head sections across every one of their variants — type must stay on the shared scale (no variant introducing rogue sizes).

# Part E — Interactivity

1. **Hover census**: CSSOM `:hover` diff (flag missing transitions on changed properties + any layout-affecting property) AND visual spot-verify of the top 20 interactive elements.
2. **Focus census**: full tab-order walk per route; visible focus every stop (pixel-diff); logical order; Escape paths restore focus.
3. **Touch sweep** at 320/360/390/412: every interactive ≥ 44×44 with ≥ 8px separation — sitewide.
4. **Occlusion probes** at 1536, 390x664, 3840, 2880x1800, 844x390 — every interactive center, all 22 routes.
5. **Hero dial**: three full drag sweeps (sample every 2h) — no strobe at theme boundaries; readout sync; "Now" reset; full keyboard contract.
6. **Pinned scenes — complete**: 21-step walks at 1536 AND 390 for all scenes; copy never under the sticky header; resize-mid-scrub 1536→390 at 50% on EVERY scene (progress preserved ±0.15). (Pin integrity itself is A1.)
7. **Variant-switch stress**: cycle every option of all TWELVE families in one session watching the console — zero errors/warnings; then 25 rapid random switches across categories — page responsive, canvas never blanks, no listener leaks (heap snapshot or listener count before/after if available).
8. **Forms**: contact matrix + keyboard-only completion.

# Part F — Technical sweeps

1. Console per route load + full scroll + during E7 stress: anything above info is a finding.
2. Network per route: totals (flag route > 15MB, request > 3MB, any 404); galleries fetch `.thumb.jpg` derivatives; fonts served once.
3. Link integrity crawl: internal resolve; external https + noreferrer on `_blank`; footer labels match destinations.
4. Overflow patrol: scrollWidth == clientWidth top/mid/bottom, all 22 routes × all 24 viewports (remember the accepted 1px drawer case).
5. History chaos: 12 random routes, 12× back + 12× forward — correct route, top scroll, no console noise.
6. Fresh-context matrix: 6 routes in brand-new contexts — clock-correct first paint, no wrong-theme flash, variant-state defaults visibly applied (data-* attributes match the twelve files).
7. Perf sampling (honest): nav timings per route; rAF-interval distribution over 10s scroll on home + one article at 1536 and 390 — ALSO with HY5 and CB6 active (the heaviest new draws) and during a hue-link ease; long tasks if observable. Numbers or NOT COVERED.

# Part G — Night parity

All 22 routes × the 7 night viewports: overflow, media, corruption, footer, charts; every new skin's night face (b24–b28 night gels, f4 night luminous, w-variants, d25–d30); no warm strays at night / violet strays in day on every R3 BG option (computed-pixel classification, not eyeballs).

# Part H — Save/load system (all twelve categories)

1. GET-snapshot all twelve files.
2. Lab UI: change HUELINK to off + DAY DIAL to w5 + one dial each → save → files changed → reload → survives → fresh context matches.
3. Per-page BG: scope "this page" on `#/science`, different bg, save → differs from `#/` across reloads + fresh context; "un-page" clears.
4. POST every snapshot back; verify byte-equality. Leave the files exactly as found.
5. Failure modes: malformed name → 4xx + visible UI error; saving from the 8146 page still succeeds (CORS to :8155).

# Part I — Reduced motion (attempt, then be honest)

Under RM emulation: BG canvas frozen but STRUCTURED (anneal fronts on-screen, honeycombs showing geometry — flat/blank is a finding); orb moons frozen; hue-link snaps with no ease; pinned content reachable at every scroll position; zero running CSS animations/transitions (ties to A9). If not emulatable: NOT COVERED, one line.

---

## Report format

1. Executive verdict (scores /10: design, usability, consistency, commerce; three sentences; five most important next moves).
2. **Part A regression table FIRST** — 18 rows, PASS/FAIL each, evidence links. A single FAIL here leads the report.
3. **Consolidated variant rankings** — complete tables for all twelve families + the combination matrix + per-winner dial values. This is what the user reads next.
4. Parts C–I findings with IDs, severity, confidence, evidence.
5. Severity-bucketed findings table.
6. What tested clean (exercised only).
7. Coverage ledger + NOT COVERED with reasons.
8. The 30 highest-impact improvements, ranked, one-line implementation direction each.

Save evidence incrementally; assume interruption is possible; measurements over impressions, always.
