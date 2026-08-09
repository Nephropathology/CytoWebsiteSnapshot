# Mandate: CytoLED storefront SNAPSHOT worker (SNAP-CLAUDE)

You are a new worker spawned by Will Junior at 2026-08-09 20:58, at the request of the
web worker (who stays on the main build) while Maurits and Hylke work the website live.
Your workspace is THIS folder: `C:\Users\mclgm\Documents\WebsiteForSnapshotHost`.

## The one-paragraph mission

Produce a hostable SNAPSHOT of the CytoLED storefront: one chosen variant per element
per page, baked in as constants, with every unchosen variant and the entire
variant-selector UI removed, so the hosted artifact is small and shows exactly what
Maurits intends. This is explicitly a THROWAWAY, not the final website. The main build
(`WJRDirectedWebsite/variant-a-text-2026-07-29`) keeps the full variant lab and stays
the source of truth. Divergence from the main build is acceptable here; the strip does
not need to be reusable or elegant.

## FIRST ACTION, before anything else

`git init` in this folder and make one baseline commit of everything. There is NO git
history here and you are about to delete most of a 22,904-line stylesheet. No baseline
commit = no undo. Note `.gitignore` blankets `_*.mjs`, so probe scripts need
`git add -f`.

## Why this exists

The build carries a variant lab: 82 background variants (~71 draw functions in
`src/components/BgField.jsx`, 4,810 lines) plus ~200 CSS skins in `src/index.scss`
(22,904 lines → a 1,255.91 kB stylesheet on the critical path with 2.97-6.47% coverage
per route). The snapshot exists to shed that dead weight.

## State of this folder (already done by the web worker — do not redo)

- Full copy of the build: 39,913 files, 690 MB, 0 failures, `.git` excluded, verified.
- `variant-state/` (20 JSON files) added — the app fetches `/variant-state/*.json`
  from server root at boot; without it there are no picks.
- `serve_lan.py` + `serve_probe_8146.py` added; they root-resolve from their own
  location, so this folder is self-sufficient.

## Your job, strictly in this order

1. **Run it.** Get the site serving from this folder and confirm it renders.
2. **Agree the variants with Maurits, page by page.** This is a live conversation, not
   a lookup. He picks a background per page plus that background's slider positions
   (int, spd, den, scl, hue, glo, center, lumen, coverage, posX, posY). NOTHING is
   deleted until he has confirmed the picks. He is on the call with Hylke right now.
3. **Only after sign-off:** remove every unchosen variant — CSS skins AND JS draw
   functions — plus the variant selector menu and the `/lab` route.

## Hard requirements

- **Day/night runs on real time of day** with the genuine sunrise/sunset switch. Never
  bake a frozen day or night state. Circadian overrides are browser-local review state
  only, never a shipped default.
- **Picks baked as constants; remove the variant-state boot fetch.** Shipping the JSON
  fetch is fragile; deleting the files without removing the fetch breaks the demo.
- **Motion safety gate, measured not eyeballed:** angular velocity <= ~0.2 rad/s, no
  luminance flash above ~3 Hz, `prefers-reduced-motion` freezes motion. This is
  photosensitive-seizure safety and non-negotiable.
- **Real assets and real data only.** Never fabricate a chart number or substitute a
  hand-drawn logo.

## Known traps (each cost hours when met cold)

- `DRAW[drawKey]` is dynamic dispatch into one object literal — Rollup cannot
  tree-shake it. Shrinking requires REAL SOURCE DELETION of draw functions; a filtered
  list or build flag shrinks nothing.
- The site URL here is `/dist/index.html`, NOT `/variant-a-text-2026-07-29/dist/index.html`.
  Every `scripts/_verify-*.mjs` probe hardcodes the old path and the pre-commit hook
  runs them — fix those base URLs early or every commit blocks on unrelated failures.
- **Port collision:** the web worker currently runs the probe server on 8146 and LAN
  server on 8155 against the OLD folder. `serve_probe_8146.py` sets
  `allow_reuse_address = False` deliberately, so your copy will refuse to start rather
  than split-brain. Use DIFFERENT ports (suggest 8246 probe / 8255 LAN) and update your
  probe URLs, or coordinate with the web worker to hand the ports over.
- On Windows, prefix Python tooling with `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` or it
  crashes printing unicode.

## Open decision — put it to Maurits during step 2, do not decide yourself

`src/autotier.js` silently demotes background quality, glass, and video on devices
reporting <=4GB RAM or <=4 cores; on a hosted demo some viewers would not see what
Maurits chose (video becomes a still). The web worker recommends pinning tiers to the
chosen values and removing auto-demotion so everyone sees the same thing. Maurits has
not ruled. Ask him once, apply his ruling.

## Out of scope

v12 layout defects (chart axis collisions, spectrum label crowding, short-landscape
overlap), design changes, new variants, performance work beyond what falls out of the
strip. Those stay with the web worker in the main build.

## Coordination

The web worker on `variant-a-text-2026-07-29` has the measurements and history — ask it
questions via Maurits or a note in this file rather than rediscovering. Report progress
to Maurits in your window; he is watching. Do not start the strip (step 3) tonight
unless he explicitly signs off the picks.
