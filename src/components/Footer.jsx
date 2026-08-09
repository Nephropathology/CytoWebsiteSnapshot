import React from 'react';
import { Link as RouterLink } from 'react-router-dom';

/* Overnight 2026-07-07: full live-site footer parity - every column links to a REAL
   route now (the 20 new pages), no more dead '#' anchors. Disclaimer text verbatim. */
export default function Footer() {
  return (
    <footer className="footer"><div className="wrap">
      <div className="cols">
        <div>
          <h5>Products</h5>
          <RouterLink to="/panels">Panels</RouterLink>
          <RouterLink to="/glasses">CytoSleep glasses</RouterLink>
        </div>
        <div>
          <h5>Learn</h5>
          <RouterLink to="/science">Articles + interviews</RouterLink>
          <RouterLink to="/faq">FAQ</RouterLink>
          <RouterLink to="/manuals">Manuals</RouterLink>
          <RouterLink to="/glasses">Transmission data</RouterLink>
        </div>
        <div>
          <h5>Company</h5>
          <RouterLink to="/about">About</RouterLink>
          <RouterLink to="/contact">Contact</RouterLink>
          <RouterLink to="/affiliates">Affiliates</RouterLink>
        </div>
        <div>
          <h5>Support</h5>
          <RouterLink to="/policy/shipping">Shipping</RouterLink>
          <RouterLink to="/policy/returns">Returns</RouterLink>
          <RouterLink to="/policy/terms-and-conditions">Terms and conditions</RouterLink>
          <RouterLink to="/policy/privacy-policy">Privacy</RouterLink>
        </div>
      </div>
      <p className="disc">CytoSleep glasses are sleep-support eyewear, not sunglasses and not eye protection. CytoLED is committed to accurate measurement, even when it is not pretty. This information is not intended to diagnose, treat, cure, or prevent any disease and has not been evaluated by the FDA or any other medical body. Irradiance is measured with a Sanwa LP1 benchmarked against an ILT950 (mix correction 0.824). © 2026 CytoLED.</p>
    </div></footer>
  );
}
