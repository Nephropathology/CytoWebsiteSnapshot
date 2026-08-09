import React, { useEffect, useRef, useState } from 'react';
import { useCircadian } from '../circadian.jsx';
import * as charts from '../cytocharts.js';

/* React wrapper around the pure-SVG chart functions. Re-renders on theme change
   (so colors follow day/night) and on opts change. The mount tile is opaque (.chart).
   Maurits pass 2026-07-22, item 17: also re-draws when the container's width
   bucket changes (80px steps), so the >=12px label floor (cytocharts fsizer)
   tracks the live width instead of the first paint only. */
export default function Chart({ kind, title, unit, opts, toggle }) {
  const ref = useRef(null);
  const { isDay } = useCircadian();
  const [wBucket, setWBucket] = useState(0);
  useEffect(() => {
    const elm = ref.current;
    if (!elm || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => setWBucket(Math.round(elm.getBoundingClientRect().width / 40));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(elm);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { if (ref.current && charts[kind]) charts[kind](ref.current, opts); }, [kind, isDay, opts, wBucket]);
  return (
    <div className="chart">
      <div className="ctitle"><b>{title}</b><span>{unit}</span></div>
      <div ref={ref} />
      {toggle}
    </div>
  );
}
