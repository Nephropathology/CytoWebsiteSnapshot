/* Responsive image helper (Maurits 2026-08-10: "base the pixel count on
   screen size, make multiple versions"). Every referenced jpg/png has
   pre-generated <file>.w480.<ext> and <file>.w800.<ext> derivatives beside
   it (scratchpad gen-srcset script; small bases are copies so the URLs
   always resolve). The base file itself is capped at 1400px wide. */
export function imgProps(url, sizes) {
  const m = String(url).match(/\.(jpg|jpeg|png)$/i);
  if (!m) return { src: url };
  const ext = m[0];
  return {
    src: url,
    srcSet: `${url}.w480${ext} 480w, ${url}.w800${ext} 800w, ${url} 1400w`,
    sizes: sizes || '(max-width: 720px) 92vw, 720px',
  };
}
