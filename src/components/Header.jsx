import React, { useEffect, useRef, useState } from 'react';
import { Link as RouterLink, NavLink, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, Close } from '@carbon/icons-react';
import Logo from './Logo.jsx';
import DayNightControl from './DayNightControl.jsx';
import { useCircadian } from '../circadian.jsx';
import { useCart } from '../cart.jsx';

/* Site-wide header. round-6: THEME-AWARE, light bar in day, dark bar at night
   (round-5's dark-day navbar clashed with the light day theme). Bigger centered-logo
   F-bar, real page links, day/night control propagates site-wide.
   brief 50: the old "Shop" link is a CART button now - it opens the slide-out
   cart drawer (CartDrawer.jsx) and carries a live item-count badge.

   Codex deep-responsive audit 2026-07-21, finding 3: the phone header stacked
   brand + full time control + five links into three rows (measured 164.3px =
   19.5% of a 390x844 viewport, repeated on every route). Phones now get a real
   mobile information architecture: one compact row (brand, Day/Night toggle,
   cart, menu) with the five links and the fine time dial behind the menu
   disclosure. The menu closes on navigation and Escape. */

const LINKS = [
  ['/panels', 'Panels'],
  ['/glasses', 'Glasses'],
  ['/science', 'Science'],
  ['/about', 'About'],
  ['/faq', 'FAQ'],
];

/* matches the `width <= 820px` header breakpoint in index.scss */
function useMobileHeader() {
  const [mobile, setMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 820px)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 820px)');
    const on = () => setMobile(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return mobile;
}

export default function Header() {
  const c = useCircadian();
  const cart = useCart();
  const tone = c.isDay ? 'light' : 'dark';
  const mobile = useMobileHeader();
  const [open, setOpen] = useState(false);
  /* GPT-5.6 sanity: a no-op EN button reads as broken - it opens a real
     one-entry menu until multi-language ships */
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef(null);
  const menuBtnRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => { setOpen(false); setLangOpen(false); }, [pathname]);
  useEffect(() => {
    if (!langOpen) return undefined;
    const onDoc = (e) => { if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setLangOpen(false); };
    document.addEventListener('pointerdown', onDoc);
    window.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDoc); window.removeEventListener('keydown', onKey); };
  }, [langOpen]);
  /* GPT-5.5 sanity catches (2026-07-22): Escape must hand focus back to the
     disclosure button (closing unmounted the menu under the user's focus),
     and links close the menu on CLICK too - activating the current page's
     own link never changes pathname, which left the menu hanging open. */
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        if (menuBtnRef.current) menuBtnRef.current.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  /* Codex audit 2026-07-22 M6: the header cart control must TOGGLE - while the
     drawer is open a second press closes it (same action as Escape/scrim). */
  const cartBtn = (
    <button type="button" className="cart-btn" onClick={() => cart.setOpen((v) => !v)} aria-label={cart.open ? 'Close cart' : `Cart, ${cart.count} item${cart.count === 1 ? '' : 's'}`}>
      <ShoppingCart size={20} aria-hidden="true" />
      {cart.count > 0 && <span className="cart-btn-count tnum" aria-hidden="true">{cart.count}</span>}
    </button>
  );

  if (!mobile) {
    return (
      <header className={'site-header site-header--' + tone}>
        <nav className="site-header__nav" aria-label="Primary">
          {LINKS.map(([to, label]) => <NavLink key={to} to={to}><span>{label}</span></NavLink>)}
        </nav>
        <RouterLink to="/" className="site-header__brand" aria-label="CytoLED home"><Logo height={26} /></RouterLink>
        <div className="circ-ctl">
          <DayNightControl tone={tone} />
          {cartBtn}
        </div>
      </header>
    );
  }

  /* Maurits 2026-07-23 layout: hamburger LEFT with the language chip beside
     it; single day/night flip toggle + cart RIGHT; wordmark stays absolutely
     centered. The language selector is a visible placeholder (English only
     for now) so the slot exists before multi-language ships. */
  return (
    <header className={'site-header site-header--' + tone + ' site-header--mobile'}>
      <div className="circ-ctl circ-ctl--left">
        <button
          type="button"
          className="menu-btn"
          ref={menuBtnRef}
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? 'Close menu' : 'Menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <Close size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
        <span className="lang-wrap" ref={langRef}>
          <button
            type="button"
            className="lang-btn"
            aria-haspopup="true"
            aria-expanded={langOpen}
            aria-label="Language: English"
            onClick={() => setLangOpen((v) => !v)}
          >EN</button>
          {langOpen && (
            <span className="lang-menu" role="menu" aria-label="Language">
              <button type="button" role="menuitem" className="lang-item is-current" onClick={() => setLangOpen(false)}>English</button>
              <span className="lang-soon">More languages coming</span>
            </span>
          )}
        </span>
      </div>
      <RouterLink to="/" className="site-header__brand" aria-label="CytoLED home"><Logo height={24} /></RouterLink>
      <div className="circ-ctl circ-ctl--right">
        <DayNightControl tone={tone} variant="one" />
        {cartBtn}
      </div>
      {open && (
        <div className="site-menu" id="site-menu">
          <nav className="site-menu__nav" aria-label="Primary">
            {LINKS.map(([to, label]) => <NavLink key={to} to={to} onClick={() => setOpen(false)}>{label}</NavLink>)}
          </nav>
          <div className="site-menu__time">
            <span className="site-menu__time-label">Time of day</span>
            <DayNightControl tone={tone} variant="dial" />
          </div>
        </div>
      )}
    </header>
  );
}
