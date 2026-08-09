import React from 'react';
import './PenetrationDepth.scss';

/* LAB MECHANIC (2026-07-07): PENETRATION DEPTH.
   A clean, flat-banded tissue cross-section (z=0 schematic, no photoreal gore).
   Two beams draw DOWNWARD as progress advances and stop at literature-consistent
   RELATIVE depths: 660 nm visible red is absorbed nearer the surface, 850 nm
   near-infrared scatters less and reaches deeper. Depths are illustrative and
   relative (NOT to scale, no invented cm numbers). The only load-bearing,
   real claim encoded here is the ORDERING: 850 nm penetrates deeper than 660 nm.

   Contract: pure function of `progress` (0..1). No clocks, no rAF, no CSS
   transitions on the beams; the Lab owns time. Renders a coherent static frame
   at ANY progress. 660 nm is drawn in brand orange (a schematic stand-in for
   visible red); 850 nm in brand purple (a schematic stand-in for invisible NIR).
   Both hues are fixed wavelength identities, not day/night accents. */

export const meta = {
  name: 'Penetration depth',
  referent:
    'Optical penetration of 660 nm visible red versus 850 nm near-infrared into layered skin tissue: the longer wavelength scatters less and reaches deeper, so one panel delivers a surface dose and a deeper dose at once. Depths are illustrative and relative, not to scale.',
  selfAssessment:
    'Reads as a clean schematic instrument: two draw-on beam lines (no glows) extend down flat tissue bands and stop at honestly-labelled relative depths, 660 shallow (into dermis) and 850 deep (into subcutis). The 850 > 660 ordering is the only real, load-bearing claim; the exact depth ratio is illustrative and I am NOT claiming measured numbers. Verified: build passes and check:copy / check:motion / stylelint all come back clean, and the geometry math fits (260px tissue inside the ~288px usable 20 rem stage, beam tags clear the top by a few px, held in by overflow:hidden). Still untested in a live shot (verify agent will shoot it); my honest residual doubt is whether the 3px purple 850 line reads with enough contrast on the near-black deep band, and whether the top beam-tag clearance is tight enough to look cramped rather than composed.',
};

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
// biological ease (smoothstep): no snap in, no snap out
const smooth = (t) => t * t * (3 - 2 * t);

// final RELATIVE depths as a percent of the tissue block (illustrative, not to scale)
const RED_MAX = 36; // 660 nm: through epidermis into upper dermis
const NIR_MAX = 84; // 850 nm: deeper, into the subcutis

export default function PenetrationDepth({ progress = 0 }) {
  const p = clamp01(progress);
  // red leads slightly and settles by ~0.6; NIR starts a touch later and reaches full at 1
  const redDepth = smooth(clamp01(p / 0.6)) * RED_MAX;
  const nirDepth = smooth(clamp01((p - 0.1) / 0.9)) * NIR_MAX;

  const beams = [
    { key: 'red', tag: '660 nm', depth: redDepth, cls: 'pen-beam--red', x: '34%' },
    { key: 'nir', tag: '850 nm', depth: nirDepth, cls: 'pen-beam--nir', x: '66%' },
  ];

  return (
    <div
      className="pen"
      role="img"
      aria-label="Tissue cross-section schematic: 660 nm visible red is absorbed nearer the surface while 850 nm near-infrared reaches deeper. Relative depths, not to scale."
    >
      <div className="pen-axis" aria-hidden="true">
        <span className="pen-axis-cap pen-axis-cap--top">surface</span>
        <span className="pen-axis-rule" />
        <span className="pen-axis-cap pen-axis-cap--bottom">deeper</span>
      </div>

      <div className="pen-tissue" aria-hidden="true">
        <div className="pen-band pen-band--epi"><span className="pen-band-name">epidermis</span></div>
        <div className="pen-band pen-band--derm"><span className="pen-band-name">dermis</span></div>
        <div className="pen-band pen-band--sub"><span className="pen-band-name">deeper tissue</span></div>
        <span className="pen-surface" />

        {beams.map((b) => (
          <div key={b.key} className={`pen-beam ${b.cls}`} style={{ insetInlineStart: b.x }}>
            <span className="pen-beam-tag">{b.tag}</span>
            <span className="pen-beam-line" style={{ blockSize: `${b.depth}%` }}>
              <span className="pen-beam-tip" />
            </span>
          </div>
        ))}
      </div>

      <div className="pen-legend" aria-hidden="true">
        <p className="pen-legend-row">
          <span className="pen-sw pen-sw--red" />660 nm, visible red, absorbed nearer the surface
        </p>
        <p className="pen-legend-row">
          <span className="pen-sw pen-sw--nir" />850 nm, near-infrared, reaches deeper
        </p>
        <p className="pen-note">Illustrative relative depth, not to scale.</p>
      </div>
    </div>
  );
}
