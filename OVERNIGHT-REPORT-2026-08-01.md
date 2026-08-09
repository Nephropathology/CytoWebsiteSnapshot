# Overnight round 2026-08-01 (post-reboot session, Maurits-approved scope)

**Scope approved ~03:15:** implement the v10 audit queue + 5 new BG variants off the
recorded keepers + 3 new variants per other category, fallbacks everywhere, gates
before anything counts. Six commits, each probe-gated before landing:

| Commit | What |
|---|---|
| `b8f424e` | v10 chunk 1: M-04 slider `aria-valuetext`, M-03 contact focus-first-error, F2 Instrument video lifecycle, F5 dead `.pi-thumb` purge |
| `1aa143f` | M-01 fixed by root cause; M-02 measured NOT-A-DEFECT |
| `9d44a56` | H-01 CLS attribution (doc only, no boot changes) |
| `05e4dd8` | 5 new BGs: S10 Sun ladder, H7 Ring ripple, AP19 Anneal basin, CB9 Lattice gyre, DU5 Dust meridian |
| `25a52e3` | 15 CSS skins: buy b37-39, cards k20-22, cart c18-20, graph g23-25, mela m14-16 |
| `2d72a86` | 15 heavy: orbs o23-25 (GL+DOM lite), hero h11-13, dial w11-13, fam f17-19, depth d41-43 |

## The audit queue - what actually held up

- **M-04 / M-03 / F2 / F5**: all real, all fixed, probe 7/7. One discovery: `Instrument.jsx`
  has **no importers** (tree-shaken; the self-audit assumed it was live). Fixed anyway for
  pattern-correctness, flagged for the purge list.
- **M-01 (280px glasses overflow) - fixed by root cause.** The audit's "fixed 260px column"
  was a misread of the symptom: a `repeat(6,1fr)` re-assertion in the <=900px media block
  (byte-identical to the base rule, so it did nothing 481-900) source-order-killed the
  <=480px auto-fill thumb fix; six 44px-min thumbs + gaps = ~292px min-content, which
  forced the layout viewport to 292 on 280px devices. Deleted the dead re-assertion.
  **Measured after: overflow 0 at 280/320/390 on both product routes; thumbs >=44.8px.**
- **M-02 (orb tap targets) - does NOT reproduce; no code changed.** The audit measured the
  visible boxes (31.7-37.5px). The pointer-accepting region is the v8 invisible `::after`
  disc: my elementFromPoint sweep measures **exactly 44x44 at 280 and 320** (64x64 at 390).
  Nearest orb centers are 71.6px apart, so the discs never overlap (also closes self-audit
  F6). Per Sol's challenge, hardened with a **full 5x5 disc grid: 13/13 sampled points on
  every orb resolve to the link, zero foreign occluders**. Evidence probes committed.
