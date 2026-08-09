import React from 'react';

/* 2026-07-19 (Maurits): ONE site-wide ambient light field, replacing the
   patchwork of per-section washes that some sections had and some didn't.
   A fixed, viewport-attached layer of soft glow regions - orange by day,
   purple at night, intensity riding --amb - which is seamless BY CONSTRUCTION
   because it never scrolls with the content, so there is no section boundary
   for it to cut off at. Pure CSS (index.scss .ambient-glow); a very slow
   breathing animation gives it life, reduced-motion freezes it. */
export default function AmbientGlow() {
  return <div className="ambient-glow" aria-hidden="true" />;
}
