import React, { useState, useEffect } from 'react';
import { Button } from '@carbon/react';
import { ShoppingCart, CheckmarkFilled } from '@carbon/icons-react';
import { useCart } from '../cart.jsx';

/* The primary purchase CTA. Brief 8: Carbon's default renderIcon pins the glyph to
   the far right edge, which read as "label small + lone cart glyph floating" (a flat
   rectangle, not a money button). The icon now sits WITH the label as one centered
   group, the price is a distinct divided figure inside the same composition, and the
   .jv-buy scss gives the primary state gradient depth + glow + press states.
   brief 50: with an `id` (+ name), the click adds a REAL item to the cart and
   opens the drawer; without one (older variant pages) it keeps the in-place
   confirm only. */
export default function BuyButton({ label, price, size = 'lg', kind = 'primary', id = null, name = null }) {
  const [added, setAdded] = useState(false);
  const cart = useCart();
  const drawerOpen = !!(cart && cart.open);
  /* D-M2 (deep audit 2026-07-23): the Added state used to time out while the
     drawer was still open, so the button read "Add to cart" again the moment
     the drawer closed. It now HOLDS while the drawer is open and lingers
     1.8s after it closes - a durable acknowledgment without blocking
     legitimate quantity additions. */
  useEffect(() => {
    if (!added || drawerOpen) return undefined;
    const t = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(t);
  }, [added, drawerOpen]);
  const Icon = added ? CheckmarkFilled : ShoppingCart;
  return (
    <Button
      kind={added ? 'tertiary' : kind}
      size={size}
      className={'buy-btn' + (added ? ' is-added' : '')}
      onClick={() => {
        if (id && cart) { cart.add({ id, name: name || label, price }); cart.setOpen(true); }
        setAdded(true);
      }}
      aria-live="polite"
    >
      <span className="buy-btn-inner">
        <Icon size={20} aria-hidden="true" />
        <span className="buy-btn-label">{added ? 'Added to cart' : label}</span>
        {/* Codex v2 A7-1: the price lobe stays in EVERY state (idle/hover/
            Added) - dropping it mid-transition collapsed B11's two-lobe
            structure at narrow widths. Only the label content changes. */}
        {price != null && <span className="buy-btn-price tnum">€{price.toLocaleString('en-US')}</span>}
      </span>
    </Button>
  );
}
