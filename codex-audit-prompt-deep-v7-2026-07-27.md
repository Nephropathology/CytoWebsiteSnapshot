# CytoLED deep audit v7 — 2026-07-27 (post-R6)

You are auditing a production-candidate build of the CytoLED storefront (React + IBM Carbon, headless-Shopify styling conventions). Serve `variant-a-responsive-2026-07-22/dist/` over local HTTP from the PROJECT ROOT (absolute `/forge-assets/...` URLs resolve from the root; `file://` and dist-rooted servers break media). A Range-capable server is required for the videos.

Budget your ~2 hours: ~45 min interaction/dial sweeps, ~45 min visual/responsive passes, ~30 min writing findings with evidence.

## What changed since v6.5 (audit these first)
1. **DEPTH scene rebuilt (R6b)**: emitters are balls of light aligned over beam entry points; straight glowing air beams; red+NIR emit simultaneously; readout chips are SQUARE, theme-integrated, with a min-gap separation mid-scrub. Check: chip legibility both themes, alignment at every scrub position, no text clipping at any viewport, reduced-motion end-state.
2. **BG coverage dial**: new global `coverage` slider (0–1) on the BG lab decouples pulse coverage from speed (concurrent front trains + settled floor). Test it hard on w8, ap1–ap8, cb5, ap13, ap14, fr3, ap15, ap16 at MULTIPLE speed settings — the promise is "screen stays populated at any speed."
3. **Third BG tier**: BG QUALITY now full / lite / **min** (static frame, no animation) / off. Verify min paints a full static frame, never animates, survives resize + theme flip, and that lite no longer draws hard-edged pastel discs (the old flat-glow bug).
4. **8 new BG variants**: ap15 anneal sweep, ap16 kiln patches, lt1 kagome, lt2 quasicrystal, s7 ember horizon, s8 sun through blinds, fr4 caustic pool, fr5 phyllotaxis. Sweep ALL dials on each (intensity/speed/density/scale/hue/glo/center/lumen/coverage/posX/posY), day AND night, full AND lite.
5. **ONE HEAD f12–f16** (f7–f11 removed): four are transparent/floating — verify they stay legible over EVERY background variant and both themes (the floating family's failure mode is text on busy grounds).
6. **BUY b33–b36**: aperture iris, sunrise fill (hover: background-position sun-rise), spectrum edge, anneal breath (13 s glow animation). Verify: Added-state keeps each skin (Carbon kind-flip regression class), hover states, AAA contrast day+night, reduced-motion kills the b36 animation.
7. **Orb shader rework**: moon lensing + moon mirror reflections REMOVED (they read as smudges). Materials now differ via reflect/rough/absorb/shell. Verify: no drifting pale blobs on any material over long observation (60 s+), no green-dominant pixels ever, all 18 materials visually distinct, per-material DOM-engine fallbacks (ORB ENGINE = Compat) still differ.
8. **GRAPH float skins** (g9/g14/g16–g20) must be genuinely surface-free: set the graph blur/surface dials to maximum and confirm no frosted rectangle appears over structured backgrounds.

## Standing verification laws (violations of these are past real bugs — recheck them all)
- position:sticky sitewide: ANY overflow on `html` or position:relative on a sticky ancestor kills pinning. Scroll every pinned section (hero, depth, dial, family) at every breakpoint.
- Buy button Added state must keep its skin in all buy variants, day+night, with the drawer open and closed.
- Theme flip: force via the header time slider AND the Day/Night buttons; look for the low-contrast trough, stale canvases (reduced-motion + min tier repaint on flip), and any element keeping the old theme.
- Un-hover before judging any control's resting state; hover contamination has produced false findings twice.
- The variant-state JSON files override localStorage at boot — if you seed localStorage and reload, you are NOT testing what you set. Drive the live lab UI.
- Canvas motion is NOT covered by the CSS motion lint: at speed dial 16, no draw may exceed ~0.2 rad/s angular velocity or flash luminance above 3 Hz. Spot-check the new draws (annealsweep arm, phyllotaxis rotation, blinds sway).
- prefers-reduced-motion: every canvas freezes to a structured frame, every pinned scene pins to its completed state, b36 stops breathing.

## Method requirements
- Viewports: 320×568, 360×740, 390×664, 390×844, 768×1024, 1024×768, 1280×800, 1440×900, 1536×864, 1920×1080. Portrait phone widths are where past regressions clustered.
- DIAL SWEEPS, not spot checks: for each BG variant you sample, drive at least intensity, speed, coverage, posX/posY through their extremes. Past audits under-tweaked and missed dead dials.
- Evidence per finding: exact route, viewport, theme, variant + dial values, reproduction steps, and a screenshot. Findings without a reproduction method get discounted (two past findings were retracted for this).
- Performance: CPU-throttled (4×) main-thread comparison of bgq full vs lite vs min vs off on the home route; note whether the full-tier auto-governor engages (frame rate halves under sustained load). Lighthouse numbers on local static serving are indicative only — say so if you cite them.
- Accessibility: keyboard path through nav → dial → product configuration → add to cart → cart drawer → checkout handoff; focus visibility everywhere; contrast on the new chips/cards/buttons both themes.

## Design consultation: day/night beauty parity (dedicate ~20 min, report in its own section)
Internal consensus: night mode is the stronger face of the site — night grounds make every mark read as MADE OF LIGHT, while day sections often sit on a soft warm haze that reads as fog rather than light, and content can feel like it floats on a smear instead of standing on a ground. The LUMEN dial (warm shade field + white-hot additive glow cores + self-bloom) was built to close this gap and only partly did.

Your assignment is a DIAGNOSIS, not a mood board:
1. Pick 4–6 concrete screen pairs (same route/scroll/variant, day vs night) where the gap is largest and smallest. Include at least one where day already WINS, if you find one — that is the most useful data point.
2. For each pair, name the mechanism of the difference in measurable terms: luminance range between marks and ground, local contrast around content blocks, edge definition, hue spread, where the eye lands first. "Night looks premium" is not a finding; "day's brightest mark is only 1.2× its ground while night's is 4×, so nothing reads as a light source" is.
3. Propose 3–5 specific, buildable mechanisms for day parity, each with: what changes (CSS/canvas/asset), which existing dial or law it interacts with (LUMEN, coverage, the palette-dominance law: day orange-dominant/light, night violet-dominant/dark, never green), expected effect, and risk. Cheap-to-try beats grand redesign. Constraints: day must STAY light-registered (no dark-mode-in-disguise), body text contrast is non-negotiable (AA/AAA as currently passing), and the photosensitive-motion law holds.
4. Rank your proposals by expected impact per unit of implementation risk, and say which ONE you would try first.

## Output
Single markdown report: executive verdict (ship-readiness 1–10 with reasoning), findings ranked CRITICAL/HIGH/MEDIUM/LOW with evidence, the day/night parity diagnosis as its own section, a per-category variant quality table (only where you actually swept the dials), and a short list of anything you could NOT test with the reason. Do not pad; a short honest report beats a long padded one.
