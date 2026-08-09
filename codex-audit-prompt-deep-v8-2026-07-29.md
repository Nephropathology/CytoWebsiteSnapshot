# CytoLED deep audit v8 — 2026-07-29 (post-v7-fixes + interaction round)

You are auditing a production-candidate build of the CytoLED storefront (React + IBM Carbon). Serve `variant-a-responsive-2026-07-22/dist/` over local HTTP from the PROJECT ROOT (absolute `/forge-assets/...` URLs resolve from the root; a Range-capable server is required for the videos).

Budget ~2 hours: ~50 min interaction/state sweeps, ~40 min visual/responsive passes, ~30 min writing findings with evidence.

## Regression checks on the v7 fixes (all shipped since your last report — verify each)
1. **DEPTH chips**: no clipping at ANY viewport (the 1024×768 case is fixed by inside-docking ≤1160px); no chip collision at any scroll progress on phones (the gap is now measured: chip height + 10px); the explanatory copy hand-off is non-overlapping (outgoing fades fully before incoming starts — confirm no doubled text at any beat boundary, all phone sizes, both themes).
2. **Reduced motion is LIVE**: toggling `prefers-reduced-motion` MID-SESSION (no reload) must stop the BG canvas and the GL orbs. Also verify the load-time path still freezes everything, and that a day/night flip under reduce repaints rather than staling.
3. **Header time slider**: ArrowLeft/Right/Home/End/PageUp/PageDown all operate it; the thumb, clock readout, and theme all follow. Also drag it — the drag-flicker fix must still hold (no visible stutter at 60Hz drags).
4. **Slider track gradient**: the track must MAP the day — violet at both ends (night), orange between the viewer's sunrise/sunset. Check the thumb position vs gradient agreement at 00:00, sunrise±30min, noon, sunset±30min, 23:59.
5. **320px hero**: no orb or label clipping at 320×568 (stage now sizes from the content box below 340px).
6. **Focus visibility**: hero orb links, dial handle, buy buttons, FAQ rows — every one shows an unmistakable brand-toned focus indicator when reached by keyboard, both themes.
7. **Orb materials**: confirm improved GL distinctness (mercury near-mirror, plasma banded shell, ice frost limb, harder crystal dispersion, deep-water dark centre, iridescent shell hue sweep). Long-watch (60s+) any three materials for drifting pale smudges — the moon lensing/mirror imagery was REMOVED; if you see moving blobs on the ball body, that is a regression.
8. **Coverage dial**: 0 / 0.55 / 1 must be identifiable at a glance (front count + settled floor + radial REACH all scale). Check corners specifically on ap15/ap16/ap2.

## NEW focus area: interaction states — every state of every interactive element (dedicate ~40 min)
This round shipped an interaction-state floor after live review caught dead states. Sweep it adversarially:
- **All 21 buy variants** (b1–b36 as listed in the BUY picker) × both themes × {rest, hover, active/pressed, keyboard focus, Added, Added+hover}: every transition must visibly respond, keep AA/AAA text contrast IN that state, and never fall back to Carbon defaults (neutral grey surfaces, IBM blue) — the brand has NO neutral grey and NO blue.
- **Known structural failure modes to hunt for elsewhere** (these were the causes of the caught bugs — look for other instances):
  a. a night/theme base rule that TIES a day `:hover` on specificity and wins on source order → hover dead in one theme only. Test hover in BOTH themes everywhere, never just one.
  b. skin `box-shadow` stacks burying Carbon's box-shadow focus ring → invisible keyboard focus. Tab through EVERY interactive element in both themes.
  c. raw Carbon tokens leaking through un-themed components (the FAQ accordion's grey hover was this class; tertiary-button IBM blue was an older instance). Any neutral-grey or blue interaction surface anywhere = a finding.
- **All 8 card skins** hover + focus (some hover via ::before/::after — inspect pseudo-elements, not just the element).
- **FAQ accordion**: hover/focus/expanded, both themes, brand-toned (never grey).
- **Cart drawer**: open/close controls, quantity/remove, checkout hand-off button — hover/focus/active, both themes, drawer open over every cart skin variant.
- **Header/nav/menu/footer**: link and button states, phone menu included; language switch; cart badge.
- **Touch/pointer parity**: on a touch-emulated phone profile, verify no interaction is hover-GATED (anything revealed only on hover must also be reachable by tap/focus).
- **:active/pressed states**: buttons should acknowledge the press, not only the hover.

## Standing verification laws (violations were real past bugs — recheck)
- Sticky pinning sitewide: any `html` overflow or position:relative on a sticky ancestor kills every pinned scene. Scroll all pinned sections at all breakpoints.
- Buy Added state keeps its skin in every variant, both themes, drawer open and closed. NOTE for your own methodology: skins transition 240ms — settle before reading styles, or you will file phantom sheds (our own gate did).
- Un-hover before judging resting states; hover below-the-fold coordinates silently no-ops — scroll targets into view before hovering (both were real probe bugs on our side).
- The variant-state JSON files override localStorage at boot — drive the live lab UI, never seed-and-reload.
- Canvas motion is not covered by CSS motion lint: at speed dial 16 nothing may exceed ~0.2 rad/s or flash >3 Hz.
- The clock override (sessionStorage `cyto-override-v2`) requires `{m, ts}` — `{m}` alone is silently rejected; prefer driving the header slider UI.
- Theme forcing via the attribute races React — force via the time slider/clock override.

## Method requirements
- Viewports: 320×568, 360×740, 390×664, 390×844, 768×1024, 1024×768, 1280×800, 1440×900, 1536×864, 1920×1080. Run the interaction sweeps at 1536×864 AND at one phone width (tap/focus parity).
- Evidence per finding: route, viewport, theme, variant + dial values, reproduction steps, screenshot (or computed-style pairs for state findings: resting vs state). Findings without a reproduction method get discounted.
- Dial sweeps on any BG variant you sample: intensity/speed/coverage/posX/posY at extremes minimum.
- Accessibility: full keyboard journey (nav → dial → configuration → add to cart → drawer → checkout hand-off) in both themes; focus visible at every stop; contrast in every interaction state (hover/focus/active/Added), not just resting.
- Performance spot-check: bgq full vs lite vs min main-thread cost under 4× CPU throttle (background script cost must still show the tier hierarchy); note whether the full-tier governor engages.

## Day/night beauty parity — follow-up (~10 min)
Your v7 parity diagnosis is with the owner for verdicts; do NOT redo it. Only note (a) any NEW route/section where day vs night divergence is worse than your v7 pairs, and (b) whether any of the shipped changes since v7 moved the gap either way (the FAQ hover retone and slider track are day-visible changes).

## Output
Single markdown report: executive verdict (ship-readiness 1–10 with reasoning), findings ranked CRITICAL/HIGH/MEDIUM/LOW with evidence, a v7-regression-check table (each of the 8 items above: confirmed-fixed / regressed / not-testable+why), an interaction-state coverage table (element family × state × theme: pass/fail counts, with every fail itemized), and a short list of anything you could not test with the reason. Do not pad; a short honest report beats a long padded one.
