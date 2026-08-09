import React, { useEffect, lazy, Suspense } from 'react';
import { GlobalTheme } from '@carbon/react';
import { Routes, Route, Outlet, useLocation } from 'react-router-dom';
import PageMeta from './pagemeta.jsx';
import { useCircadian } from './circadian.jsx';
import { initVariantState } from './variantstate.js';
import { applyAutoTier } from './autotier.js';
import { CartProvider } from './cart.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import AmbientGlow from './components/AmbientGlow.jsx';
import BgField from './components/BgField.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Home from './pages/Home.jsx';
import Panels from './pages/Panels.jsx';
import Glasses from './pages/Glasses.jsx';
/* v6 audit (High #1): route-level code splitting. The long-form content
   system (articles, interviews, policies), the science hub and the dev lab
   load only when their routes are visited; home + the two commerce pages
   stay in the entry chunk. */
const ContentPage = lazy(() => import('./pages/ContentPage.jsx'));
const ScienceHub = lazy(() => import('./pages/ScienceHub.jsx'));
const Lab = lazy(() => import('./pages/Lab.jsx'));

/* Overnight build 2026-07-07: this app is ONE standalone site (forked from variant A,
   which stays frozen in cytoled-site/). A's pages mount at the ROOT; the other
   variants of the old picker app are stripped. */

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function Layout() {
  const { pathname } = useLocation();
  const isProduct = /\/(panels|glasses)\/?$/.test(pathname);
  /* 2026-07-19 (Maurits): backgrounds are CONSISTENT now - every page gets the
     same fixed ambient glow field (orange day / purple night, seamless because
     it never scrolls) and the same hairline field (uniform until its
     replacement concept is picked from the bg-concepts gallery). The old
     product-page exclusion was the "why do some pages have it and some not". */
  return (
    <div className={'site variant-a' + (isProduct ? ' is-product' : '')}>
      <AmbientGlow />
      {/* TEMPORARY: BgField wraps HyperField behind the concept selector strip
          (Maurits is choosing the hairlines' replacement on the live site) */}
      <BgField />
      <Header base="" tone="dark" />
      {/* v6.5 N1: a NULL lazy fallback let the footer sit at the top and then
          jump a full page height when the chunk mounted (CLS up to 0.88).
          The fallback now reserves plausible route height so the footer
          never moves. */}
      <main><ErrorBoundary routeKey={pathname}><Suspense fallback={<div className="route-loading" aria-hidden="true" />}><Outlet /></Suspense></ErrorBoundary></main>
      <Footer base="" />
      <CartDrawer />
    </div>
  );
}

export default function App() {
  const { carbonTheme } = useCircadian();
  /* Maurits 2026-07-24: the saved variant-state files (variant-state/*.json,
     written by the lab's Save buttons through serve_lan.py) load once on boot
     and win over localStorage - pick on the desktop, see it on the phone. */
  /* v8+ auto-fallback: the tier heuristic runs AFTER the state files load
     so its (weak-device-only) decision is the last word at boot */
  useEffect(() => { initVariantState().then(() => applyAutoTier()).catch(() => applyAutoTier()); }, []);
  return (
    <GlobalTheme theme={carbonTheme}>
      <CartProvider>
      <ScrollTop />
      <PageMeta />
      {/* 2026-07-16 (Maurits): the animated overlay on the day/night toggle read as
          silly - removed. The theme now flips with the clean 700ms colour crossfade
          only. The tessellate-in + concentric-rings renderers are preserved in
          ThemeTransition.jsx for a deliberate home later (Maurits: "the tessellation
          one is great, but not used this way"). */}
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="panels" element={<Panels />} />
          <Route path="glasses" element={<Glasses />} />
          <Route path="science" element={<ScienceHub />} />
          <Route path="lab" element={<Lab />} />
          <Route path="science/:slug" element={<ContentPage />} />
          <Route path="faq" element={<ContentPage slug="faq" />} />
          <Route path="about" element={<ContentPage slug="about" />} />
          <Route path="contact" element={<ContentPage slug="contact" />} />
          <Route path="manuals" element={<ContentPage slug="manuals" />} />
          <Route path="affiliates" element={<ContentPage slug="affiliates" />} />
          <Route path="policy/:slug" element={<ContentPage />} />
          <Route path="*" element={<ContentPage slug="__404__" />} />
        </Route>
      </Routes>
      </CartProvider>
    </GlobalTheme>
  );
}
