# CytoLED overnight deep audit v10 — 2026-07-31 (regression + breadth pass on the post-v9 machinery)

You are running an OVERNIGHT pass on the CytoLED storefront. Serve `variant-a-text-2026-07-29/dist/` over local HTTP from the PROJECT ROOT (absolute `/forge-assets/...` URLs; Range-capable server required for the videos). Budget **6–8 hours**, phased; finish each phase's report section before starting the next so a crash never loses the night. All performance numbers are LOCAL-SERVING — say so in the report.

Since your v9 report, this build shipped: Q1/Q8 rotation caps (capped `tRot` clock), auto-tier corrections (veryWeak = ≤2GB only; per-category user-choice flags), a gap-aware governor (engage cost>14ms OR rAF-gap>45ms, release 8/38ms), boot-state hardening (4s fetch abort, loud fetch-failure warnings, a 2.5s re-assert that reverts only unstamped drift back to pre-boot values, provenance stamped on the `cyto-varlab` event), hero video poster-first (preload=none, idle start, IntersectionObserver pause, `cyto-videotier` restart), phone hero default H8, SAVE-ALL tier-laundering protection, and a mobile CLS reservation that was measured on H3 and is NOT yet re-verified on H8. Your job: break the new machinery, confirm the v9 fixes held, and go wider than any previous pass.

