import React, { useRef, useEffect } from 'react';

/* NEW scroll animation #1 (2026-07-06), the STAGGER REVEAL. A generic
   "content animates in place as it scrolls in" primitive (exactly the effect
   Maurits asked for: scrolling animates content, not content sliding up the
   screen). Children each rise + fade in, staggered by their DOM order, once,
   when the group enters the viewport.

   Distinct mechanic from every pinned component (no scrub, no pin): a one-shot
   IntersectionObserver that toggles a class. Progressive enhancement: with no JS
   / no IntersectionObserver the content is simply visible (the hidden state only
   exists under the JS-added .rv-armed class). Reduced-motion is neutralised in
   index.scss. `as` picks the wrapper tag; `stagger` is the per-child delay step. */
/* Maurits 2026-07-24 ("blocks faded... only get clear as you reach an
   excessively low scroll position", panels page): the old observer watched
   the GROUP at threshold 0.18 - a tall single-column phone grid needed
   hundreds of px on screen before ANY item revealed, so visible items sat
   dim. Each CHILD is observed individually now: it reveals the moment IT
   enters the viewport. The stagger applies modulo 5 so items arriving in a
   batch still cascade, while a lone late item never waits out a long queue. */
export default function Reveal({ as: Tag = 'div', className = '', stagger = 70, children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || !('IntersectionObserver' in window)) return undefined;
    root.classList.add('rv-armed');
    const items = Array.from(root.children);
    items.forEach((c, i) => { c.style.setProperty('--rv-d', ((i % 5) * stagger) + 'ms'); });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('rv-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [stagger]);
  return <Tag ref={ref} className={'rv ' + className} {...rest}>{children}</Tag>;
}
