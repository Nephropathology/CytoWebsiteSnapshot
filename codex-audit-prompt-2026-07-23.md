# CytoLED post-fix audit brief (2026-07-23 round)

Target: `http://127.0.0.1:8146/variant-a-responsive-2026-07-22/dist/index.html`
Hard-refresh once before testing. All 21 routes (same route list as your 2026-07-22 report). Report only re-observed, reproducible findings with the viewport, theme, and measured numbers. The collapsed "Variant Control" panel is dev tooling: exercise it, never report its existence as a flaw.

## Viewports (10 - two more than last round)

Apply as browser device metrics, verify `innerWidth x innerHeight` after every change:
2560x1305, 1920x1080, 1536x864, 1366x768, 1024x768, 768x1024, 390x844, **390x664**, 360x780, **320x568**.

The two new ones matter: **390x664** simulates a real phone's VISIBLE viewport with browser bars shown (CSS `vh`/`lvh` resolve larger than the visible area on real devices - this size catches content that hides below the visible fold on actual phones). **320x568** is the reflow baseline.

## Measurement methods - required, non-negotiable

Your last report had one false positive and several misses caused by measurement technique. Use these methods:

1. **Fonts:** never use `document.fonts.check()` - Carbon injects unicode-range subset faces that shadow it and it returns false while the fonts render (your M1 was refuted this way). Use CDP `CSS.getPlatformFontsForNode` on real serif/sans/mono nodes and require the IBM Plex family with `isCustomFont: true`, or compare glyph-width measurements against each named fallback.
2. **SVG text and stroke sizes:** computed style reports SVG user units with a `px` suffix - it is NOT rendered pixels. Compute rendered size as `value x Math.hypot(ctm.a, ctm.b)` where `ctm = element.getScreenCTM()`. Floors to enforce: text >= 12 rendered px (report anything under 14 as low-severity), gridline/axis strokes >= 1.5 rendered px.
3. **Element-vs-container clipping:** for every SVG/canvas/figure inside a framed container (`.pmech-frame`, pinned stages, cards): assert no child element's bounding box exceeds the container's visible box by more than 1px in any direction (unless the design intentionally bleeds - a glow wash spilling over a section boundary on the panels light scene is INTENTIONAL). Your last report only checked page-level horizontal overflow and missed a desktop chart whose bottom 120px (all its labels) was clipped by its frame.
4. **Scrub-content visibility:** for every pinned/scroll-scrubbed scene, walk the scrub in ~10 steps and record which text/step/label elements have been fully inside the visible viewport at least once. Any element that never appears at ANY scrub position at a given viewport is a finding (this is how a 4-step timeline showed only 2 steps on phones for weeks).
5. **Custom inputs:** the range sliders and drag surfaces resisted your synthetic input last time. Drive them with the native value setter + dispatched `input`/`change` events (`Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el, v)`); for pointer-drag surfaces use CDP `Input.dispatchMouseEvent` sequences. If a control still cannot be driven, say so, but try these first.
6. **Screenshots of pinned scenes:** viewport screenshots only. Full-page capture un-sticks sticky elements and lies.
7. **Paint-timing:** a loaded image can screenshot blank if captured immediately - settle, re-scroll, re-shoot before reporting a blank asset.

## Standard sweep (as last round, all 10 viewports)

- All 21 routes top-to-bottom, day mode; the 8 core routes also in night at 1536, 390x844 and 390x664.
- No horizontal page overflow, no section collisions, no clipped/blank/stretched imagery, footer present.
- Heading clamps, mojibake/control characters (C0 AND C1 ranges, U+0080-009F - one survived your last sweep inside a CSS pseudo-element; check generated `::before/::after` content too), touch targets >= 44px on phone viewports (controls, nav, links, commerce).
- Commerce: model selectors, configuration bundles (exact totals 819 / 1,069 / 1,799), wavelength pills, table view, cart add/remove/quantities/arithmetic, cart open AND close via its own header control (it must toggle), scrim and Escape close.
- Reduced motion via CDP media emulation: pinned scenes render completed static frames, no overflow, no errors.
- Background variant panel: sample at least 8 backgrounds at 2560 and 390; drive every slider to BOTH extremes (ranges are wider this round; scale especially goes much lower) - canvas must keep painting, page must not overflow, frame rate must stay above ~20fps (measure rAF deltas for 1s).

## Targeted checks - new this round (each one maps to a defect the owner caught by eye that automation missed)

