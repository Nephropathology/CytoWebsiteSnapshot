# CytoLED TEXT audit v1 — 2026-07-29

You are auditing the COPY of the CytoLED storefront (React + IBM Carbon). Serve `variant-a-text-2026-07-29/dist/` (fallback: `variant-a-responsive-2026-07-22/dist/`) over local HTTP from the PROJECT ROOT.

**Scope law — read first.** This is a text AUDIT, not a rewrite pass. SEO/keyword optimization is explicitly OUT OF SCOPE: the owner has gated all copy optimization on a pending keyword-research pipeline. Your job is to find DEFECTS in the existing text and verify its CLAIMS. Propose a fix per finding, but flag any fix that changes meaning or marketing posture as `OWNER-DECISION` instead of prescribing it.

Budget ~2 hours: ~45 min reading every route end-to-end, ~40 min claim verification + state-dependent copy, ~35 min writing findings.

## What to audit

### 1. Placeholders, template leaks and broken text (CRITICAL class)
- Literal placeholders anywhere: at least one is KNOWN LIVE — the FAQ contains "Does red light therapy work for [X condition]?" Find every `[...]`, `{...}`, `TODO`, `TBD`, `lorem`, `XXX`, empty headings, and unfilled template slots across all routes, both themes, including accordion bodies, alt text, aria-labels, tooltips, form validation messages, cart/checkout microcopy, 404/empty states, and the footer/legal pages.
- Mojibake and encoding damage (Â, â€™, stray Ã, doubled diacritics), smart-quote/apostrophe inconsistency, double spaces, em-dash usage consistency.
- Truncated or clipped copy at any of: 320×568, 390×844, 768×1024, 1536×864 (both themes). Orphaned single words on their own line in display headings.

### 2. Truth-law verification (the brand's core promise: measured, honest)
For EVERY quantitative claim on the site, check internal consistency and cite where it appears:
- Wavelengths (660/850/480/580/610–630 nm), 1/e depths (1.5 mm / 2.4 mm / 3.5 mm window), irradiance figures and mW/cm² ranges, LED counts and wattages per model (Zero 35/43W … Pentaplex 350/506W), prices (€299–€1,699, glasses €85, bundles), percentages in the depth scene (51%/66%/26%/43%), the ~9,000 studies figure, instrument names (Hopoocolor OHSP-350F, Sanwa LP1), citations (Finlayson et al. 2022, Bailes & Lucas 2013).
- The SAME fact stated in two places must match exactly (the ~9,000/480/580 stat trio appears on at least home AND science hub — diff every duplicated block word-by-word).
- Any claim that reads as a medical/health promise rather than a mechanism description: list separately as `OWNER-DECISION` (regulatory posture is the owner's call). Do NOT rewrite them yourself.
- Units and formatting: nm/mm/W/mW·cm⁻² styling consistency, thousand separators, € placement, time formats (24h everywhere?).

### 3. Voice and terminology consistency (report, don't re-style)
- Established voice: plain sentence-case headings ("FAQ", "Reviews"), instrument register, no hype adjectives. Flag copy that breaks register (marketing superlatives, exclamation marks, inconsistent capitalization of product names: CytoLED One Plus / CytoSleep / Duplex / Triplex / Pentaplex).
- Terminology drift: "red light therapy" vs "photobiomodulation" vs "PBM"; "panels" vs "heads" vs "devices"; "glasses" vs "CytoSleep"; day/night vs sun/moon line. One term per concept per context — map the drift, recommend the canonical term, mark adoption `OWNER-DECISION`.
- Buttons/microcopy: every CTA should say exactly what happens ("Add to cart" → cart opens). Flag vague or mismatched control labels, and any label that differs for the same action in two places.

### 4. State-dependent and generated text
- The dial/clock readouts, the depth-scene chips (mm values, "37% left"), the cart totals (quantity math shown, e.g. 2×€549=€1,098), Added-state button labels, empty-cart copy, form errors, the contact mailto hand-off copy. Drive the states; read the text IN the state.
- aria-labels and alt text: present, accurate, non-duplicated ("image 1 of 5" style counters correct), no alt text that lies about the image.
- Per-route `<title>` and meta descriptions (22 routes): present, unique, accurate to the page, sane lengths. Report factual mismatches only; do not optimize phrasing.

### 5. Structure and duplication
- Verbatim-duplicated paragraphs/blocks across routes (beyond the known stat trio) — list every instance pair; recommend which single location owns the fact (`OWNER-DECISION` for removals).
- Heading hierarchy sanity per route (no h1→h3 jumps, one h1 per route), list/label parallelism (mixed sentence/fragment bullets in the same list).
- Reading flow: any section whose copy assumes context the visitor hasn't seen yet on that route.

### 6. Language hygiene
- Spelling/grammar in English throughout (the site ships EN; note any stray Dutch or other-language fragments outside the language switch).
- The language switch itself: what does it promise, and is the promise honest for every route it appears on?

## Method
- Read EVERY route top-to-bottom in day theme at 1536×864, then re-check state-dependent text at 390×844 and in night theme. Routes: `#/`, `#/panels`, `#/glasses`, `#/science` + every article, `#/about`, `#/faq`, `#/contact`, `#/policy/*`, the cart drawer, and the 404 path.
- Quote every finding EXACTLY (copy the string), with route + section + theme/state + viewport if relevant.
- Severity: CRITICAL (placeholder/false fact/broken claim), HIGH (contradiction between pages, truth-law risk, broken state copy), MEDIUM (voice/terminology drift, duplication), LOW (typography/punctuation polish).
- Verification-first: if you suspect a factual inconsistency, show both quoted values side by side.

## Output
Single markdown report: executive summary (counts by severity + the 5 worst quotes), findings table (severity / route / exact quote / issue / proposed fix or `OWNER-DECISION`), the duplication map, the terminology-drift map, and a short list of anything not covered with reasons. Plain quotes, no paraphrase. A short honest report beats a padded one.
