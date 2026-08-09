/* VARIANT STATE FILES (Maurits 2026-07-24): "allow me to save these to files,
   named something like currentcardsvariant... when the site loads it should
   load these variant files".

   Save: POST {name, data} to the LAN server (serve_lan.py port 8155), which
   writes <project-root>/variant-state/<name>.json. The POST goes to
   `${location.hostname}:8155` so saving works no matter which port serves the
   page (the 8146 static server has no POST; CORS on 8155 is open).

   Load: plain GETs of /variant-state/<name>.json relative to the site root -
   BOTH servers serve the project root, so the files come back on either.
   A loaded file WINS over localStorage on boot (that is the point: pick on
   the desktop, save, open the phone, see the same site). Live tweaks keep
   flowing through localStorage until the next Save. */

import { writeLab, readLab } from './variantlab.js';
import { applyAutoTier } from './autotier.js';

/* one file per category, named the way Maurits asked */
export const FILE_OF = {
  bg: 'currentbgvariant',
  orbs: 'currentorbsvariant',
  hero: 'currentherovariant',
  buy: 'currentbuyvariant',
  cards: 'currentcardsvariant',
  cart: 'currentcartvariant',
  depth: 'currentdepthvariant',
  graph: 'currentgraphvariant',
  mela: 'currentmelavariant',
  huelink: 'currenthuelinkvariant',
  bgq: 'currentbgqvariant',
  orbeng: 'currentorbengvariant',
  glass: 'currentglassvariant',
  video: 'currentvideovariant',
  dial: 'currentdialvariant',
  fam: 'currentfamvariant',
};

/* v11 H-02: the save bridge must never fire from a PUBLIC origin - it is
   review-workflow chrome (dies with the lab at variant lock). Allowed only on
   localhost / RFC1918 LAN / tailnet hosts; anywhere else saves are inert. */
const REVIEW_HOST = /^(localhost|127\.|192\.168\.|10\.|100\.|172\.(1[6-9]|2\d|3[01])\.)/.test(window.location.hostname);
/* SNAPSHOT copy: 8155 is the web worker's server on the OLD folder; saves must
   land in THIS folder's variant-state/, which serve_lan.py here owns on 8255. */
const saveBase = () => (REVIEW_HOST ? `${window.location.protocol}//${window.location.hostname}:8255` : null);

export async function saveVariantFile(category, data) {
  const name = FILE_OF[category];
  if (!name) return { ok: false, error: 'unknown category ' + category };
  try {
    if (!saveBase()) return { ok: false, offline: true };
    const res = await fetch(`${saveBase()}/save-variant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, data }),
    });
    return await res.json();
  } catch (e) {
    return { ok: false, error: String(e && e.message) };
  }
}

async function fetchState(name) {
  /* v8 M-02: on the single-threaded LAN server one of the 16 boot
     fetches can fail while videos stream - that made ONE category
     silently keep its live localStorage pick over the saved file. One
     retry after a beat makes the file authoritative in practice. */
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      /* Sol v9: a HUNG fetch blocked the retry, the warning and the
         whole auto-tier chain - 4s abort per attempt */
      const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const kill = ac ? setTimeout(() => ac.abort(), 4000) : 0;
      try {
        /* absolute from site root: both servers serve the project root */
        const res = await fetch(`/variant-state/${name}.json`, { cache: 'no-cache', signal: ac ? ac.signal : undefined });
        if (res.ok) return await res.json();
      } finally { clearTimeout(kill); } /* self-audit F3: clear on EVERY path */
    } catch (_) { /* retry below */ }
    if (attempt === 0) await new Promise((r) => setTimeout(r, 300));
  }
  /* v9 H-05: NEVER fail silently - a lost fetch means one category keeps
     its live localStorage pick over the saved file */
  console.warn(`[cyto] variant-state fetch FAILED after retry: ${name} - this category keeps its local pick this boot`);
  return null;
}

/* Boot loader. Lab categories apply through writeLab (which broadcasts to all
   live components); the bg payload is handed to BgField via a window event
   because its store lives inside the component. */
export async function initVariantState() {
  const preBoot = readLab(); /* what localStorage held before the files won */
  const cats = Object.keys(FILE_OF);
  const loaded = await Promise.all(cats.map(async (c) => [c, await fetchState(FILE_OF[c])]));
  const labPatch = {};
  const dialsPatch = {};
  let bgPayload = null;
  for (const [cat, data] of loaded) {
    if (!data) continue;
    if (cat === 'bg') { bgPayload = data; continue; }
    if (data.pick) labPatch[cat] = data.pick;
    /* only NON-EMPTY dial sets from files land; empty ones must not clobber
       live localStorage dials (that bug ate the orbs dials on boot) */
    if (data.dials && Object.keys(data.dials).length) dialsPatch[cat] = data.dials;
  }
  if (Object.keys(labPatch).length || Object.keys(dialsPatch).length) {
    writeLab({ ...labPatch, dials: { ...readLab().dials, ...dialsPatch } });
    const applyTs = Date.now();
    /* v9 H-05 ("began O9, switched late to O19"): a straggling stale
       write can land AFTER this apply - re-assert the file picks once,
       late, so the files stay authoritative */
    setTimeout(() => {
      const cur = readLab();
      const drift = {};
      /* only the RACE signature reverts: a key that slid back to its
         pre-boot value AND was not stamped by any legitimate writeLab
         since our apply (Sol v9: value equality alone cannot prove
         provenance). Deliberate live changes are never clobbered. */
      const touch = (typeof window !== 'undefined' && window.__cytoLabTouch) || {};
      for (const [k, v] of Object.entries(labPatch)) {
        if (cur[k] !== v && cur[k] === preBoot[k] && !(touch[k] > applyTs)) drift[k] = v;
      }
      if (Object.keys(drift).length) {
        console.warn('[cyto] variant-state re-assert (a late write drifted from the saved files):', drift);
        writeLab(drift);
        /* the re-assert restores FILE presets - it must never undo the
           device tiering, so the heuristic gets the last word again */
        applyAutoTier();
      }
    }, 2500);
  }
  if (bgPayload) {
    window.dispatchEvent(new CustomEvent('cyto-bgfile', { detail: bgPayload }));
    /* late-mounting BgField instances can read it too */
    window.__cytoBgFile = bgPayload;
  }
  return { labPatch, dialsPatch, bg: bgPayload };
}
