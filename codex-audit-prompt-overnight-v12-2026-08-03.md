# CytoLED overnight audit v12 — 2026-08-03 — DENSE VIEWPORT SWEEP + TEXT-OVERLAP ORACLE

> **HOW TO RUN (for the human): in Codex Desktop, exactly like v11.**
> Built-in browser is the instrument. The SHELL RATION below is mandatory
> (that is what prevents the window storm on this machine).

You are running an OVERNIGHT layout-breakage audit on the CytoLED storefront. The owner's brief: minor things still break at odd sizes, and **text overlapping text (or anything else) is the priority defect class**. Named-device lists miss failures that live BETWEEN presets — so this audit sweeps width space densely with an automated in-page oracle and reserves human judgment for a curated visual set.

Serve `variant-a-text-2026-07-29/dist/` from the PROJECT ROOT over local HTTP (Range-capable; usually up on `127.0.0.1:8146`). **Pin the build first** (hash `index.html` + `index-*` assets, copy `dist/` to an immutable origin, re-verify on any surprise). Budget **6.5-7.5h**, HARD per-phase timeboxes; expired boxes get `not-run (timebox)` rows. Kill-list rule: if `KILL-LIST-*.md` exists at repo root at audit start, record its hash and skip those variant IDs everywhere.

**ENVIRONMENT RULES (mandatory):**
1. **SHELL RATION: max 10 `tools.shell_command` for the night.** All measurement runs as in-page JS via the browser tool / node_repl (pure in-process Node for file/report assembly; `child_process` counts against the ration).
2. Built-in browser only; its known limits apply (CSS viewport override, DPR stays 1, desktop scrollbar ~15px at small widths). **Every width comparison uses `document.documentElement.clientWidth` as the reference, never `innerWidth`** — v11's "7px overflow at 280" was the scrollbar artifact; do not reproduce that mistake.
3. Hooks (`__cytoPinAmb`, `__cytoGovernor`) are NOT needed and must stay untouched — this audit measures geometry, not motion.
4. Default variant picks (the variant-state files) except where a phase says otherwise. Canvas backgrounds are exempt from overlap findings (text-vs-text and text-vs-DOM only). The dev lab strip is preview chrome: report its collisions with page text as LOW, tagged `lab-chrome`.

## THE ORACLE (implement once, reuse everywhere)
In-page detector run at each geometry, returning JSON:
- **Text elements** = elements with a direct non-whitespace text node child; computed `visibility: visible`, `opacity > 0.05`, client rect area > 0. Include `position: fixed/sticky`. **EXCLUDE visually-hidden accessibility text** (the sr-only patterns: `clip`/`clip-path` rects, 1x1px boxes, absolute+overflow-hidden with collapsed size).
- **Use LINE BOXES, not element bounding rects (Sol)**: a wrapped element's bounding rect is the union of its lines plus whitespace — two ragged multiline blocks can intersect at rect level with zero glyph contact. Measure via `Range.getClientRects()` per text node: **OVERLAP** (severity 1) = any line box of A intersecting any line box of B by **> 2px in BOTH axes**, where neither element is an ancestor of the other. (Spans sharing a line box are exempt.)
- **Named legitimate-intersection exemptions** (report the final list verbatim in method notes): drop caps, struck-through old price beside new price, superscripts/subscripts, icon-font glyphs inside labels, and absolutely-positioned badge/annotation labels whose DESIGNED position is over media (not over other text). When in doubt, report the hit and mark it `exemption-candidate` rather than silently dropping it.
- **ESCAPE** (severity 2): a text element's rect exceeding its nearest block ancestor's padding box by > 2px on any side while that ancestor's `overflow` is `visible`.
- **CLIP** (severity 3): a text block with `scrollWidth > clientWidth + 2` and no `text-overflow: ellipsis` / `-webkit-line-clamp` — silently cut text.
- **DOC-OVERFLOW** (severity 4): `scrollWidth > clientWidth + 1` on the document element.
- **Dedupe by (selectorA, selectorB, route, theme): merge contiguous widths into RANGES.** The deliverable form is: `"<pair>: overlaps from 296px to 318px on #/panels (night)"` + ONE screenshot at the range midpoint. A finding without its range is half a finding.

