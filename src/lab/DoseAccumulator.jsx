import React from 'react';
import { IRRADIANCE } from '../realdata.js';
import './DoseAccumulator.scss';

/* DoseAccumulator, lab mechanic (overnight 2026-07-07).
   REFERENT: a real panel session. Time under light becomes energy on skin:
   dose (J/cm2) = measured irradiance (mW/cm2) x seconds / 1000. The irradiance
   is the REAL One Plus row at 30 cm, dimmer 100%, from realdata.js IRRADIANCE
   (Sanwa LP1 measurements): 660 nm 27.20, 850 nm 21.59, mix 34.98 mW/cm2.
   progress 0..1 maps linearly to minutes 0..20 under light. The 30 J/cm2
   reference line is the whole-body study dose quoted verbatim in our own
   dosing guide (src/content/at-home-versus-research-dosing.json: "30 J/cm2
   total energy density ... achievable through a ... 20-minute session at
   25 mW/cm2", Hamblin). Nothing else is invented.
   Pure in progress: no clocks, no rAF, no CSS animation, no transitions. */

const DIST_CM = 30;
const SESSION_S = 20 * 60; // progress 1 = 20 minutes under light

// Real measured row: [distance_cm, 660, 850, mix] in mW/cm2 (Sanwa LP1)
const ROW = IRRADIANCE.models['one-plus'].dimmer['100'].find((r) => r[0] === DIST_CM);
const [, MW660, MW850, MWMIX] = ROW;

const FULL_J = (MWMIX * SESSION_S) / 1000; // 41.976 J/cm2 = column top
const REF_J = 30; // whole-body study dose, cited in our dosing guide
const TICKS = [10, 20, 40]; // J/cm2 graduations (30 is the labelled reference line)
// #27: total energy delivered = dose (J/cm2) x treated area. Estimate the area as
// the One Plus panel face 33.5 x 22 cm (~737 cm2) - a defensible close-range figure.
const AREA_CM2 = Math.round(33.5 * 22);

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const pad2 = (n) => String(n).padStart(2, '0');

export const meta = {
  name: 'DoseAccumulator',
  referent:
    'A real panel session: time under light accumulating as energy on skin. J/cm2 = the measured One Plus irradiance at 30 cm (Sanwa LP1, dimmer 100%: 34.98 mW/cm2 mix) x elapsed seconds, progress 0 to 1 = minutes 0 to 20. The 30 J/cm2 line is the whole-body study dose quoted in our dosing guide.',
  selfAssessment:
    'Builds clean and is a pure function of progress; every numeral derives from the measured 30 cm row (full session = 41.98 J/cm2, the 30 J/cm2 line crossed at 14:18). Caught and fixed one layout bug myself (the study-dose label was clipped by the column overflow; it now has its own lane) but I have NOT seen it rendered: remaining doubts are the 40 tick label sitting 95% up (tight to the column top) and whether the bare 10/20/40 scale reads instantly as J/cm2.',
};

export default function DoseAccumulator({ progress = 0 }) {
  const p = clamp01(progress);
  const sec = Math.round(p * SESSION_S);
  const elapsed = `${pad2(Math.floor(sec / 60))}:${pad2(sec % 60)}`;
  const seconds = p * SESSION_S;
  const dose = (MWMIX * seconds) / 1000; // J/cm2, session setting (660 + 850)
  const d660 = (MW660 * seconds) / 1000; // J/cm2 if run on 660 nm only
  const d850 = (MW850 * seconds) / 1000; // J/cm2 if run on 850 nm only
  const fillPct = (dose / FULL_J) * 100; // linear in p, scale is real
  const refPct = (REF_J / FULL_J) * 100; // 71.47% up the column
  const refHit = dose >= REF_J;

  const rows = [
    ['660 + 850 · session', MWMIX, dose],
    ['660 nm only', MW660, d660],
    ['850 nm only', MW850, d850],
  ];

  return (
    <div className="doseacc">
      <div
        className="doseacc-meter"
        role="img"
        aria-label={`Session dose meter: ${dose.toFixed(1)} joules per square centimetre after ${elapsed} of a 20 minute session at ${DIST_CM} centimetres.`}
      >
        <div className="doseacc-scale" aria-hidden="true">
          {TICKS.map((t) => (
            <span key={t} className="tnum" style={{ insetBlockEnd: `${(t / FULL_J) * 100}%` }}>{t}</span>
          ))}
        </div>
        <div className="doseacc-col" aria-hidden="true">
          <div className="doseacc-fill" style={{ blockSize: `${fillPct}%` }} />
          {TICKS.map((t) => (
            <i key={t} className="doseacc-tick" style={{ insetBlockEnd: `${(t / FULL_J) * 100}%` }} />
          ))}
          <div className={`doseacc-ref${refHit ? ' is-hit' : ''}`} style={{ insetBlockEnd: `${refPct}%` }} />
        </div>
        <div className="doseacc-reflane" aria-hidden="true">
          <span className={`doseacc-ref-lab${refHit ? ' is-hit' : ''}`} style={{ insetBlockEnd: `${refPct}%` }}>
            30 J/cm² · study dose
          </span>
        </div>
      </div>
      <div className="doseacc-read">
        <p className="doseacc-eyebrow">Session dose · One Plus · dimmer 100% · {DIST_CM} cm</p>
        <p className="doseacc-big tnum">
          {dose.toFixed(2)}<em>J/cm²</em>
        </p>
        <p className="doseacc-total tnum">
          ≈ {((dose * AREA_CM2) / 1000).toFixed(1)}<em>kJ total</em>
          <span> over the panel's 33.5 × 22 cm face (~{AREA_CM2} cm²)</span>
        </p>
        <p className="doseacc-time tnum">
          {elapsed}<span> / 20:00 under light</span>
        </p>
        <div className="doseacc-rows">
          {rows.map(([label, mw, j]) => (
            <React.Fragment key={label}>
              <span className="doseacc-lab">{label}</span>
              <span className="doseacc-val tnum">{mw.toFixed(2)} mW/cm²</span>
              <span className="doseacc-val doseacc-j tnum">{j.toFixed(2)} J/cm²</span>
            </React.Fragment>
          ))}
        </div>
        <p className="doseacc-src">
          Irradiance measured on a Sanwa LP1 at {DIST_CM} cm. Dose = irradiance x time; the 30 J/cm² line is the whole-body study dose from our dosing guide.
        </p>
      </div>
    </div>
  );
}
