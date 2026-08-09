# CytoLED DEEP audit v2 (2026-07-24) - interaction truth, new surfaces, re-rankings, censuses

Target: `http://127.0.0.1:8146/variant-a-responsive-2026-07-22/dist/index.html`
Hard-refresh once before starting.

You audited this build on 2026-07-23 in about 3.5 hours. THIS IS NOT A
RE-RUN, and it is deliberately LARGER: eight parts instead of four. The
build has changed substantially, every v1 finding was fixed or deliberately
deferred, and v2 points your effort at what is unknown now PLUS three
census-grade sweeps v1 never attempted. Expected effort: clearly above your
last run. Budget guidance per part is given; treat it as a floor for rigor,
not a ceiling. The anti-truncation law stands, strengthened: you must
publish a COVERAGE LEDGER (see Reporting) proving every route x viewport x
theme state you claim was actually visited - silent truncation is the one
unforgivable failure.

**Out of scope: copy/text quality.** Text matters only as a measurable
object. The collapsed "Variant Control" panel is dev tooling: drive it hard,
never report its existence as a finding.

## Viewports and standing measurement laws

Ten viewports as before (verify innerWidth x innerHeight after each change):
2560x1305, 1920x1080, 1536x864, 1366x768, 1024x768, 768x1024, 390x844,
390x664, 360x780, 320x568.

Standing laws from v1 (all still binding): SVG sizes via getScreenCTM (never
computed-style px), fonts via CDP CSS.getPlatformFontsForNode (never
document.fonts.check), element-vs-container clipping checks (the panels
light scene's glow spill past its boundary is INTENTIONAL), scrub walks in
>=10 steps with every beat/label required to appear fully in-viewport at
some step, viewport-only screenshots of pinned scenes, custom inputs via
native value setters + dispatched events.

## LAW ZERO for v2 - REAL POINTERS ONLY (new, non-negotiable)

Your last audit correctly caught that the cart's Close button did not
respond - the root cause was an overlay swallowing REAL clicks while
programmatic .click() lied that it worked. Generalize that lesson:

- Every interactive element you test must be driven by SYNTHETIC POINTER
  EVENTS AT REAL COORDINATES (CDP Input.dispatchMouseEvent / your click-at-
  point primitive), never element.click().
- Run a full OCCLUSION SWEEP at 1536 and 390x664 on every route: for every
  interactive element (buttons, links, inputs, accordion heads, cards, the
  dial handle, orbs), take its center point and assert
  document.elementFromPoint(center) is the element itself or a descendant.
  Report every mismatch with the covering element's identity. This class of
  bug - something invisible eating clicks - is now YOUR signature check.

## PART A - NEW SURFACES (est. 2h, the core of v2)

A1. **The WebGL orb engine** (Home hero, 1536 + 390x844, day+night).
  - Frame-sequence analysis (>=40 frames over 30s): three moons orbit each
    sphere on interlocking rings; verify the composition stays balanced
    (moons never all bunch on one side for more than a moment), crossings
    happen in ALL directions (in front, behind, above, below), and
    front/behind occlusion is pixel-correct at the sphere's edge (no
    popping, no seams).
  - TRANSMISSION: when a moon passes BEHIND a sphere it must remain faintly
    visible THROUGH the glass (dimmed, tinted). Capture one frame proving
    it per sphere. When in FRONT, a reflection/mirror response must be
    visible on the glass.
  - The five ORBS presets (O1 polished glass / O2 liquid chrome / O3
    frosted / O4 ember core / O5 obsidian): screenshot each, confirm they
    are materially DISTINCT, none reads brown (the orange must never decay
    to mud - especially O2/O5), and each keeps the label legible.
  - FALLBACK: disable WebGL (launch flag or CDP override) and confirm the
    DOM fallback still shows moons orbiting with no console errors.
  - COST: with CPU throttling 4x (CDP Emulation.setCPUThrottlingRate),
    measure rAF rate on the hero - flag if it falls below ~30fps.
  - Hit targets: each orb link >=44px effective at phone sizes, and the
    occlusion sweep must pass ON the orbs (canvases are pointer-none - vrfy).