## Phase 0 — pin + calibration (25m)
Pin the build. Then calibrate the oracle THREE ways (Sol: tuning only for zero-on-homepage risks suppressing real detections):
1. **Seeded positive**: inject a known overlapping pair (absolute-positioned test text over a paragraph) — the oracle MUST flag it; remove the fixture.
2. **Seeded negative**: inject a drop-cap-like construct and a two-column ragged wrap — the oracle must NOT flag them; remove.
3. Known-good sweep: `#/` at 1440×900 → zero severity-1. Disclose every exemption added during calibration.
**SETTLE + DOUBLE-READ PROTOCOL (mandatory at every geometry — Sol's likeliest-invalidator)**: after each resize/navigation await `document.fonts.ready`, then two requestAnimationFrames, then 150ms (300ms after scroll changes). Run the oracle TWICE 200ms apart; a hit counts only if present in BOTH passes. Geometry sampled before fonts/pins settle produces consistent-looking junk.

## Phase 1 — the dense sweep (2h15m; the core)
- **Widths:** 280→1000 step 10 (73), 1000→2000 step 40 (25), 2000→3840 step 80 (24) = **122 widths**, height 700.
- **Routes × themes:** `#/`, `#/panels`, `#/glasses`, `#/science`, `#/science/what-is-red-light-therapy` (longest article), `#/faq` with the first TWO items opened, `#/contact`, and `#/panels` with the cart drawer open — day AND night.
- **Landscape-phone pass** (the old 24's blind spot; pinned scenes + 100svh heroes live here): heights 320/360/400/450 × widths 568→940 step 40, on `#/`, `#/panels`, and the article.
- **Hero-variant pass:** h3–h13 each, widths 280→480 step 20, both themes, `#/` only (their text stacking all differs; h13's 320 fix must show CLEAR from 280-480).
- Screenshot only on hits (range midpoints) + one per-route contact strip. Sweep runs entirely in-page (resize via the viewport tool, oracle via JS) — no shell.
- Scroll state for the sweep: oracle at top-of-page AND at each route's first pinned scene midpoint. Routes WITHOUT pinned scenes (contact, FAQ) run top-only.
- **PILOT + TRIM LADDER (Sol: the naive estimate excludes settling/retries and will overrun)**: before the full sweep, run a 20-state pilot, record p95 seconds/state, and project the total. If projected over the timebox, TRIM IN THIS ORDER and record what was cut: (1) >2000px widths to step 160; (2) 1000-2000 to step 80; (3) drop day-theme sweep on the article+contact (keep night; day gets the visual set); (4) hero sweep step 20→40. NEVER trim the 280-1000 step-10 core or the landscape pass.

## Phase 2 — visual judgment set (1h45m): 40 named viewports
The previous 24 PLUS: 280×480, 320×480, 360×640, 568×320, 640×360, 740×360, 812×375, 844×390, 932×430 (landscape phones), 1024×600, 1180×720 (short tablets), 1080×1920 and 1200×1920 (vertical monitors), 1920×600 and 2560×700 (short desktops), 3840×2160 (4K). Key routes, both themes. Judge COMPOSITION and eyeball text overlap the oracle cannot rank (visual crowding without geometric intersection). Contact sheets per route; call out anything that reads unfinished, cramped, or stranded.

## Phase 3 — zoom, text scale, text spacing (1h15m; the strongest overlap provocateurs)
Re-run the oracle at a mini-sweep (280/320/390/768/1280 widths) on the text-heavy routes (article, FAQ open, contact, panels), both themes, under EACH of:
1. Page zoom **200%** and **400%** at 1280×800 (WCAG 1.4.10). Zoom changes the CSS viewport — **read and REPORT `clientWidth` after zooming** (400% at 1280 should read ≈320 CSS px; if your zoom mechanism does not shrink the CSS viewport, say so and mark the row accordingly rather than reporting junk).
2. Base font-size **24px** (clamp() typography must grow without collision).
3. **WCAG 1.4.12 text-spacing overrides** via ONE `<style id="v12-spacing">` tag: `line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important;` + paragraph `margin-bottom: 2em !important`. Report pairs colliding ONLY under overrides as class `spacing-fragile`. **Remove the tag after each route and VERIFY removal** (one baseline oracle pass must return to pre-override results — leaked overrides poison every later phase).

## Phase 4 — dynamic text states (45m)
Oracle + screenshots at states where text moves or arrives:
- Every pinned scene at pin-start / pin-mid / pin-end scroll positions (captions mid-crossfade are prime overlap territory).
- FAQ: the two longest answers open simultaneously.
- Cart: 5+ lines including the longest product names; the drawer at 280/320/390.
- Hero readout mid-keyboard-drag; a SAVE toast while visible; the article's contents rail + reading-progress at mid-scroll.

## Phase 5 — report (30m)
ONE markdown report: executive verdict (layout-integrity score /10, the count of severity-1 ranges, three most valuable fixes), findings as **RANGES with selector pairs** ranked severity 1→4 (spacing-fragile class listed separately), the 40-viewport pass/fail grid, the zoom/spacing table, per-route sweep summary (geometries evaluated / hits), what was not run and why, evidence index. Method notes must state the oracle's exemption list verbatim. Short and honest beats long and padded.

## OUT of v12 (zero minutes)
Motion/liveness (just audited + fix wave pending owner verdicts), performance (Carbon diet is armed and queued), commerce deep-testing, cross-engine/NVDA/forced-colors (v13 queue), BG canvas aesthetics (owner kill-list pending).
