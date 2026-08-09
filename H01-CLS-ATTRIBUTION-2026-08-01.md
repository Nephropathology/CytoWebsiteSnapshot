# H-01 attribution: H8 phone CLS, measured on HEAD (2026-08-01, overnight)

**Method:** `scripts/_trace-h8-cls.mjs` (unthrottled) + `scripts/_trace-h8-cls-throttled.mjs`
(6x CPU, Fast-3G-ish 1.6Mbps/150ms), PerformanceObserver `layout-shift` with buffered
attribution installed via `evaluateOnNewDocument` (observer live before any document
script), true device metrics set BEFORE navigation. Local serving on :8146.

## Numbers (this bundle, post-chunk-2)

| Condition | 390x844 | 320x568 |
|---|---|---|
| Unthrottled | **0 (no shift entries)** | **0 (no shift entries)** |
| 6x CPU + Fast-3G | **0.0006 raw** | **0.1969 raw / 0.1962 session-max** |

v10 audit reported 0.263 @390 and 0.279 @320 on the pinned bundle.

## What the trace actually shows (320, throttled)

1. `@~12.1s, 0.0009` - `.inst-eyebrow` + `.bglab-open` re-metric: **webfont arrival**
   (fallback -> IBM Plex swap). Tiny but real.
2. `@13.04s, 0.095` then `@13.45s, 0.100` - **an A->B->A double-apply**, the whole
   finding in two entries:
   - the `logomark` stage box (`::before`) grows 262->271 tall (+9px), the mark `svg`
     drops 9px, the readout drops 9px;
   - `h1.inst-title` re-wraps [314x60] -> [272x73] (narrower, one line taller);
   - 400ms later every one of those REVERTS to the original geometry.
   Mechanism: late-arriving boot state (variant-state fetch + dial vars + tier
   resolution under throttle) applies in one pass and is partially reverted/settled
   in a second pass ~400ms later. Each pass moves the same five nodes, so the page
   pays the shift TWICE.

## Verdict vs the audit (revised after the Sol round-close review, 2026-08-01)

- **A real, timing-sensitive defect is PROVEN**: 0.1969 at 320 under throttle,
  mechanism named (the A->B->A late-boot double-apply + font swap). H8's geometry
  is not reserved against late boot-state application.
- The audit's **0.263 at 390 did not reproduce under any condition I could
  produce** - but per Sol, "their tooling applied metrics late" is a HYPOTHESIS,
  not a finding; I cannot inspect their runtime. **Severity at 390 stays OPEN**
  until reproduced or refuted in conditions closer to theirs. Sol's named
  candidate mechanism: late state + font arrival crossing a 390px H1 re-wrap
  threshold my exact font/cache timing never hit. The daylight fix round should
  test that specifically (block font responses until after the state fetch).
- Fast-localhost zeros equally understate the field: the race just always wins
  locally unthrottled. The trace with named nodes is the truth to build from.
- CWV band for the proven case: 320 throttled 0.196 = "needs improvement". The
  fix is warranted regardless of where the 390 dispute lands.

## Proposed fix (NOT implemented tonight - boot-ordering, needs daylight)

1. **Single-commit boot apply**: dial vars + tier + hero resolution land in ONE
   render commit (batch the two passes; the 400ms-later settle pass is the doubler).
2. **Reserve the stage box**: the `logomark` reservation must be dial-independent
   (fixed aspect reservation so a late `--lab-hero-size` cannot change its height).
3. **Font metric guard**: `size-adjust`-matched fallback for Serif/Sans so the
   eyebrow/H1 swap shift disappears.
Gate afterwards: this trace script at 320/390, throttled, target session-max < 0.05.