A2. **Background system after the cull** (now ~40 options + Hairlines/Off).
    The list: S1-S6, H1-H6, G1-G2, C1-C2, O1-O2, Z1-Z2, M1-M3, M7, X1-X4,
    V1, A2, N1, N8, N10, and the NEW GRID FAMILY Q1-Q7 (Q1 full 3D cube
    lattice, Q2 grid sphere, Q3 grid planes, Q4 corner room, Q5 isometric
    cubes, Q6 cube hall, Q7 grid rain).
  - Every option: paint check + theme purity (warm-family-only day,
    violet-family-only night; classify pixels) at 1536 day+night.
  - The Q family additionally at 2560 and 390x664: line density readable,
    no moire storms, no perf cliff (rAF >=30fps at CPU 4x).
  - SLIDERS: the ranges widened (INT 0.1-20, SPD 0.02-16, DEN 0.1-12, SCL
    0.05-8 with 0.01 steps, HUE +-180, GLO 0.1-6) and POS X / POS Y are
    NEW. For six representative variants (S1, H2, N1, Q1, Q4, X3): drive
    SCL to 0.05 and 8, POS X/Y to 0 and 1, INT to 20 - assert painting
    continues, no NaN/blank canvas, no overflow, fps holds. Extremes are
    allowed to look ugly; they are not allowed to break.
A3. **The session clock.** The time override is now SESSION-scoped. Verify:
    toggling day/night then reloading the SAME tab keeps the override;
    opening the target in a NEW tab (fresh session) opens on the REAL
    current time and theme; no localStorage override key survives.
A4. **About page.** People-free; the centrepiece is an engineering video
    loop (exploded LED head). Verify: it plays, loops without a visible
    seam, has a poster, freezes to poster under reduced motion; the eclipse
    scrub sits mid-page and completes; NO photographic portrait anywhere on
    the route; layout at all ten viewports.
A5. **Home science band.** Under the melanopsin stats a mini spectrum band
    marks 480/580/660/850. Verify marker positions are proportionally
    correct on a 400-1000nm axis (480 -> 13.3%, 580 -> 30%, 660 -> 43.3%,
    850 -> 75%, tolerance 1%), captions never collide at any viewport,
    phone shows numbers only, and the Hopoocolor source line sits centred
    under the transmission graphs.
A6. **Cards picker K1-K5** (science hub cards, home reading cards, home
    sun/moon tiles): each skin at 1536 + 390x664, day+night. For K2/K3
    (glass skins): text on the glass must hold AA contrast over the
    noisiest background you can select behind it; the K3 hover sheen must
    not fire under reduced motion. For K4: the hover lift must not clip
    against neighbours.
A7. **BUY b1-b11** on panels buy box + stand cards + glasses buy box:
    every skin, day+night, idle/hover/Added states, 1536 + 390x664. The
    Added state must persist while the drawer is open and ~1.8s after it
    closes, on every skin. b11 (twin pill): confirm the label/price lobes
    survive the Added state and narrow widths.

## PART B - MOTION + INTERACTION DEPTH (est. 1.5h; where v1 was blocked)

B1. **Reduced motion, for real.** Use CDP Emulation.setEmulatedMedia
    (prefers-reduced-motion). Walk Home/Panels/Glasses/About: every
    inventoried animation freezes complete or reduces to opacity;
    background canvases render a static frame and REPAINT correctly on a
    theme flip; orb spheres show a static balanced spread.
B2. **Frame timing, for real.** In-page rAF counters over 2s windows (you
    could not do this last time - inject via evaluate). Report min/avg fps
    for: hero (orbs+video+background), day-dial mid-scrub, each Q-grid, at
    1536 and 390x844, normal and CPU-4x-throttled.
B3. **Scrub maps re-verified where retuned:** home spectrum beats should
    now be ~36/32/32 with the final state complete by ~0.86 and HELD;
    melanopsin ~1.6 desktop / ~1.2 phone screens. Full 21-step walks, all
    six pinned scenes, both key viewports, completion-before-unpin for all.
