import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import './carbon-subset.scss';
import './index.scss';
import App from './App.jsx';
import { CircadianProvider } from './circadian.jsx';
import { initProgressiveTier } from './autotier.js';

/* progressive enhancement BEFORE the first render: strong devices upgrade to
   the full chosen experience instantly and never paint the baseline */
initProgressiveTier();

/* the built page loads its stylesheet ASYNC (scripts/async-css.mjs) so it
   never blocks first paint - but React must not paint unstyled either. Wait
   for the swapped-in sheet (or 1500ms, whichever first) before mounting. In
   dev there is no preload link and this resolves instantly. */
async function cssReady() {
  const link = document.querySelector('link[rel="preload"][as="style"], link[rel="stylesheet"][href*="assets/"]');
  if (!link) return;
  const live = () => link.rel === 'stylesheet' && !!link.sheet;
  if (live()) return;
  await new Promise((resolve) => {
    const t = setTimeout(resolve, 1500);
    const poll = setInterval(() => { if (live()) { clearTimeout(t); clearInterval(poll); resolve(); } }, 16);
  });
}
cssReady().then(() => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <HashRouter>
        <CircadianProvider>
          <App />
        </CircadianProvider>
      </HashRouter>
    </React.StrictMode>
  );
});
