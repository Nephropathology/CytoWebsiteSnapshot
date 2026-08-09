# CytoLED overnight deep audit v9 — 2026-07-30 (visual + performance + fallback + load plan + variant proposals)

You are running an OVERNIGHT deep pass on the CytoLED storefront (React + IBM Carbon). Serve `variant-a-text-2026-07-29/dist/` over local HTTP from the PROJECT ROOT (absolute `/forge-assets/...` URLs resolve from the root; a Range-capable server is required for the videos).

Budget: this is an overnight run — plan for **6–8 hours**, phased as below. Pace yourself: finish each phase's report section before starting the next, so a crash never loses everything. Do not pad; a finding you verified beats ten you guessed.

Brand laws you judge against (violations are findings): day is orange-dominant and light, night is violet-dominant and dark, NEVER green-dominant pixels, no neutral-grey or IBM-blue surfaces anywhere; marks should read as MADE OF LIGHT; camera/rotation motion ≤ ~0.2 rad/s at speed dial 16 and no luminance flashing above 3 Hz; sentence-case instrument register; measured-truth posture (never invent numbers).

## Phase A — Visual deep pass (~2h)
1. Every route (`#/`, `#/panels`, `#/glasses`, `#/science` + every article, `#/about`, `#/faq`, `#/contact`, `#/policy/*`, cart drawer, 404) × both themes × viewports 320×568, 360×740, 390×664, 390×844, 768×1024, 1024×768, 1280×800, 1440×900, 1536×864, 1920×1080. Beyond overflow/clipping: judge COMPOSITION — spacing rhythm, alignment breaks, sections that read washed-out or "damp", type hierarchy failures, anything that looks unfinished. Screenshot evidence for every claim.
2. Dial-sweep aesthetics: for every BG variant in the picker, drive intensity/speed/density/scale/coverage/lumen/posX/posY through extremes in BOTH themes; produce a ranked per-family quality table (identity, stress behavior, hero-compatibility). Same treatment for the 18 orb materials (GL), the 11 depth skins at 5 scroll stops, the day-dial variants, one-head, buy, cards, cart, graph, mela.
3. Day/night beauty parity — FULL re-run this time (the v7 diagnosis is with the owner but unresolved): 8+ same-screen pairs, mechanism-level analysis (mark-to-ground luminance ratios, local contrast, edge definition, first-fixation), and ranked buildable proposals with the constraint set: day STAYS light-registered, text contrast non-negotiable, motion law holds.
4. Motion-law compliance sweep at speed 16 + coverage 1 on every animated draw: measure worst-case fixed-point flash frequency and any rotation rate. (AP2 was caught at 4.09 Hz and fixed via a capped pulse clock — verify the cap holds everywhere, including the ring/halo families.)

## Phase B — Performance audit (~1.5h)
State clearly in the report that all numbers are LOCAL-SERVING; treat them as relative, not field data.
1. Cold-load waterfall on `#/` (cache disabled): list every request in order with bytes — the render-blocking CSS (~1.22MB raw / ~145KB gz), each JS chunk, each of the ~15 font files, hero video/poster, images. Identify exactly what blocks first paint and first meaningful hero render, and what could defer.
2. Metrics at 1536×864 AND 390×844, each at no-throttle, 4× CPU, and 6× CPU + "Fast 3G" network throttle (network throttling has never been run on this project — this is new ground): first paint, LCP element + time, CLS total, total blocking time, JS execute time per chunk, time-to-interactive-hero (dial draggable).
3. Runtime: main-thread cost while scrolling each long route; long tasks; rAF activity when tab hidden and when idle at rest; memory growth over a 10-minute soak on `#/` (leak check — canvases, GL contexts, listeners on route changes).
4. Per-tier cost table (bgq full/lite/min/off × orb gl/dom × glass full/lite × video motion/still) under 4× throttle: main-thread s/5s + fps. Confirm the full-tier governor engages under 6× throttle and report its behavior (it has never been observed engaging).

