# CytoLED VERIFICATION AUDIT v6.5 — 2026-07-27 (scoped: verify the v6 implementation + close v6 debt. NO variant rankings — the variant set is unchanged and a human pass is pending.)

You are re-auditing the SAME build one implementation round after your v6 report. Commit `a5a63c4` implemented your engineering findings. This session has three jobs, in priority order: **(1) independently verify each implementation claim below (assume nothing — measure); (2) re-run the Part-A rows that FAILED or were NOT COVERED in v6; (3) close as much v6 continuation debt as fits.** Time-boxes and the continuation manifest protocol from v6 apply. All Law Zero rules, harness knowledge, and known-accepted items from the v6 prompt carry over verbatim.

- Site: `http://127.0.0.1:8146/variant-a-responsive-2026-07-22/dist/index.html` (or :8155)
- Output: `cytoled-verify-v6.5-2026-07-27/REPORT.md` + evidence dirs.

## Part 1 — Implementation verification (time-box 35 min; each claim gets CONFIRMED / REFUTED / PARTIAL with numbers)

1. **Transfer diet**: v6 measured Science at ~25.2 MB. Claim: now ~3.1 MB; the article `what-is-red-light-therapy` ~2.4 MB. Measure full network totals on those two routes plus home and one interview. Also verify the swapped stills are REAL derivatives of the same photographs (spot-compare 3 `.web.jpg` files against their originals visually) and that no route still fetches a >1 MB still.
2. **Code splitting**: claim: entry ≈ index 264 KB + vendor 164 KB + carbon 94 KB; ContentPage (~261 KB) and Lab (~264 KB) chunks load ONLY when their routes are visited. Verify via the network log: which JS files load on home, and that navigating to an article / `#/lab` triggers the lazy chunk. Confirm navigation to lazy routes renders correctly with no console errors and no visible loading flash regression.
3. **Route metadata**: claim: all 22 routes have unique `<title>`, description, og:title/description/type/image/url, twitter:card, canonical. Verify ALL 22 (this was your v6 FAIL row — make it a full matrix). Flag any route falling back to the base title, any og:image 404, any canonical mismatch.
4. **GLASS lite**: claim: zero elements with computed backdrop-filter under lite, sitewide. Re-run your A21 enumeration on THREE routes (home, science, glasses) including with the cart drawer open and a text-in orb preset active.
5. **B1 Added state**: claim: B1 now keeps its primary-token skin through Added (label + inner highlight carry the state). Re-run your A3 method on B1 both themes. The other 16 options must still hold too (regression check).
6. **Tier runtime numbers**: claim (measured via CDP TaskDuration): BG lite ≈ −22% main-thread, BG off ≈ −68%, GLASS lite ≈ main-thread-neutral, ORB ENGINE dom ≈ +47% MORE main-thread than gl (now labeled "Compat"). Reproduce with your own methodology on a heavy background (CB6 at density 4). You do NOT need to match the numbers exactly — confirm or refute the SIGNS and rough magnitudes.
7. **A17 boot clobber — resolve the dispute**. Three reproduction attempts on our side failed, including via your exact flow (slider→37, reload on :8155). Your v6 evidence file contains only `{before:37, after:20}`. Re-run WITH full method capture this time: exact steps, the localStorage value, the `--lab-cards-blur` computed value, and the slider value after reload + panel reopen, screenshots at each step. If it reproduces, we need your exact recipe; if it does not, mark your v5/v6 finding RETRACTED explicitly.
8. **Lighthouse delta**: re-run home + science, mobile + desktop (same LAB caveats as v6). Report v6 → v6.5 movement on Performance, LCP, transfer, unused-JS. Expect large movement on Science; explain any row that did NOT move.

## Part 2 — v6 Part-A debt (time-box 30 min; the rows that were FAIL or NOT COVERED)

Re-run rows: 1 (sticky/pinning WITH the html/body overflow + source-order assertion), 5 (spectrum captions through scroll states), 9 (reduced motion — try `--force-prefers-reduced-motion` again; if your bridge cannot, say exactly what launch control is missing), 10 (hue-link stale target — the private state is exposed as `window.__cytoHueTarget`; read it directly), 11 (HY6 wrap seam at speed 8), 12 (dead-dial matrices for the families you skipped: BUY/CART/HERO glow-depth-corner etc.), 13 (canvas motion law at speed 16 + flash >3 Hz), 15 (cart torture: qty 99→1, totals vs realdata.js, persistence across route/theme/reload, all four dismissal paths, focus restoration), 16 (orb shader seam orbits for o11/o16), 18 (contact form valid-submit branch: the honest mailto hand-off + copy button — no network send exists by design), 19 (VIDEO stills tab-visibility mutation), 20 (BG off rAF attribution — a patched requestAnimationFrame counter is acceptable).

## Part 3 — v6 continuation debt, as budget allows (time-box 25 min; explicit NOT COVERED for the rest)

Priority order: soak/leak (top-3 BGs, 3 min each: heap slope, listener counts across 30 route switches, frame decay) → Fast-3G cold loads (home + glasses; poster-before-video; layout stability) → multi-tab (theme override + cart in two tabs) → browser zoom 125/150/200 (if your bridge can; else NOT COVERED with the exact limitation) → forced-colors render (one route) → print (one route) → history chaos (12× back/forward) → fresh-context matrix (4 routes).

## Report format

1. Implementation verification table FIRST (claim / measured / verdict) — this is the headline.
2. Part-A row updates: the full 22-row table restated with old → new status.
3. Part 3 coverage + continuation manifest (mandatory).
4. Any NEW findings with severity/confidence/evidence (the build changed: JSON content refs, lazy loading, metadata injection, a pre-commit hook — look for side effects: broken images from the `.web.jpg` swap ANYWHERE, hydration/lazy-loading races, meta tags leaking between routes).
5. Updated dimension scores ONLY for: performance readiness, SEO/social readiness, technical robustness (state your v6 score, the new score, and what moved it).

No rankings, no recipes, no journey synthesis this round — that work is done and awaits the human pass.
