/* PROGRESSIVE ENHANCEMENT (Maurits ruling 2026-08-09, replacing the old
   auto-DEMOTION heuristic): every device starts at the baseline tiers in
   variantlab.js (lite background, solid surfaces, still video) and is
   UPGRADED to the chosen full experience when it proves capable.

   - Strong positive signals (memory + cores) upgrade instantly, before the
     heavy systems first paint - most desktops and recent phones never see
     the baseline at all.
   - Everything else gets a short measured rAF probe on the baseline; a
     sustained smooth cadence upgrades the visuals a moment later. Weak
     hardware simply keeps the baseline - nothing is ever silently taken
     away from a device that was already showing the full experience.
   - prefers-reduced-motion keeps video on stills (autoplaying clips are
     motion) and the background canvas renders its single static frame
     regardless of tier (handled in BgField).
   - Data-saver / 2g connections keep video on stills: the clips are
     multi-MB and "enhancement" must not eat a metered connection.

   The runtime render-cost governor in BgField stays: it reacts to MEASURED
   sustained jank on this session only - that is the honest floor under
   progressive enhancement, not a heuristic guess. */
import { writeLab, TARGET_TIERS } from './variantlab.js';

export function initProgressiveTier() {
  if (typeof window === 'undefined') return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mem = navigator.deviceMemory; /* undefined on FF/Safari = no signal */
  const cores = navigator.hardwareConcurrency || 0;
  const conn = navigator.connection || {};
  const slowNet = !!conn.saveData || ['slow-2g', '2g', '3g'].includes(conn.effectiveType);
  const videoTier = () => (reduced || slowNet ? 'still' : TARGET_TIERS.video);

  /* strong positive evidence: upgrade before first paint of the heavy systems */
  const strong = (mem ? mem >= 6 : cores >= 8) && cores >= 6;
  if (strong) {
    writeLab({ ...TARGET_TIERS, video: videoTier() });
    return;
  }

  /* unknown/modest hardware: prove capability with a measured cadence probe
     on the baseline, then enhance. ~1.2s of rAF sampling; sustained ~50fps
     (median gap under 22ms tolerates one dropped frame) upgrades. */
  const gaps = [];
  let lastT = 0;
  let raf = 0;
  const sample = (now) => {
    if (lastT) gaps.push(now - lastT);
    lastT = now;
    if (gaps.length < 60) { raf = requestAnimationFrame(sample); return; }
    const sorted = [...gaps].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    if (median <= 22) {
      writeLab({ ...TARGET_TIERS, video: videoTier() });
      console.info('[cyto] device proved capable (median frame gap ' + median.toFixed(1) + 'ms) - full experience enabled.');
    } else {
      console.info('[cyto] baseline experience kept for this device (median frame gap ' + median.toFixed(1) + 'ms).');
    }
  };
  /* wait for load so the probe measures steady-state, not startup jank */
  if (document.readyState === 'complete') raf = requestAnimationFrame(sample);
  else window.addEventListener('load', () => { raf = requestAnimationFrame(sample); }, { once: true });
  window.addEventListener('pagehide', () => cancelAnimationFrame(raf), { once: true });
}
