// Bold pass, move 1: referent-true imagery. Every picture must mean something
// on the page it sits on (canon: no element without a referent).
import { readFileSync, writeFileSync } from 'node:fs';

const C = 'C:/Users/mclgm/Documents/WJRDirectedWebsite/variant-a-bold-2026-07-11/src/content';

const fixes = {
  // SHIPPING: was a glasses glamour shot (Maurits: "complete nonsense").
  // The unboxing still IS shipping: a real CytoLED box being opened.
  shipping: { images: [{ src: 'forge-assets/video/overnight/glasses-unboxing-poster.jpg', alt: 'A CytoLED box being opened on arrival', placement: 'hero' }] },
  // RETURNS: same packaging referent, not product glamour.
  returns: { images: [{ src: 'forge-assets/video/overnight/glasses-unboxing-poster.jpg', alt: 'A CytoLED box, as it ships and as it returns', placement: 'hero' }] },
  // LEGAL: quiet typographic pages - no imagery at all.
  'terms-and-conditions': { images: [] },
  'privacy-policy': { images: [] },
  // CONTACT: keep it quiet too - a form page, not an art page.
  contact: { images: [] },
};

for (const [slug, patch] of Object.entries(fixes)) {
  const f = `${C}/${slug}.json`;
  const j = JSON.parse(readFileSync(f, 'utf8'));
  const before = (j.images || []).map((i) => i.src.replace(/.*[\\/]/, '')).join(', ') || 'none';
  j.images = patch.images;
  j.flags = j.flags || {};
  j.flags.imagery_fix_2026_07_11 = `was: ${before}`;
  writeFileSync(f, JSON.stringify(j, null, 2));
  console.log(`${slug}: ${before} -> ${patch.images.map((i) => i.src.replace(/.*[\\/]/, '')).join(', ') || 'no imagery (typographic page)'}`);
}