## Phase C — Fallback audit (~1h, adversarial)
The site now has an AUTOMATIC fallback layer (src/autotier.js) over the manual tiers. Attack it:
1. Emulated device profiles (override `navigator.deviceMemory`/`hardwareConcurrency`/`connection` before load): very-weak (≤2GB), weak (4GB/4 cores), strong, saveData-on-strong, 3g-on-strong. Verify the boot decisions: very-weak → bgq min + glass lite + video still; weak → lite + glass lite; saveData/2g/3g → stills; strong → untouched. Verify the console breadcrumb appears when tiers move.
2. Precedence contract: an explicit tier change in Variant Control must survive reloads on a weak profile (permanent user flag). Try to break it: change a NON-tier variant (should NOT set the flag), change a tier, clear only parts of storage.
3. Runtime demote backstop: under sustained 6× throttle at bgq full, the background should demote itself to lite once per session after ~10s of governor engagement — observe it, verify the console message, verify it does NOT fire when the user has an explicit tier choice.
4. Combination sweep: every fallback combo above × both themes on `#/` and `#/panels` — screenshot each; any combo that renders broken visuals (blank canvas, stuck backdrop, dead hero, invisible text) is a HIGH finding. Include mid-session `prefers-reduced-motion` toggles layered on top.
5. WebGL kill (disable via flag or override getContext): orbs must fall back to the DOM engine with per-material skins, labels legible, no dead canvases.

## Phase D — Initial-load reduction plan (~1h, the owner's explicit ask)
Using Phase B's measured waterfall, produce a RANKED engineering plan to stop loading so much up front. For each item: what changes, measured current cost from THIS build, expected saving (estimate honestly), risk, and implementation effort (S/M/L). Cover at least:
- The monolithic render-blocking stylesheet: how much of it is variant-lab skin CSS that dies when variants lock? Estimate the purge win by measuring selector groups if you can. Interim options: split lab CSS into a lazy chunk, critical-CSS extraction, media-split.
- Fonts: 15 IBM Plex woff2 files — which weights/styles are actually used above the fold? Subsetting/preload/`font-display` strategy and the FOUT/FOIT tradeoff against the brand.
- JS: what's in the 268KB entry chunk that home doesn't need at first paint? Further split candidates; whether the Lab route chunk leaks into first load.
- Media: hero video bytes before first frame, poster-first strategies, `loading`/`fetchpriority`/`decoding` attributes on images, whether any below-fold media loads eagerly.
- First-paint architecture: the site is a client-rendered hash-router SPA — evaluate prerender/SSG/inline-shell options honestly, including what they'd break (theme flip at boot, variant-state fetches, the clock).
- Anything the waterfall reveals that this list missed.

## Phase E — Variant proposals: 4 NEW variants per element family (~1.5h, creative)
For EACH picker family — BG, ORBS, HERO, DEPTH, DAY DIAL, ONE HEAD, BUY, CARDS, CART, GRAPH, MELA — propose exactly 4 new variants as DESIGN SPECS, not code. You have seen every existing variant during Phase A; do not re-propose anything that exists or was cut. Each spec: a name, the concept in 2–3 sentences, the day treatment AND the night treatment, which existing dials it would consume, and one risk. Ground every proposal in the brand laws above and the site's motifs (the z-aperture, sun/moon product duality, instrument gutters, annealing/settling, made-of-light). Rank the 4 per family by fit-to-brand, and mark any that would need a new dial. Wild ideas are welcome in slot 4 of each family; slots 1–3 should be buildable in a day each.

## Standing verification laws (violations were real past bugs)
- Drive the live lab UI; the variant-state JSON files clobber seeded localStorage at boot. The clock override needs `{m, ts}`.
- Un-hover before resting reads; scroll targets into view before hovering; let 240ms skin transitions settle before reading styles.
- Sticky pinning: any `html` overflow or position:relative on a sticky ancestor kills every pinned scene — scroll all pinned sections at every breakpoint.
- Headless Chrome on Windows clamps windows to ~512px — use true device metrics emulation for phone widths, never window-size cropping.
- Theme forcing via the attribute races React — use the time slider / clock override.

## Output
ONE markdown report with per-phase sections in the order above: executive verdict (ship-readiness 1–10 + the three most valuable things to do next), findings ranked CRITICAL/HIGH/MEDIUM/LOW with evidence and reproduction steps, the ranked variant-quality tables, the parity section, the tier/fallback combo matrix, the load-reduction plan as a ranked table, and the 44 variant proposals grouped by family. End with what you could NOT test and why. Evidence index with every screenshot/data file referenced.