## Phase A — v9 regression table (~1h; every row gets confirmed-fixed / regressed / not-testable+why)
1. Q1 + Q8 at SPD 16: measured rotation ≤0.2 rad/s; dial still visibly changes speed between 0.02 and 8; no phase jump while dragging the speed dial.
2. AP2 + W8 + AP16 at SPD 16 / COVER 1: fixed-point flash ≤3 Hz (the pulse clock caps at 8).
3. 4GB/4-core profile → bgq lite + glass lite + video MOTION (not min/still). ≤2GB → min/lite/still. saveData/3g on strong → stills only.
4. Header slider: End reaches 23:59; arrows stride 5 minutes; drag monotonic, flicker-free; the track gradient still maps sunrise/sunset.
5. B27 night pressed ≠ hover. All 21 BUY skins still answer hover/focus/active/Added in both themes (sample at least 8).
6. 320px: hero orbs + labels inside the content box AND ≥44px hit areas (orbs' invisible discs, gallery thumbs ≥44px).
7. Orb materials: no returning ball-body smudges over a 60s watch on any three; mercury/plasma/ice/deep-water identities still distinct.
8. FAQ hover still brand-toned (never neutral grey), both themes.

## Phase B — break the new machinery (~1.5h, adversarial; this is the core of v10)
1. **Governor + demote**: under 6× CPU throttle at bgq full with a heavy variant (HY10, SPD 16, DEN 3.5), the governor should now ENGAGE (watch for half-rate) and after ~10s continuous engagement demote the background to lite once per session with a console breadcrumb. Verify: it does NOT demote when the user explicitly chose bgq; a 30Hz display emulation (if you can force one) or artificially slow rAF does NOT false-trigger; after demote, a reload restores full (file presets + heuristic self-heal).
2. **Boot re-assert + provenance**: (a) pick a variant LIVE via the lab UI, wait >3s, reload — the file value must win at boot; (b) pick LIVE and read the picker at exactly 2–3s after a fresh boot — your live pick must NOT be reverted (the old bug reverted probe/user picks matching pre-boot values); (c) block one `/variant-state/*.json` request (devtools request blocking) — a console warning must appear within ~9s and the rest of boot (including auto-tier) must proceed; (d) make one state request HANG rather than fail — same expectation (4s abort).
3. **Hero video lifecycle**: cold-load home — the poster must paint before any large video transfer completes; the 6.2MB clip must NOT be fully transferred before first paint. Scroll the hero offscreen — playback pauses (check via `paused`). Switch VIDEO to stills → poster/frozen frame; back to motion → playback resumes (this path only exists via the tier event — verify it). Navigate away and back — no duplicate loading, no dead poster.
4. **SAVE ALL protection**: on an auto-tiered emulated weak profile, press SAVE ALL — the tier files (`currentbgqvariant` etc.) must remain UNCHANGED on disk and the toast must name the kept-auto categories; an explicit tier change followed by SAVE ALL must persist that category. Verify file hashes before/after.
5. **Per-category flags**: choose only bgq explicitly on a very-weak profile; reload — bgq honors the choice while glass/video keep being auto-managed.

## Phase C — the VISUAL pass: 24 viewports, both themes (~2.5h)
This is a full visual pass, not an overflow sweep: at every size you judge COMPOSITION — spacing rhythm, alignment, hierarchy, washed-out or damp sections, anything that reads unfinished — on the key routes (`#/`, `#/panels`, `#/glasses`, `#/science`, `#/faq`, cart drawer), both themes. The 24 viewports:
1. 280×653 (Galaxy Fold folded) · 2. 320×568 · 3. 344×882 · 4. 360×740 · 5. 375×667 · 6. 390×844 · 7. 412×915 · 8. 414×896 · 9. 430×932 · 10. 717×512 (Fold open landscape) · 11. 768×1024 · 12. 820×1180 · 13. 912×1368 · 14. 1024×768 · 15. 1180×820 · 16. 1280×550 (short laptop + devtools) · 17. 1280×800 · 18. 1366×768 · 19. 1440×900 · 20. 1536×864 · 21. 1600×900 · 22. 1920×1080 · 23. 2560×1080 (ultrawide) · 24. 3440×1440 (super-ultrawide).
Additional render states on top of the 24: page zoom 150% and 200% at 1536×864 (WCAG reflow: no content/function loss, no horizontal scroll), and browser base font-size 24px if the tooling allows (clamp() type must grow; nothing may clip).
For every viewport: no document-level horizontal overflow, no clipped meaningful content, pinned scenes pin correctly, the DEPTH chips never collide or clip (the gap is MEASURED at runtime — try to break it at the weird sizes), hero composition holds, and the ultrawides deserve special attention (does the composition stretch gracefully or strand content in a sea of background?). Screenshot evidence for every failure AND a small contact sheet per route across sizes for the composition judgment.
**Mobile CLS on H8** (explicitly open): measure CLS on `#/` at 390×844 and 320×568 — the 0.136 was measured on H3 and the default is now H8; report the new number and the shifting elements if ≥0.1.

## Phase D — deep interaction + accessibility (~1.5h)
1. Full keyboard journey both themes: nav → menu → time slider → hero dial → orbs → product config → add to cart → drawer (quantity/remove/checkout) → FAQ → footer. Every stop: visible brand focus; no trap; ESC closes the drawer; focus returns sanely.
2. Touch profile (390×844): everything reachable by tap; nothing hover-gated; pressed states acknowledge.
3. Screen-reader semantics by inspection (no AT required): landmark structure per route, heading hierarchy, aria-labels on the instrument controls (dial slider role/value text updates while dragging), live-region behavior of the cart badge/toasts, alt text on product/gallery images, `aria-pressed` on toggles.
4. Forms: contact form validation states (empty, invalid email, success path short of sending); focus lands on the first error.
5. Reduced motion: set BEFORE load and TOGGLED mid-session — all canvases freeze (BG, orbs), pinned scenes show completed states, b36 stops breathing, hero video behavior sane. Then reduced-motion + stills + glass lite + min COMBINED, both themes, screenshots.
6. Contrast spot-checks in STATES: hovered FAQ row, focused buy button, Added button, night chips — compute ratios for at least 10 state/theme combos.

## Phase E — performance under throttle (~1h)
1. Cold-load waterfall at Fast-3G + 6× CPU on `#/` and `#/panels`: first paint, LCP element+time, CLS, TBT, bytes before first paint. Compare against your v9 numbers and attribute any change to the shipped work (hero preload should show a large before-first-paint byte reduction).
2. Runtime: 60s scroll soak on home at 4× — long tasks, dropped-frame windows, memory at start/end. 10-minute idle soak — memory growth, rAF activity when idle and when tab-hidden.
3. Tier cost table refresh (full/lite/min/off × 4× CPU) and confirm the hierarchy plus governor behavior observed in Phase B.

## Standing laws (violations were real past bugs — obey in your method)
- Drive the live lab UI; variant-state files clobber seeded localStorage at boot; the clock override needs `{m, ts}`; theme-force via the slider, never the attribute.
- Un-hover before resting reads; scroll into view before hovering; let 240ms transitions settle; disable HTTP cache when verifying builds (stale `index.html` = phantom results).
- True device-metrics emulation for phone widths (Windows headless clamps windows ~512px).
- Canvas motion is not covered by CSS lint: check rad/s and flash Hz by measurement at SPD 16.

## Output
ONE markdown report: executive verdict (ship-readiness 1–10, deltas vs v9, three most valuable next actions), the Phase A regression table, findings ranked CRITICAL/HIGH/MEDIUM/LOW with exact reproduction (route/viewport/theme/variant/dials) and screenshot evidence, the new-viewport matrix results (pass/fail per viewport×route), the H8 CLS number, the machinery-attack outcomes (each attack: held / broke + how), the throttled performance comparison vs v9, and what you could NOT test with reasons. Evidence index. Short and honest beats long and padded.
