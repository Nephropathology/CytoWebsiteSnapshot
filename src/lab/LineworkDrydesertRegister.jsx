import React, { useMemo } from 'react';
import './LineworkDrydesertRegister.scss';
import { IRRADIANCE } from '../realdata.js';

/* LAB CONTRACT (src/pages/Lab.jsx): default export is a PURE function of
   { progress } (0..1); no internal clocks, no rAF, no CSS animation.

   MECHANIC (rebuilt from scroll-anim-gallery linework-drydesert-register.html):
   a chart-recorder ledger. One register row per measured distance; a recorder
   pen (a 1px orange plumb line) descends the ledger with progress, and each
   row it strikes draws its register line, crop marks, an irradiance bar and
   its value stamp. The translucent band behind the bars is the 10-50 mW/cm2
   research dose window (DOSING, Heiskanen).

   Brief 10: the register FOLLOWS THE SELECTED PANEL and wavelength. Props:
   modelId (any IRRADIANCE model) + wave ('660' | '850' | 'mix'). The Zero is
   measured as a single combined column, so it always renders that column
   (matching the product, which has no wavelength selector). Every bar remains
   a REAL Sanwa LP1 reading; no fits, no extrapolation.

   DATA INTEGRITY: the demo fabricated 8 of its 10 rows from a fitted
   inverse-square curve anchored to two real points. This rebuild uses ONLY the
   15 REAL rows per model from IRRADIANCE in realdata.js. Rendered as an HTML
   grid (not scaled SVG) so the 15 row labels stay at readable pixel sizes. */

const TICKS = [0, 10, 25, 50]; // value axis, mW/cm2
const BAND = [10, 50]; // research dose window (DOSING, Heiskanen)

/* bar hue follows the wavelength: 660 nm is the literal orange-red the diode
   shows; 850 nm is near-infrared (invisible), drawn as the deep ember red of
   a barely-glowing NIR die; the mix sits between. Same hue day and night (the
   light itself does not change hue at night). */
const WAVES = {
  660: { col: 1, label: '660 nm', bar: '#ff6a2c' },
  850: { col: 2, label: '850 nm', bar: '#b03a24' },
  mix: { col: 3, label: '660 + 850 nm', bar: '#e0552d' },
};

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const s3 = (t) => t * t * (3 - 2 * t);
const fmt = (e) => e.toFixed(e < 10 ? 2 : 1);

export const meta = {
  name: 'LineworkDrydesertRegister',
  referent:
    'The measured irradiance falloff of the SELECTED panel as a chart-recorder ledger: all 15 REAL Sanwa LP1 rows (1 to 200 cm) for that model and the chosen wavelength column (660 / 850 / combined) from IRRADIANCE in realdata.js, struck row by row by a descending pen, with the 10-50 mW/cm2 research dose window from DOSING (Heiskanen) as the register band. The source demo faked 8 of 10 rows with a fitted inverse-square curve; here every bar is a real reading, no fit, no extrapolation.',
  selfAssessment:
    'Pure in progress (pen position, per-row draw-on, bars and stamps are all closed-form in p; draw-on is width and opacity only) and strictly real data; model/wave only reselect which real column renders. Honest doubts: it shares its dataset with IrradianceField, a different mechanic (discrete ledger strike versus continuous probe) but the same referent, so the bench may only want one of the two; and 15 rows inside the 20 rem stage leaves about 13 px per row, putting the 10 px stamps at the edge of comfortable legibility. Judged by construction, not screenshot.',
};