1. **Pinned-scene fit at 390x664 and 320x568:** every pinned stage's content must fit the viewport (no invisible band below the fold), and via method 4, every timeline step / copy beat / caption must become visible during the scrub. Specifically: the home day-dial (all 4 time steps + captions), the depth scene (all 3 beats + the source line), home spectrum (all 4 markers, their captions, and the axis - these must EXIST on phone, not be display:none'd away; compare phone element inventory against desktop and flag any annotation present at desktop but absent on phone).
2. **Scrub cost:** for each pinned scene at 390x664 and at 1536, report (track height - viewport) / viewport = screens-of-scroll to complete. Flag anything above 1.6 screens on phone or 2.2 on desktop.
3. **Resize-storm stability:** at 390x664, on Home bottom and Glasses bottom: fire 30 viewport-height oscillations (664<->844, ~50ms apart) while capturing screencast frames. The fixed background canvas must never show a blank frame; layout must not thrash. Then drag the hero circadian dial through 3 full sweeps (CDP pointer events): no full-page flash storms, no theme crossfade strobing while dragging, page background changes smoothly.
4. **Hero orbs (desktop 1536 + phone 390x844):** capture 15 frames over ~20s of the nav-sphere satellites. Verify: satellite tint matches its sphere's family (orange/violet/silver - not all silver); at least one satellite visibly crosses IN FRONT of each sphere's face during the window; a reflection glint appears on the glass while (and only while) a satellite is in front; and across consecutive frames the front/back transition happens at the sphere's edge (no mid-face pop: a satellite whose center is over the sphere's face must not change stacking between adjacent frames).
5. **SVG chart typography and strokes (method 2)** on: panels irradiance chart (its axis/grid text should now measure ~15-16 rendered px and gridlines ~2px - flag anything at or under 13px/1.5px), melanopsin sweep, twilight ladder if present, family chart, spectrum scenes. Also verify no chart tick/marker line intersects its own label's text box (the 480/580/660/850 markers on the home spectrum had ticks stabbing through the numbers).
6. **Family chart ("One head, docked more times")** at 2560, 1536, 1024, 768, 390: method 3 clipping check (its desktop labels were 100% clipped last round and your sweep passed it); all 5 towers, multipliers, names and LED counts fully visible and non-overlapping at every size and at 3 scrub positions.
7. **Panels light scene ("the [model] comes on"):** select EVERY model (Zero through Pentaplex) and at each, method-3-check that all LED dots sit inside the device chassis (Pentaplex leaked 70 LEDs outside it). The glow wash SHOULD spill past the section boundary on phone - clipped-flat glow at the boundary is the defect, spill is correct.
8. **Asset provenance:** collect every `<video>` src/poster and every `<img>` src on all routes. Flag ANY reference to `/forge-assets/video/overnight/` (raw shoot transcodes - banned) outside of: nothing, there is no allowed use. Approved motion sources are `/forge-assets/video/tminus/` clips and the Jordan glasses clips. Article/card header imagery must be stills or real article imagery, never video poster frames used as static art.
9. **Copy truth:** site-wide text search - the words "customer"/"customers" must not appear in any review caption or review context (reviewers are affiliates and must be labeled as such); no em/en dashes anywhere in rendered text; review quotes end cleanly (no tofu/control glyphs).
10. **Header (phone viewports):** hamburger LEFT, language chip beside it, single day/night toggle + cart on the RIGHT, wordmark truly centered (within 2px) at 390/360/344/320 with no overlap, all targets >= 44px, header stays sticky after scrolling.
11. **Hero (phone):** exercise the hero variant picker states; in the minimal/full variants confirm the instrument fills the majority of the first screen, orbs remain tappable (hit-test each), and no leftover text overlaps the stage.
12. **Backgrounds theme purity:** for at least 10 background variants, sample the canvas in day AND night mode: day pixels must sit in the warm orange family, night in the violet family - flag any variant that renders BOTH hue families simultaneously in one theme, and flag orange that has decayed to brown (low-value orange) over dark ground.
13. **Science hub cards:** all cards the same width (no double-wide last card); every card image loads (naturalWidth > 0).
14. **About page:** no cover-cropped photo strip header; the sun/moon eclipse animation present mid-page, scrubs with scroll, and holds under reduced motion as a static complete frame.
15. **Melatonin article:** contains NO product specification table (bridge width, frame dimensions etc.) and no embedded twilight-ladder animation; it ends with a single link toward the glasses page.
16. **Day-dial section:** wide-sky wash (no variant dropdown for wash or footage should remain); wash transitions continuously through the scrub with no discrete color snap between steps; in day mode the wash reads clearly (not washed out); footage is t-minus clips with Jordan at the end.

## Reporting

Same format as last round: severity-bucketed, one section per finding, repro steps, measured numbers, viewport/theme, screenshot evidence per finding, confidence. Re-observe every finding before reporting. Close with the "what tested clean" and "not fully tested and why" sections - the latter saved us twice last round; keep being honest there.
