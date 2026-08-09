import React, { useEffect, useRef } from 'react';
import { Close, TrashCan, ShoppingCart, ArrowRight } from '@carbon/icons-react';
import { useCart } from '../cart.jsx';
import { CART_IMG } from '../realdata.js';

/* brief 50: the slide-out cart drawer the header cart button opens. Real items,
   real quantities, real subtotal; checkout hands over to the live cytoled.com
   store (this storefront has no payment backend - no fake flow). Esc or the
   scrim closes; focus moves to the close button on open. */
export default function CartDrawer() {
  const c = useCart();
  const closeRef = useRef(null);
  const returnRef = useRef(null);
  const drawerRef = useRef(null);
  const setOpen = c.setOpen;

  /* Codex v2 F1-1/F1-2: the drawer used to cover the whole right edge incl.
     the sticky header, making the header cart toggle and theme controls
     unclickable while open. The header now stacks ABOVE the drawer (z 120 vs
     111) and the drawer clears the live header height so its own Close
     button never sits under the header band (the original D-H1 bug). */
  useEffect(() => {
    if (!c.open) return undefined;
    const el = drawerRef.current;
    const measure = () => {
      const h = document.querySelector('.site-header');
      if (el && h) el.style.setProperty('--hdr-clear', `${h.offsetHeight}px`);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [c.open]);

  /* keyed on `open` ONLY (GPT-5.6 sanity catch: depending on the whole cart
     context re-ran this on every quantity click and yanked focus back to the
     Close button). Also remembers the opener and returns focus on close. */
  useEffect(() => {
    if (!c.open) {
      if (returnRef.current && returnRef.current.isConnected) returnRef.current.focus();
      returnRef.current = null;
      return undefined;
    }
    returnRef.current = document.activeElement;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    if (closeRef.current) closeRef.current.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [c.open, setOpen]);

  return (
    <>
      <div className={'cart-scrim' + (c.open ? ' is-open' : '')} onClick={() => c.setOpen(false)} aria-hidden="true" />
      <aside ref={drawerRef} className={'cart-drawer' + (c.open ? ' is-open' : '')} role="dialog" aria-label="Cart" aria-hidden={!c.open}>
        <div className="cart-head">
          <h2>Your cart</h2>
          <button type="button" ref={closeRef} className="cart-close" onClick={() => c.setOpen(false)} aria-label="Close cart">
            <Close size={20} />
          </button>
        </div>

        {c.items.length === 0 ? (
          <div className="cart-empty">
            <ShoppingCart size={28} aria-hidden="true" />
            <p>Nothing here yet. The panels and glasses pages both have an add-to-cart.</p>
          </div>
        ) : (
          <>
            <ul className="cart-list">
              {/* Maurits pass 2026-07-22, item 14: every line carries its real
                  product photo (decorative - the name is adjacent) */}
              {c.items.map((i) => (
                <li key={i.id} className="cart-item">
                  {CART_IMG[i.id] && (
                    <span className="cart-item-thumb"><img src={CART_IMG[i.id]} alt="" aria-hidden="true" loading="lazy" /></span>
                  )}
                  <div className="cart-item-body">
                    <div className="cart-item-main">
                      <span className="cart-item-name">{i.name}</span>
                      <span className="cart-item-price tnum">€{(i.price * i.qty).toLocaleString('en-US')}</span>
                    </div>
                    {i.qty > 1 && <span className="cart-item-unit tnum">€{i.price.toLocaleString('en-US')} each</span>}
                    <div className="cart-item-ctl">
                      <div className="cart-qty" role="group" aria-label={`${i.name} quantity`}>
                        <button type="button" onClick={() => c.setQty(i.id, i.qty - 1)} aria-label={`One fewer ${i.name}`}>&minus;</button>
                        <span className="tnum" aria-live="polite">{i.qty}</span>
                        <button type="button" onClick={() => c.setQty(i.id, i.qty + 1)} aria-label={`One more ${i.name}`}>+</button>
                      </div>
                      <button type="button" className="cart-remove" onClick={() => c.remove(i.id)} aria-label={`Remove ${i.name}`}>
                        <TrashCan size={16} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="cart-foot">
              <div className="cart-total">
                <span>Subtotal</span>
                <b className="tnum">€{c.total.toLocaleString('en-US')}</b>
              </div>
              <a className="cart-checkout" href="https://cytoled.com" target="_blank" rel="noreferrer">
                <span>Check out at cytoled.com</span>
                <ArrowRight size={20} aria-hidden="true" />
              </a>
              <p className="cart-note">Orders are handled by the CytoLED store. Priced in euro, shipped from Europe.</p>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
