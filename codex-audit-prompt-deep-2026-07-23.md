# CytoLED DEEP audit brief - spacing forensics, motion timing, variant rankings (2026-07-23)

Target: `http://127.0.0.1:8146/variant-a-responsive-2026-07-22/dist/index.html`
Hard-refresh once before starting.

**This is a LONG-HAUL audit. Expected effort is well over five hours of real work; the previous one took two. Do not truncate coverage to finish early. Do not sample where the brief says enumerate. If you must bound anything, log exactly what was dropped and why in the "Not fully covered" section - silent truncation is the one unforgivable failure mode here.**

**Out of scope: copy and text content.** Do not critique wording, tone, grammar, or messaging anywhere in this audit. Text matters here only as a measurable object (size, spacing, alignment, collision, contrast).

The collapsed "Variant Control" panel is dev tooling: exercise it heavily (Part C depends on it), never report its existence or styling as a finding.

## Viewports and measurement methods

Viewports (device metrics, verify `innerWidth x innerHeight` after each change): 2560x1305, 1920x1080, 1536x864, 1366x768, 1024x768, 768x1024, 390x844, 390x664, 360x780, 320x568. Part A runs at all ten; Parts B and C name their own subsets.

Measurement rules (all mandatory, carried from the last brief plus timing methods):

1. SVG text/stroke rendered size = authored value x `Math.hypot(ctm.a, ctm.b)` from `getScreenCTM()`. Never trust computed-style px suffixes on SVG.
2. Fonts via CDP `CSS.getPlatformFontsForNode`, never `document.fonts.check`.
3. Element-vs-container clipping: child bounding boxes vs their framed ancestor's visible box (the panels light scene's glow spilling past its section boundary is INTENTIONAL; flag clipped-flat, not spill).
4. Scrub-content visibility: walk every pinned scene in >=10 steps; every step/beat/caption/label must appear fully inside the viewport at some step.
5. Custom inputs: native value setter + dispatched input/change events; drag surfaces via CDP `Input.dispatchMouseEvent` sequences.
6. Screenshots of pinned/sticky scenes: viewport captures only, never full-page.
7. **Timing measurement:** for every animated behavior, measure with a screencast frame sequence (CDP `Page.startScreencast` or rapid timestamped captures) AND, where DOM-observable, with an in-page rAF probe (`performance.now()` deltas on class/attribute/style changes). Report measured durations in ms, not guesses. For frame-rate: count rAF callbacks over 2s windows during the behavior; report min/avg.
8. Spacing measurement: `getBoundingClientRect` deltas between the relevant boxes, reported in CSS px at the stated viewport. Round to 0.5px.

## PART A - SPACING FORENSICS (est. 1.5-2h)

The goal: find every place where spacing is inconsistent, cramped, bloated, or misaligned - the things a design director would redline. All 21 routes (same route list as the previous audit), all ten viewports for the site-wide matrices, key viewports (1536, 768, 390x664) for the per-element work.

