import React, { useEffect, useRef, useState } from 'react';

/* Animation LAB (curation gallery, overnight 2026-07-07). Every candidate motion
   mechanic lives in src/lab/<Name>.jsx and is auto-discovered here via
   import.meta.glob. Contract per module:
     - default export: React component taking { progress } (0-1), pure in progress
     - export const meta = { name, referent, selfAssessment }
   The Lab owns time: a scrub range drives progress by hand; an OPTIONAL auto-scrub
   ping-pongs progress at 0.05/s via requestAnimationFrame (a full 0-1 sweep takes
   20 s, far under every motion cap). Auto-scrub defaults OFF for everyone, which
   also satisfies prefers-reduced-motion; it stays available as an explicit opt-in. */

const modules = import.meta.glob('../lab/*.jsx', { eager: true });

const AUTO_RATE = 0.05; // progress units per second, ping-pong

function LabStation({ meta, Comp }) {
  const [progress, setProgress] = useState(0);
  const [auto, setAuto] = useState(false); // OFF by default (reduced-motion safe)
  const dirRef = useRef(1);
  const lastRef = useRef(0);

  useEffect(() => {
    if (!auto) return undefined;
    let raf = 0;
    lastRef.current = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.1, (now - lastRef.current) / 1000);
      lastRef.current = now;
      setProgress((p) => {
        let next = p + dirRef.current * AUTO_RATE * dt;
        if (next >= 1) { next = 1; dirRef.current = -1; }
        else if (next <= 0) { next = 0; dirRef.current = 1; }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [auto]);

  return (
    <section className="lab-station">
      <header className="lab-station-head">
        <h2 className="lab-station-name">{meta.name}</h2>
        <p className="lab-station-referent"><span className="lab-k">Referent</span> {meta.referent}</p>
        <p className="lab-station-assess"><span className="lab-k">Self-assessment</span> {meta.selfAssessment}</p>
      </header>
      <div className="lab-stage" aria-label={`Stage: ${meta.name}`}>
        <Comp progress={progress} />
      </div>
      <div className="lab-controls">
        <input
          className="lab-range"
          type="range"
          min="0"
          max="1"
          step="0.001"
          value={progress}
          aria-label={`Scrub progress for ${meta.name}`}
          onChange={(e) => { setAuto(false); setProgress(+e.target.value); }}
        />
        <output className="lab-readout tnum" aria-live="off">{progress.toFixed(3)}</output>
        <button
          type="button"
          className={'lab-auto' + (auto ? ' is-on' : '')}
          aria-pressed={auto}
          onClick={() => setAuto((a) => !a)}
        >
          Auto
        </button>
      </div>
    </section>
  );
}

export default function Lab() {
  const mechanics = Object.entries(modules)
    .map(([path, mod]) => ({
      path,
      Comp: mod.default,
      meta: {
        name: mod.meta?.name || path.replace(/^.*\//, ''),
        referent: mod.meta?.referent || '(no referent declared)',
        selfAssessment: mod.meta?.selfAssessment || '(no self-assessment declared)',
      },
    }))
    .filter((m) => typeof m.Comp === 'function')
    .sort((a, b) => a.meta.name.localeCompare(b.meta.name));

  return (
    <div className="lab">
      <section className="section no-rule">
        <div className="wrap">
          <p className="eyebrow">Internal</p>
          <h1>Animation lab</h1>
          <p className="lead lab-intro">
            Curation bench for motion mechanics. Each station states its real
            referent and an honest self-assessment, then exposes the mechanic as
            a pure function of progress: scrub it by hand, or opt in to a slow
            auto sweep (0.05 per second, ping-pong). Nothing here ships until it
            survives this bench.
          </p>
          <p className="lab-count tnum">{mechanics.length} mechanic{mechanics.length === 1 ? '' : 's'} on the bench</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          {mechanics.map((m) => <LabStation key={m.path} meta={m.meta} Comp={m.Comp} />)}
        </div>
      </section>
    </div>
  );
}