- **M-01 hardening (Sol's demand): 10-width sweep 280-900** - overflow 0 everywhere,
  single-row thumbs everywhere except the intended 2-row wrap at 280, focus ring visible
  at every width.
- **H-01 (H8 phone CLS) - attributed, deliberately not fixed at 04:00.** On THIS bundle:
  unthrottled **0** at both 390x844 and 320x568; under 6x CPU + Fast-3G, **0.0006 at 390**
  and **0.1969 at 320**. So a real, timing-sensitive defect is PROVEN at 320, mechanism
  named: an **A->B->A double-apply** of late-arriving boot state at ~13.0s/13.4s (hero
  stage box +9px, H1 re-wrap, full revert 400ms later - the page pays the shift twice)
  plus a small font-swap shift. The audit's 0.263@390 did not reproduce under any
  condition I could produce - but (Sol's correction, accepted) that makes their number
  UNREPRODUCED, not refuted; **severity at 390 stays open** until tested in conditions
  closer to their runtime. Sol's candidate mechanism for it - late state + font arrival
  crossing a 390px H1 re-wrap threshold - is queued as the first test of the daylight
  fix round. Fix plan + gate in `H01-CLS-ATTRIBUTION-2026-08-01.md`; it touches boot
  ordering, so it waits for daylight per the agreed plan.
- **H-02 (CSS split)**: untouched, as agreed.

## The 35 new variants (all in the picker now)

- **BGs (5)**, each derived from your recorded keepers, FAM theme-pure, lite/min plumbed,
  motion-law arithmetic in comments: S10 Sun ladder (slow-sun), H7 Ring ripple
  (halo+anneal settle, pulse-clocked 2.46Hz worst case), AP19 Anneal basin (energy
  landscape settling, pulse), CB9 Lattice gyre (Q1+Q8 fused, ROT-capped 0.198 rad/s),
  DU5 Dust meridian (M2 keeper + dust). Evidence shots: `verify-shots-0801/` day+night each.
- **Skins (15)**: buy B37 Ember edge / B38 Tick press / B39 Halo ring (explicit night
  hovers, distinct press, Added states); cards K20 Sun ledge / K21 Woven hairline /
  K22 Basin shadow; cart C18 Ember hearth / C19 Instrument rail / C20 Dusk glass;
  graph G23 Meridian float / G24 Tick float / G25 Pool float (float family = your
  recorded favorite); mela M14 Night rail / M15 Measured rule / M16 Glow anchor.
  Zero new keyframes.
- **Heavy (15)**: orbs O23 Amber inclusion / O24 Sunstone / O25 Obsidian (GL presets +
  DOM-lite materials both); hero H11 Brand footer / H12 Time halo / H13 Ledger left
  (phone-only recompositions of EXISTING approved copy - the wording gate stands);
  dial W11 Meridian rail / W12 Kiln glow / W13 Ledger dots; fam F17 Basin seat /
  F18 Sun ledge / F19 Woven frame (language shared with k20-22 so cross-element
  coherence is pickable); depth D41 Ember section / D42 Etched plate / D43 Amber stack
  (lighting treatments only; the honest depth ordering untouched).

## What the probes caught tonight (the reason the gates exist)

1. Dial audit: **3 dead dials** in my first BG pass (s10 posy, ap19 glo, du5 posx) - fixed.
2. Fingerprint suite: **w13 invisible at the stage selector** - given a stage identity.
3. Orbs battery: **first o24 "opal" at 1-2% distinct** from o18/o21 - concept REPLACED
   with Sunstone (matte+emissive, the one identity the set lacked); now 56-77% distinct
   against everything.
4. Enriched fingerprint sampling exposed **6 legacy fam/dial convergences** (f1=f2=f3,
   f12=f15=f16, w2-adjacent) that the old probe could not see - all now measured distinct.
5. The suites themselves were extended and committed: fingerprint families for dial/fam,
   depth list moved off the stale d19-24 generation, orbs battery to o25, a new 60s
   smudge watch (o23-25: 0 green-wedge px, luminance drift <=1.8%).

## Gates at close

- verify:fast (pre-commit): **6/6 green on every commit**.
- verify:full battery: **19/19 suites green** on the finished round (lint, motion, copy,
  pinning, buy added-state, RM final word, skin fingerprints, r3/r4 skin battery, buy
  battery, bg dials keepers + r3/r4 incl the 5 new BGs, bg purity, orbs battery incl
  o23-25, hue-link + stale target, honeycomb seam, fallback tier, interaction states
  incl the 6 new buy/card skins, auto-tier fallback).
- achecker home: 19 reported = **16 manually refuted, 3 OPEN** (Sol's phrasing,
  accepted - "effectively clean" was gate-shopping). The 16: text_contrast on
  color-mix surfaces, the documented parser bug; real rendered ratios measured
  5.53 / 16.49 / 10.02 / 11.41, all >= 4.5. The 3 OPEN: lab-strip-in-landmark
  (preview chrome, dies at hard-wiring), duplicate menu-button id, language-button
  visible label. None introduced tonight (verified by diff) - attribution, not
  excuse; all three go on the daylight queue.
- GPT-5.6 Sol sanity on the round (full reply in `docs/gpt-sanity-dialogue.md`):
  accepted and acted on - (1) M-02 hardened with the full disc-grid check it demanded;
  (2) M-01 hardened with the 280-900 sweep; (3) H-01 verdict language corrected
  ("unreproduced, not refuted; severity at 390 stays open") + its font-threshold
  hypothesis queued as the daylight round's first test; (4) a11y phrasing corrected to
  "16 manually refuted, 3 open". Its residual warnings for tomorrow: circular probe
  oracles (my probes verifying my own assumptions) and cross-browser/touch/zoom/RM
  coverage - both flagged in "needs your eye".

## Needs your eye (nothing blocking)

1. The 35 new variants in the picker - keepers/kills, as always.
2. The H-01 verdict + fix plan (attribution doc) - approve the daylight fix.
3. M-02: closed as measured-not-a-defect - sanity-check my reasoning if you like.
4. The 4 stray legacy files in `variant-state/` still need your delete (permission-blocked
   for me).
5. `.web-codex-resume.cmd` got swept into commit `b8f424e` by a `git add -A` - harmless,
   flagged for transparency.


---

# Round 2 (same night, your three directives): liveness, dead sliders, real hyperbolic

**Your call was right on all three counts, and the probes could not see any of it** -
nothing had ever tested "does this background visibly animate" or "does this slider
visibly do anything in motion."

## What was found (measured, not recalled)

- **A NEW invariant + suite: BG liveness** (`_verify-bg-liveness.mjs`). First sweep:
  **15 backgrounds did not visibly animate** - the whole halo family (their rotation
  sits AT the 0.2 rad/s legal cap, so it crawls sub-perceptually), three slow-suns,
  f2/f3/f6, hy7, du2, and two of round-1's five (ap19, du5).
- **A MEASUREMENT-INTEGRITY bug underneath everything: every probe's `--amb` pin has
  been silently dying for weeks.** `circadian.jsx` rewrites the ambient on its ~15s
  tick, so probe measurements ran at whatever alpha register the clock landed on -
  wash-heavy draws swung 100x between runs. Fixed at the root with a dev pin
  (`window.__cytoPinAmb`) honored at the read site, plus the long-requested
  **governor observability hook** (`__cytoGovernor.disable` / `__cytoGovState`) so
  probe readbacks can never throttle the thing they measure (and v11 can finally
  WATCH the governor engage).
- **The one true dead-slider finding: COVER rendered enabled on every variant while
  only driving the pulse family** - a dead control by design. It now greys out with
  an explanatory title on non-pulse variants (the truth law applies to dials).
  The experimental in-motion dial probe (`_verify-bg-dials-live.mjs`) is kept as a
  triage tool, not a gate - its cross-vs-self heuristic false-flags busy draws
  (78/81), but its flag PATTERN is what exposed the cover issue.
- **A NEW measured flash gate** (`_verify-flash-hz.mjs`, from Sol's demand that clock
  arithmetic is not a measurement): 6x4 grid of fixed points sampled at 30 Hz for 12s
  at SPD 16 / COVER 1, worst-point Hz reported. **FLASH GATE CLEAN** across the pulse
  family, the halos' new ripple, and all five hyperbolic pieces.

## What was fixed (every one probe-verified after)

Halos h1-h6: staggered radial breath + outward luminance ripple (non-angular motion -
rotation was already at the legal cap). Slow-suns: s2 falling light motes, s4 exchange
motes between the twin instruments ("two lights, one rhythm" made literal), s5/s3
rising embers, s6 embers INTO the page + a searching beam (0.05 rad/s at dial 16).
f2 grain swim rate, f3 comet-trail nodes, f6 real twinkle, hy7 deep bright-cohort
twinkle + drift-blur beacons, du2 rise rate, ap19 ghost-trail rolls + bigger movers,
du5 3.4-min crossings + crawl-freeze (hexbloom precedent, which is also what made its
speed dial measurable).

## The hyperbolic five (hy12-hy16) - "not just rotating"

- **HY12 Geodesic sway**: the geodesic web breathing along one hyperbolic AXIS
  (oscillating Mobius translation; tiles pour toward an ideal point and back).
  Quantized flow steps kill AA churn; ideal-point glints carry the glo dial.
- **HY13 Horocycle rain**: the upper-half-plane metric made visceral - drops fall at
  constant HYPERBOLIC speed (exponential glide, shrinking with the metric), locking
  into a glowing boundary row. Anneal in true H2.
- **HY14 Honeycomb anneal**: {4,3,5} cells (Lorentz coords), STATIC camera, a
  crystallization shell expanding by TRUE hyperbolic distance (acosh x0) with landing
  flashes and a settled lattice floor. The anneal story told in curved 3-space.
- **HY15 Horolation**: a parabolic isometry - the space wheels around a point ON the
  horizon. Not rotation: the center of the wheel is not in the space at all. (The
  night shot with the instrument inside the disk is the DMT-keystone aesthetic made
  literal - your eye decides if it is the keeper or too much.)
- **HY16 Pseudosphere lamp**: constant negative curvature as a physical instrument -
  a tractricoid wireframe, still but for a whisper of sway; a warm anneal band sweeps
  its surface and leaves afterglow rings. The light moves; the object does not spin.
Sol reviewed the math (endpoint-only Mobius transforms valid, orthocircle formula
correct, acosh distance correct for our normalized coords, parabolic conjugation
valid for |p|=1) and demanded the flash measurement + the tightened liveness rule -
both delivered.

## Final tallies

- Liveness: **ALL 81 VARIANTS ANIMATE** (2-pair rule, deterministic ambient; the four stragglers took three honest rounds: s2 14.5k px, s4 48k, s6 46k via the searching beam, hy7 3.2k)
- Dial audit r3: **ALL DIALS LIVE ON ALL 43 VARIANTS** (incl hy12-16; ap19/du5 speed rows fixed by the crawl-freeze precedent) | Cover+MIN: passed | Flash gate: **CLEAN - every measured worst point <= 1.67 Hz** at SPD16/COVER1
- Evidence: `verify-shots-0801/` day+night for hy12-16 and every re-fixed draw.
- v11 prompt updated: the hyperbolic five + the liveness law + governor hooks are in
  the audit's regression scope. **v11 goes to Codex only after you have seen this.**


---

# Lighthouse baseline (2026-08-02, current build, local serving)

Historical runs existed (v6/v6.5 audits, 2026-07-27, responsive fork). Fresh baseline
archived in `perf-baselines/lighthouse-2026-08-02/`:

| Run | Perf | FCP | LCP | SI | A11y | SEO |
|---|---|---|---|---|---|---|
| home desktop | 72 | 2.4s | 2.5s | 2.4s | 95 | 100 |
| home mobile | 55 | 14.3s | 15.3s | 14.3s | 95 | 100 |
| science desktop | 66 | 2.4s | 3.8s | 2.4s | 98 | 100 |
| science mobile | 55 | 14.4s | 19.5s | 14.4s | 98 | 100 |

Validated: the poster-first work killed the old science LCP disaster (80.6s -> 19.5s
mobile). Pinning the score: unused CSS 1,121-1,169 KiB = ~5.7-6.0s of mobile FCP
(H-02), then unused JS 259-289 KiB (lab chrome). TBT 0 everywhere - delivery, not
execution. Sequence to healthy scores: picker verdicts -> purge losing skins ->
CSS split + critical inline (with v11's coverage map as the safety net) -> font census.


---

# v11 audit response (2026-08-03, commit 9914b69)

The v11 report (`Codex/.../cytoled-overnight-audit-v11-2026-08-02/`) was disciplined
and high-yield: 6.7/10 storefront / 8.2 prototype, zero criticals.

## Closed same-day
- **H-02 network boundary (all three verified in source before fixing)**: ipapi.co
  geolocation call removed (local solar calc, fixed Amsterdam coords, real date -
  per-visitor location becomes an edge hint at Shopify go-live); the one live
  Shopify-CDN testimonial embed self-hosted; /save-variant inert off-LAN.
- **M-01** H13/320 header collision (inset). **L-01** contact form guards.
- **M-02/M-03 liveness**: all four flagged draws + the whole halo family rebuilt
  with area-level carriers. Two probe-oracle upgrades from their divergence: the
  sparse-grid human-truth floor (lit-relative), and the CARRIER-PERIOD LAW
  (a breath slower than ~2x the watch window can show a near-zero derivative to
  any 10s judgment - phase luck, h5's 0.025-at-peak vs h1's 0.76-mid-slope).
  Retouched set passes both floors decisively; flash re-MEASURED clean.

## Closed by their evidence, no action needed
- **The 390 CLS dispute is over**: their mandated-instrument verdict is
  "unresolvable - the instrument cannot pin its own method", and their quarantined
  n=5 corroboration reproduces my numbers exactly (390 ~0 under all conditions,
  320 = 0.195 late-boot). The daylight H-01 shell fix targets the real mechanism.
- **The governor was finally OBSERVED** (their 12x quarantined trace): engage,
  one-shot demote with breadcrumb, explicit-choice respected, reload self-heal.
- Flash law, orbs (GL + DOM-lite), depth truth-law, commerce path end-to-end,
  circadian edges, dead-control sweep: all held.

## Armed for daylight (not tonight)
- **The delivery architecture** (their H-01): Carbon component inventory says the
  site uses SEVEN Carbon families total; CSS coverage 2.97-6.47% per route; 11
  fonts fetch pre-paint. The Carbon diet + critical shell CSS + font subset is
  the flagship daylight round, now fully fact-armed.
- Gallery image transforms: deferred to Shopify go-live (their recommendation too).
- Stills-tier probe requests: cosmetic cleanup, queued.

## KNOWN-OPEN: the tightened liveness floor fails 18 older backgrounds
The audit sampled 8 BGs; generalizing their human-truth metric to all 81 fails:
c1, c2, m2, m7, q4, w8, ap3, f1, f4, f6, du2, du3, ap15, s7, s8, lt3, du4, s10.
These predate tonight and were never audited for liveness. DECISION NEEDED:
kill-list first, then carriers for survivors - not blind fix work on variants
that may die in the picker anyway. Per-variant numbers below.

### The 18, measured (26x15 grid, ~10s at SPD 1; "active" = luminance range >= 0.02)

**Class A - frozen at area level (0-1 active points):**

| BG | active | max range | note |
|---|---:|---:|---|
| s8 Sun through blinds | - | 0.001 | deadest of all: 22 moved px at SPD 1, fails even the pixel floor |
| q4 Grid corner room | 0 | 0.002 | static drawing |
| ap3 Dual anneal | 0 | 0.012 | |
| s7 Ember horizon | 0 | 0.019 | |
| **w8 Anneal pulse** | 0 | 0.019 | **recorded favorite**; 39% full-res churn but ALL of it in thin sweep lines the grid (and the eye at area level) misses - needs an area carrier, not a kill |
| f6 Quiet constellation | 1 | 0.664 | one star hits one cell |

**Class B - borderline (3-9 active points; carriers exist but too sparse or too slow):**
c1(3) c2(7) m2(8) m7(6) f1(9) f4(6) du2(6) du3(5) ap15(7) lt3(6) du4(5) s10(4).
Long-period phase-luck suspects: s10 (9.5-min climb), f4, the du drift family, lt3.

**Note on ownership:** w8 is on the recorded favorites list; c1/c2/m2/m7/q4 are
2026-07-24 candidate-list survivors. The bar caught real dullness in old keepers -
fix-vs-kill is the owner's taste call per variant.