B4. **Stress:** 30 viewport-height oscillations mid-page (no canvas blank
    frames - screencast or rapid captures while oscillating); five rapid
    theme flips (settle <=700ms, no strobe, no stuck intermediate); drag
    the hero dial through 3 full sweeps with REAL pointer events (no
    full-page flash storms; crossing sunrise/sunset mid-drag snaps without
    the crossfade; the crossfade returns on release).
B5. **Transition inventory delta:** re-measure the duration families;
    confirm the theme flip completes ~640ms; flag any NEW animation that
    breaks the established families (110/200/400/600ms + slow ambient).

## PART C - RANKINGS, RE-AIMED (est. 1.5h)

Same 7-axis rubric and scoring discipline as v1 (L/B/R/C/M/P/F, 1-5,
judgment-weighted, opinionated, ties useless). Screenshot evidence per
judged state.

FULL re-rank (the field changed):
- C1 BG: all ~40 options, Home + one science page, 2560/1536/390x664,
  day+night. Top 10 overall + best-3 per context (home/science/product/
  utility). The Q grids compete as first-class citizens. For the top 5:
  recommended slider values incl. POS X/Y.
- C2 ORBS O1-O5: rank all five. Judge material beauty, label legibility,
  brand law, and how each reads at phone size.
- C3 BUY b1-b11: rank top 5 of eleven.
- C4 CARDS K1-K5: rank all five.
- C5 HERO h1-h3 (phone viewports only): re-rank - the orbs changed under it.

SPOT-CHECK only (unchanged fields - do NOT re-burn hours):
- GRAPH: confirm your G4-first ranking still holds in 10 minutes of checks.
- LED: the pattern PARITY flipped since your L1 pick - verify L1 still
  reads like the reference device (straight down-left chains, lighter
  diodes where the photo has them) and remains your pick.
- MELA, DEPTH, CART: one screenshot each of your previous #1 to confirm no
  regression; re-rank ONLY if something looks broken.

## PART E - SYSTEM CENSUSES (est. 1.5h - v1 never attempted these)

Three full-site censuses. These are exhaustive by definition; sample
nothing. Run each at 1536 day (the canonical state), with phone/night
spot-verification of every flagged item.

E1. **Spacing census.** Collect every distinct rendered vertical gap value
    between sibling content blocks and every distinct padding value on
    framed containers, across ALL 21 routes. Cluster the values. Publish
    the distribution (value -> occurrence count -> example locations).
    Flag: singleton oddballs within 3px of a common value (should snap to
    the scale), and any cluster that exists on only one route without
    design intent.
E2. **Color census.** Collect every distinct computed color (text,
    background, border) in use across all routes, day AND night. Cluster
    into the brand palette. Flag every off-palette stray (greys that are
    almost-but-not brand neutrals, oranges that drift toward brown -
    compute hue/sat and flag warm colors below the saturation floor of the
    brand orange family, blues/teals that violate the two-family law).
E3. **Typography census.** Every distinct (font-family, size, weight,
    line-height) tuple in use, with occurrence counts and locations. Flag
    orphan tuples (used once), near-duplicate sizes (within 1px of another
    tuple), and any non-Plex family that is not a system fallback.

## PART F - STATE-MACHINE TORTURE (est. 1h)

Interaction sequences v1 never chained. All with REAL pointers (Law Zero).

F1. **Cart:** add 10 different items incl. bundles; quantity to 99 and back
    to 1; remove-all one by one; add an item WHILE the drawer is open;
    open/close rapidly 10x via alternating affordances; verify totals stay
    exact throughout and the drawer never wedges. Then: cart open + theme
    flip + viewport resize - drawer must survive all three.
F2. **Navigation chaos:** route-change MID-SCRUB from inside every pinned
    scene (no stuck sticky, no scroll-position corruption on the next
    page); browser back/forward through a 10-route trail; deep-link COLD
    into every route at 390x664 (fresh tab each) - correct render, correct
    theme, correct time.