A1. **Vertical rhythm matrix.** For every route at 1536, 768 and 390x664: measure the visible gap between every adjacent pair of sections (bottom of last content element to top of next section's first content element). Build the full table. Flag: gaps that deviate more than 25% from that page's median gap without an evident design reason; gaps under 24px (cramped) or over 220px (dead air) at desktop, under 16px or over 140px at phone; and any route whose rhythm differs wildly from the sibling routes of the same kind (the four policy pages should share a rhythm; the four interviews should; the article pages should).

A2. **Heading-block internals.** For every section heading group (eyebrow, heading, lead) across all routes at the three key viewports: measure eyebrow-to-heading, heading-to-lead, lead-to-content gaps. These should form a consistent scale site-wide; enumerate the distinct values found, cluster them, and flag outliers with route+section.

A3. **Component-consistency matrix.** The same component must measure the same wherever it appears: review cards (padding, gap between head and quote, badge offsets), hub cards, product picker cards, buy boxes, stat rows, FAQ accordion rows, footer columns, chart frames/readouts, stand cards, cart line items. For each component class: measure its internal paddings and inter-item gaps at every occurrence site, at 1536 and 390x664. Report any occurrence deviating >2px from the component's modal value.

A4. **Alignment audit.** At 1536 and 1024: for every route, check that content blocks share the expected left edge (the page grid) - enumerate the distinct left-edge x values of top-level content blocks per route; more than the wrap-gutter set is a finding. Check right-edge raggedness of constrained text columns vs their stated max width. Check optical centering: elements that are meant to be centered (hero stage, policy headers, section eyebrows on centered pages, the About eclipse, chart frames) measured against true center; flag >4px drift.
   Also microalignment: icon-to-label baseline offsets in buttons and links; badge/checkmark vertical centering in trust rows and review heads; price-figure baseline vs label baseline in buy boxes and cart rows.

A5. **Touch/pointer comfort beyond the 44px floor.** At 390x664 and 320: adjacent interactive elements with less than 8px between hit areas (mis-tap risk); interactive elements flush against the viewport edge (<8px); accordion/menu rows whose hit area is visibly larger than their visual affordance (or vice versa).

A6. **Card and frame breathing.** For every framed container (cards, chart frames, buy boxes, drawers, media figures): inner padding vs content, at the three key viewports. Flag content touching a frame (<8px clearance) and frames whose padding differs top-vs-bottom or left-vs-right by more than 2px without design intent.

Output for Part A: the matrices as tables (abbreviated to the flagged rows plus the distributions), each finding with route, selector-level identification, viewport, measured numbers, and severity.

## PART B - ANIMATION AND MOTION TIMING (est. 1.5-2h)

Inventory first, then measure. Build a complete inventory of every animated behavior in the build: scroll-scrubbed scenes, entrance reveals, hover/focus transitions, theme transitions, the hero orb system, background canvases, video crossfades, cart/menu open-close, accordion expand, count-up numbers, the day-dial step ignition, chart hover readouts. The inventory itself is a deliverable (name, trigger, where it lives).

Then, for each item:

B1. **Durations and easings.** Measure actual durations (method 7). Report the site's duration families (e.g. micro-interactions cluster at X ms, section transitions at Y ms). Flag: outliers that break the families; anything under 80ms that is meant to be perceived; anything over 700ms that blocks perception of state; hover transitions that differ between symmetric elements (e.g. two nav links with different hover timing); enter/exit asymmetries that feel accidental (exit slower than enter).

B2. **Scrub mapping quality.** For each pinned scene at 1536 and 390x664: map scroll progress (0..1 in ~5% steps) to the scene's visual state. Verify: the mapping is monotonic and free of dead zones longer than 15% of the track where nothing changes; beats/steps get roughly equal track shares; the final state lands before the unpin (nothing completes off-screen); and the docked resting state is the completed frame, not a mid-state. Report each scene's beat-share table.
   Also judge and report scrub SPEED feel per scene: screens-of-scroll to complete (the target feel is ~0.7-1.3 on phone, 1.5-2.2 on desktop).

B3. **Frame-rate and jank.** For each continuously-animating surface (background canvas per ~6 representative variants, orb system, hero video, day-dial video) at 1536 and 390x844: rAF counts over 2s (report min/avg fps), and screencast inspection for visible hitches, tearing, or repaint flashes. Then stress: fire 30 rapid viewport-height oscillations (664<->844) mid-page and re-measure; drag the hero dial through 3 sweeps and re-measure; flip theme 5x in 10s and watch for strobing or stuck intermediate states.
9   Also: reduced-motion (CDP emulation) - EVERY inventoried animation must either freeze to a complete state or reduce to an opacity-only change; enumerate compliance per item.
B4. **Orb system specifics** (1536 + 390x844, >=40 frames over 30s): satellite motion smoothness (no position jumps >6px between adjacent frames at ~8fps sampling); z-flips only while a moon's disc is fully beyond the sphere's limb; glint appears/disappears in sync (within 2 frames) of front-half entry/exit; per-sphere moon tint matches its sphere family; reduced-motion shows a static spread.
B5. **Timing coherence judgments.** Where multiple animations can run simultaneously (entrance reveals while a video plays while the background drifts): screencast a normal scroll-through of Home, Panels, Glasses at both key viewports and flag moments where simultaneous motion competes for attention or where a transition visibly restarts/pops due to scroll direction changes.

## PART C - VARIANT RANKINGS (est. 2-2.5h)

The site carries variant pickers in the Variant Control panel. For each picker below: exercise EVERY option, in day AND night, at the stated viewports, screenshot each state as evidence, score it on the rubric, and output a ranked list with a 2-4 sentence rationale per ranked entry (visual/functional reasoning only - no copy critique). The site owner will use these rankings to make final picks; treat this as advising an art director, and be opinionated - ties and hedges are useless output.

Rubric (score each 1-5, report the vector, rank by weighted feel not raw sum - you are a judge, not an adding machine):
- LEGIBILITY: does every piece of content over/inside it stay effortlessly readable?
- BRAND LAW: day reads warm orange-family, night reads violet-family; orange never decays to brown over dark ground; no hue mixing within a theme.
- RESTRAINT: quiet confidence vs visual noise; would it survive 100 visits without irritating?
- CRAFT: edges, alignment, gradients, anti-aliasing, no artifacts at any tested size.
- MOTION: calm, purposeful, no distraction from content, motion-law safe.
- PHONE SURVIVAL: how it holds up at 390x664 and 320.
- FIT: how naturally it sits with the surrounding sections and the site's instrument register.

Pickers and where to judge them:

C1. **BG (background), ~30 options - rank top 10 overall, plus a best-3 shortlist for each of four contexts: homepage, science/article pages, product pages, utility pages.** Judge at 2560, 1536 and 390x664, day+night, on the Home page AND on one science page (backgrounds read differently behind dense content). For the top 5, additionally test slider robustness (INT/SPD/DEN/SCL extremes at the new wider ranges - a top pick must degrade gracefully) and recommend ideal slider values.
C2. **GRAPH (chart skin), g1-g10 - rank top 5.** Judge on the panels irradiance chart and the glasses transmission chart, 1536 + 390x664, day+night. Legibility of data is 60% of this judgment.
C3. **LED (lattice rule), 3 options - rank all 3.** Judge on the panels light scene fully lit at 1536. The reference truth: the real device shows straight single-file diagonal chains of alternating 660/850 diodes leaning down-left (reference photo exists in the repo at DownloadedImagesFromCurrentSite/CollectionsPage/originals/pf-a85eee50--OnePre.jpg if you have file access; otherwise judge which reads most like a real physical LED array).
C4. **MELA (melanopsin sweep skin), m1-m4 - rank all 4.** On the glasses page sweep scene, 1536 + 390x664, day+night.
C5. **DEPTH (depth scene treatment), d1-d10 - rank top 5.** On the Home depth scene, scrubbed through 3 positions each, 1536 + 390x664, day+night.
C6. **HERO (phone hero), h1-h3 - rank all 3.** At 390x664, 390x844 and 360x780 only (desktop is out of scope for this picker), day+night. Judge: instrument presence, first-screen impact, orb tappability, scroll invitation.
C7. **BUY (add-to-cart button), b1-b6 - rank all 6.** On the panels buy box AND the stand accessory cards AND the glasses buy box, 1536 + 390x664, day+night, including hover and Added states. A buy button is judged on: instant recognizability as THE purchase action, honest affordance, price legibility, state clarity.
C8. **CART (drawer skin), c1-c5 - rank all 5.** Open the cart with 2-3 real items at 1536 + 390x664, day+night. Judge item legibility, photo presentation, checkout prominence, scrim comfort.

Restore all pickers to defaults and empty the cart when done.

## PART D - REGRESSION SWEEP (est. 45min)

The compressed version of the standard sweep, all ten viewports, day (+night on the 8 core routes at 1536 and 390x664): no horizontal overflow, no element-vs-container clipping (method 3), no broken/blank imagery, commerce arithmetic exact (819/1069/1799 bundles), cart open/toggle-close/scrim/Escape, mobile menu + language menu open/close, header order (hamburger+EN left, toggle+cart right, centred wordmark) with 44px targets at 390/360/320, pinned scenes complete their content (method 4), C0/C1 control characters incl. pseudo-element content, asset provenance (any `/forge-assets/video/overnight/` reference is a finding), fonts via method 2.

## Reporting

One report, four parts in order, severity-bucketed within each. Every finding: route, element identification, viewport, theme, measured numbers, screenshot reference, confidence. Every ranking: the scored rubric vector per option, the ranked list, per-entry rationale, and your single recommended pick with one sentence on what you would tweak about it. Close with "What tested clean", "Not fully covered and why", and a final section: **"The 20 highest-impact improvements"** - your ranked cross-cutting backlog from everything above, each one concrete enough to implement without asking questions.
