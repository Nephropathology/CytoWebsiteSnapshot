import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import '@carbon/styles/css/styles.css';
import './index.scss';
import App from './App.jsx';
import { CircadianProvider } from './circadian.jsx';
import { initProgressiveTier } from './autotier.js';

/* progressive enhancement BEFORE the first render: strong devices upgrade to
   the full chosen experience instantly and never paint the baseline */
initProgressiveTier();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <CircadianProvider>
        <App />
      </CircadianProvider>
    </HashRouter>
  </React.StrictMode>
);