F3. **Concurrent UI:** mobile menu open + rotate to landscape; language
    menu open + cart opened via keyboard; theme flip DURING day-dial video
    playback, DURING a pinned scrub, and DURING cart-open - nothing may
    strobe, wedge, or desync.
F4. **Resize torture:** from 2560 to 320 in ~5 steps WHILE parked
    mid-scrub in each pinned scene; orientation flip 390x844 <-> 844x390
    on every core route (the compact treatments must engage in landscape).

## PART G - FULL NIGHT PARITY (est. 45min - v1 covered only 8 routes)

ALL 21 routes in night mode at 1536, 390x844 and 390x664: full scroll,
overflow/clipping/contrast checks, and a page-wide HUE SAMPLE per route -
classify the page's warm pixels and flag any orange that has decayed toward
brown (the site-wide law, not just backgrounds). Verify night parity of:
every chart, every card skin default, the About loop's frame, the footer.

## PART H - COMBINATION MATRIX (est. 45min)

Pickers interact; v1 only ever tested them in isolation. Test these
combinations at 1536 + 390x664, day+night, screenshot each:

- Top-3 backgrounds (your Part C picks) x CARDS K2 and K3 (glass over
  every busy background - AA contrast on card text is the check).
- ORBS O2 and O5 x HERO H2 and H3 (the bigger phone stages with the
  strongest materials).
- BUY B5 and your new top pick x night mode x top-3 backgrounds (the CTA
  must stay the dominant object over every atmosphere).
- Q1 cube lattice + the science hub with CARDS K5 (grid-on-grid: does it
  read as system or as noise?).

Flag any combination that breaks legibility, hierarchy, or the hue law -
these are the states a real visitor can actually assemble.

## PART D - REGRESSION SWEEP (est. 45min)

As v1 part D (all ten viewports day; 8 core routes night at 1536+390x664):
overflow, element-vs-container clipping, broken/blank imagery, C0/C1
controls incl. pseudo-elements, commerce arithmetic (819/1069/1799), cart
open + ALL FOUR dismissals (header toggle, drawer Close button, scrim,
Escape) with REAL pointers, mobile menu + language menu, header order +
44px + sticky at 390/360/320, fonts via platform-font CDP, asset
provenance: any `/forge-assets/video/overnight/` reference in DOM or
bundle is a HIGH finding (approved namespaces: /video/tminus/,
/video/jordan/, /video/about/).

## Additional depth requirements (apply throughout)

1. **Keyboard-only pass** (fold into Part D): tab through every route -
   order sane, focus visibly styled on EVERY interactive element, Escape
   closes menu/cart/language, accordion operable by keyboard, the hero
   dial reachable and adjustable (it is a slider role). Report every
   focus-invisible element.
2. **Loop-seam detection:** for the hero mark video AND the About
   engineering loop: capture the final and first frames of a loop cycle
   and diff them - flag a visible seam/jump.
3. **Scrub smoothness quantified:** for two scenes of your choice, capture
   adjacent 5%-step frames and report the largest single-step visual jump
   (a proxy for mapping discontinuities).
4. **Per-option verdicts:** in the BG ranking, besides the top-10, give a
   ONE-LINE verdict for EVERY option (including Q1-Q7) - the owner prunes
   from this list, so "which to delete" is as valuable as "which to keep".
   Rank the backgrounds SEPARATELY for day and night if the orders differ.

## Reporting

Eight parts in order (A, B, C, E, F, G, H, D), severity-bucketed, measured
numbers + screenshot refs + confidence per finding. Rankings with rubric
vectors and per-entry rationale. Include the **COVERAGE LEDGER**: a table
of every route x viewport x theme state visited (21 routes x 10 viewports
day, 21 x 3 night, plus the parts' special states), checkmarked - any
unvisited cell must appear in "Not fully covered and why". Close with
"What tested clean", "Not fully covered and why", and **"The 25
highest-impact improvements"** - concrete, implementable, ranked. If a
finding matches something you reported in v1, say so and state whether it
regressed, persists, or was mis-fixed.