export default function LineworkDrydesertRegister({ progress = 0, modelId = 'one-plus', wave = '660' }) {
  const p = clamp01(Number(progress) || 0);

  const { rows: ROWS, emax, name, waveLabel, barColor, combined } = useMemo(() => {
    const md = IRRADIANCE.models[modelId] || IRRADIANCE.models['one-plus'];
    const raw = md.dimmer ? md.dimmer['100'] : md.rows;
    const w = WAVES[wave] || WAVES[660];
    const col = md.combined ? 1 : w.col;
    const rows = raw.map((r) => ({ d: r[0], e: r[col] }));
    // scale to the dataset, but never let the 50 mW/cm2 band edge overflow the track
    const emax2 = Math.max(...rows.map((r) => r.e), BAND[1] * 1.04);
    return {
      rows,
      emax: emax2,
      name: md.title,
      waveLabel: md.combined ? '660 + 850 nm' : w.label,
      barColor: md.combined ? WAVES.mix.bar : w.bar,
      combined: !!md.combined,
    };
  }, [modelId, wave]);

  const NROW = ROWS.length;
  const LEAD = 1.15 / NROW; // pen lead-in window, in ledger-height fractions
  const pct = (v) => `${((v / emax) * 100).toFixed(2)}%`;

  const t = s3(clamp01((p - 0.06) / 0.9));
  const pen = -0.06 + t * 1.16; // pen position in ledger-height fractions

  let activeIdx = 0;
  const rows = ROWS.map((r, i) => {
    const yf = (i + 0.5) / NROW;
    const rp = clamp01((pen - (yf - LEAD)) / LEAD); // 0 before the pen, 1 after
    if (pen >= yf - LEAD * 0.5) activeIdx = i;
    return { ...r, rp };
  });
  const active = ROWS[activeIdx];

  return (
    <div
      className="ddr"
      style={{ '--ddr-bar': barColor }}
      role="img"
      aria-label={`Measured ${name} ${waveLabel} irradiance register: the pen has reached ${active.d} centimetres, reading ${fmt(active.e)} milliwatts per square centimetre`}
    >
      <header className="ddr-cap" aria-hidden="true">
        <span className="ddr-cap-name">
          Irradiance register &middot; {name} &middot; {waveLabel}{modelId === 'one-plus' && !combined ? ' · 100%' : ''}
        </span>
        <span className="ddr-cap-read">
          pen at <b>{active.d} cm</b> &rarr; <b>{fmt(active.e)}</b> mW/cm&sup2;
        </span>
      </header>

      <div
        className="ddr-ledger"
        style={{ gridTemplateRows: `repeat(${NROW}, 1fr)` }}
        aria-hidden="true"
      >
        {/* dose band + value ticks, behind the rows, track column only */}
        <div className="ddr-band-lane">
          <span
            className="ddr-band"
            style={{
              insetInlineStart: pct(BAND[0]),
              inlineSize: `${(((BAND[1] - BAND[0]) / emax) * 100).toFixed(2)}%`,
            }}
          />
          {TICKS.map((v) => (
            <span key={v} className="ddr-vtick" style={{ insetInlineStart: pct(v) }} />
          ))}
        </div>

        {rows.map((r, i) => {
          // #16: the orange strike-flash - a bright pulse as the pen strikes each
          // row (peaks just after contact at rp 0.3, settles by rp 0.6). Pure in
          // progress: a bump in row-progress rp, so every still is coherent.
          // Centre == half-width so flash(0) is EXACTLY 0: unstruck rows carry no
          // residual glow, and the label/value tint blends continuously via
          // color-mix on --flash (no binary colour flip mid-scrub).
          const flash = Math.max(0, 1 - Math.abs(r.rp - 0.3) / 0.3);
          return (
            <React.Fragment key={r.d}>
              <span className="ddr-dist" style={{ gridRow: i + 1, '--flash': flash.toFixed(3) }}>
                {r.d} cm
              </span>
              <span className="ddr-track" style={{ gridRow: i + 1 }}>
                <span className="ddr-base" style={{ inlineSize: `${(r.rp * 100).toFixed(1)}%` }} />
                <span className="ddr-crop ddr-crop-l" style={{ opacity: r.rp.toFixed(2) }} />
                <span className="ddr-crop ddr-crop-r" style={{ opacity: r.rp.toFixed(2) }} />
                <span
                  className="ddr-bar"
                  style={{
                    inlineSize: `${((r.e / emax) * 100 * s3(r.rp)).toFixed(2)}%`,
                    filter: `brightness(${(1 + flash * 0.6).toFixed(2)}) saturate(${(1 + flash * 0.45).toFixed(2)})`,
                    boxShadow: flash > 0.02 ? `0 0 ${(flash * 10).toFixed(1)}px rgba(255, 138, 60, ${(flash * 0.85).toFixed(2)})` : 'none',
                  }}
                />
              </span>
              <span className="ddr-val" style={{ gridRow: i + 1, opacity: r.rp.toFixed(2), '--flash': flash.toFixed(3) }}>
                {fmt(r.e)}
              </span>
            </React.Fragment>
          );
        })}

        {/* the recorder pen, full ledger width, above the rows */}
        <div className="ddr-pen-lane">
          {pen >= 0 && pen <= 1 ? (
            <span className="ddr-pen" style={{ insetBlockStart: `${(pen * 100).toFixed(2)}%` }} />
          ) : null}
        </div>
      </div>

      <footer className="ddr-foot" aria-hidden="true">
        <span className="ddr-scale">
          {TICKS.map((v) => (
            <span key={v} className="ddr-ticklbl" style={{ insetInlineStart: pct(v) }}>
              {v}
            </span>
          ))}
          <span
            className="ddr-bandlbl"
            style={{ insetInlineStart: pct((BAND[0] + BAND[1]) / 2) }}
          >
            10-50 research band
          </span>
        </span>
        <span className="ddr-src">Sanwa LP1 &middot; 15/15 rows measured &middot; mW/cm&sup2;</span>
      </footer>
    </div>
  );
}
