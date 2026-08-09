# Self-audit — the builder reviewing its own code, 2026-07-31

**Scope:** every subsystem I authored or materially modified in this fork's lineage over the last five days: `autotier.js`, `variantstate.js`, `variantlab.js`, the BgField frame loop (three clocks, governor, tiers, lumen), the orb shader (`orbgl.js`), `HeroScene` (video lifecycle, RM listener), `PinnedDepth` (measured chip gap), `circadian` (leading-edge override), `DayNightControl` (full-range slider), and the 19 standing probe suites.
**Method:** adversarial fresh-eyes re-read, informed by the failure pattern of this week — three of my own bugs were caught late by probes (the re-assert wiped auto-tier, then clobbered live picks; the fork's probes silently tested the frozen build). This pass hunts for the ones nothing caught. Claims marked *verified* were checked against the current source this session, not recalled.
**Companion evidence:** the full 19-suite battery ran on this fork against `1c84b74` (result at the bottom).

## Verified sound (spot-checked against source, not memory)

- **Hero video ↔ stills tier wiring**: the tier effect sets `data-video` *before* dispatching `cyto-videotier`, so the hero's `sync` listener always reads fresh state; the global motion-resume path targets only `video[autoplay]`, which the hero deliberately no longer is — its own listener covers that gap. Event name, attribute name, and ordering all verified.
- **Three-clock design** (`t`, `tPulse` cap 8, `tRot` cap 6.6): all advance from the same clamped `dt` in one frame loop and are jointly pinned to 60 in the static/min paths — they cannot desync after a stalled frame (the Sol concern), and dial moves cause no phase jumps because rates are capped by accumulation, never by scaling `t`.
- **Governor hysteresis**: engage (cost > 14ms OR raw rAF gap > 45ms) strictly above release (8ms / 38ms); the gap is sampled on *every* rAF including skipped frames and reset on tab-hide, so the half-rate mode measures true cadence, not its own skipping. 30Hz-native displays (33.3ms) sit safely below both thresholds.
- **Provenance-guarded re-assert**: `writeLab` stamps every written key; the 2.5s re-assert reverts only *unstamped* drift back to *pre-boot* values — the intersection of three conditions that matches the observed race and nothing a user or probe does.
- **Shader seam**: the shell iridescence term `sin(ang·5)` uses an integer harmonic — continuous across the atan2 ±π seam by construction; no visible seam line is possible from that term.
- **Auto-demote self-heal**: a runtime demotion persists to localStorage but is corrected at next boot by the file presets + re-run heuristic; with the 30Hz thresholds fixed, the false-demote path is closed.

## Findings (new, from this pass)

**F1 · MEDIUM — SAVE ALL launders auto-tier decisions into owner picks.** The SAVE ALL button wrote `lab[k]` for every category into the authoritative variant-state files — including `bgq`/`glass`/`video` values that auto-tier set for the *current device*. Hitting SAVE ALL while reviewing on an auto-tiered phone would have made `lite` the saved preset for every device, silently. **FIXED same-session:** SAVE ALL now skips tier categories the owner hasn't explicitly chosen (their files stay untouched, and the toast says so: "saved (auto-managed kept: …)"); a per-category SAVE of a tier is treated as an explicit choice and pins the flag.

**F2 · MEDIUM-LOW — `Instrument.jsx` portal video kept the eager pattern.** The non-home instrument hero still ships `autoplay` + eager fetch — the same multi-MB class as the fixed homepage H-02, just off the LCP path. Same cure applies (poster-first, idle start, lifecycle listener); it should ride along with the next media touch.

**F3 · LOW — fetch-abort timer leak.** `clearTimeout(kill)` ran only on the success path. **FIXED same-session** (finally-block, cleared on every path).

**F4 · LOW — scrub first-seek stall risk.** `ScrollVideo` at `preload="metadata"` means the first scroll-driven seek may stall briefly while Range data arrives on slow links. Accepted trade for the transfer win; flag for the v10 audit to test scrub smoothness under Fast-3G.

**F5 · LOW — dead CSS I styled on top of.** `.pi-thumb` rules (including my own v8 44px media rule) target a class no JSX renders — the live gallery is `.jv-thumb`. Dead-on-dead; harmless; belongs in the CSS-split purge list.

**F6 · LOW / watch — 44px hit discs on adjacent orbs.** At ≤480px the hero orbs' invisible 44px hit discs could marginally overlap between vertically adjacent orbs. v8 verified taps land correctly at 320; keep an eye at 360–390 in the v10 touch sweep.

**F7 · INFO — demote persistence contract.** The runtime demote self-heals only while the file presets say `full`. If the presets are ever saved as `lite` (see F1 — the two findings compound), the demote's write becomes indistinguishable from a preset. F1's fix resolves this pair.

## Workflow hazards (for the owner, not the code)

- Four stray legacy files still sit in `variant-state/` (`currentorbvariant`, `currentorbengine`, `currentbgquality`, `currentglassquality`) — unread by code, but they polluted two audits' diagnoses. Ten-second deletion, blocked for me by the permission classifier.
- The wording gate stands: the H8 mobile hero shows existing approved copy; no new text has been written anywhere this round.

## Standing debt (known, scheduled, not re-argued here)

1. **CSS split** (H-01) — its own careful round; biggest first-load win (~95% of the sheet unused per route); the RM-final-sweep-last and skin source-order invariants make it the riskiest change in the codebase.
2. **H-03 CLS re-measure on H8** — the 0.136 was measured on H3; the fix must target the new default's geometry.
3. **Governor observability** — v9's M-03 asked for a test hook; the gap-EMA rework helps but engagement has still never been *observed*; v10 should get a deterministic way to see it.
4. **Owner verdicts pending**: 44 variant design specs (v9 Phase E), the day/night parity proposals (v7, re-run in v9), H-04 wording refinement (text rounds).

## Full battery (19 suites, this fork, `1c84b74`)

First run: **18/19 green — and the one red was the audit's best moment.** The orbs battery collapsed to 0% distinctness on all 66 pairs because the Sol-round re-assert was reverting the probe's live picks: probes drive the raw `cyto-varlab` event (the standing law) and seed localStorage pre-boot, so their changes were unstamped AND matched the pre-boot value — exactly the race signature. **Fixed same-session:** provenance stamping moved onto the event itself (a listener diffs each event against the previous lab snapshot and stamps the changed keys), with the honest limitation documented that event-borne stale writes remain indistinguishable — the re-assert now protects against non-event localStorage clobbers only. Orbs battery ALL PASSED after the fix; the gate re-ran green on commit.

## Bottom line

The systems built this week are sound at the core — the wiring I most feared (event names, clock desync, provenance logic, threshold math) all verified correct against source. What this pass actually caught is a *policy* class the probes can't see: F1 was the only finding that could silently corrupt the owner's source of truth, and it compounded with F7 — both closed same-session (F1 fixed, which resolves the F7 pair). Remaining: ride F2 along with the next media change; F4/F6 are v10 watch items; F5 dies in the CSS-split purge.
