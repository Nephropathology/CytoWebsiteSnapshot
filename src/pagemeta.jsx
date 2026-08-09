import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/* v6 audit (High #2): every route shared one <title>/description and had no
   canonical/OG metadata. One central map, one effect - the SPA equivalent of
   per-page head tags. og:image is the pre-rendered orrery hero (a real
   on-disk asset, per the never-fake-an-asset law). */

const BASE_TITLE = 'CytoLED · Light, tuned to your day';
const BASE_DESC = 'Red and near-infrared panels to recover by day. CytoSleep glasses to protect the night. Time-local, measured, honest.';
const ORIGIN = 'https://cytoled.com';
/* v6.5 N2: the orrery path only exists AFTER this build deploys to
   cytoled.com (it 404'd sitewide for social scrapers). The live store's
   own Shopify-CDN logo is valid TODAY and survives the redeploy; swap to
   the orrery hero once this build is live and the path resolves. */
const OG_IMG = 'https://cytoled.com/cdn/shop/files/logo_1200x1200.png?v=1776281150';

const META = {
  '/': { t: BASE_TITLE, d: BASE_DESC },
  '/panels': { t: 'Red light panels · CytoLED', d: 'CytoLED panels: 660 nm red + 850 nm near-infrared, one 70-LED head docked one to five times. Measured irradiance, honest specs, sizes from Zero to Pentaplex.' },
  '/glasses': { t: 'CytoSleep glasses · CytoLED', d: 'Sleep glasses measured on a real spectrometer: blocking flat to 580 nm, passing the warm 610-630 nm band, so evening screens stop costing you melatonin.' },
  '/science': { t: 'The science · CytoLED', d: 'The research behind red and near-infrared light: mechanisms, studies, interviews and honest dosing guidance - written from measurements, not marketing.' },
  '/about': { t: 'About · CytoLED', d: 'Who builds CytoLED, why the panels and glasses exist, and the measurement-first commitments behind both.' },
  '/faq': { t: 'FAQ · CytoLED', d: 'Frequently asked questions about CytoLED panels and CytoSleep glasses: sessions, timing, safety, shipping and returns.' },
  '/contact': { t: 'Contact · CytoLED', d: 'Reach the CytoLED team - questions about panels, glasses, orders or the science are all welcome.' },
  '/manuals': { t: 'Manuals · CytoLED', d: 'Product manuals and quick-start guides for every CytoLED panel and the CytoSleep glasses.' },
  '/affiliates': { t: 'Affiliates · CytoLED', d: 'People who use and recommend CytoLED - athletes, writers and researchers, with their real stories.' },
  '/science/what-is-red-light-therapy': { t: 'What is red light therapy? · CytoLED', d: 'The mechanisms of red and near-infrared light on mitochondria, inflammation and recovery - the research overview, with studies.' },
  '/science/melatonin': { t: 'Melatonin and evening light · CytoLED', d: 'How evening light suppresses melatonin, what the melanopsin 480 nm response means, and how to protect your night.' },
  '/science/resistance-exercise': { t: 'Red light and resistance exercise · CytoLED', d: 'A review of the studies on red and near-infrared light around strength training and recovery.' },
  '/science/red-light-therapy-and-skin-health': { t: 'Red light and skin health · CytoLED', d: 'What the evidence says about red light for skin: collagen, wound healing and photoaging.' },
  '/science/ray-peat-interview': { t: 'Ray Peat interview · CytoLED', d: 'The biologist who wrote about the mitochondrial effects of red light decades early - on light, energy and metabolism.' },
  '/science/vladimir-heiskanen-interview': { t: 'Vladimir Heiskanen interview · CytoLED', d: 'The keeper of the red-light research database on the past, present and future of photobiomodulation research.' },
  '/science/jelle-hoste-interview': { t: 'Jelle Hoste interview · CytoLED', d: 'A two-time CrossFit champion on training, recovery and where red light fits in a serious athletic routine.' },
  '/science/freddyfairhair-interview': { t: 'FreddyFairhair interview · CytoLED', d: 'From YouTube to meditation and the Triplex - a conversation about light, routine and recovery.' },
  '/science/at-home-versus-research-dosing': { t: 'At-home versus research dosing · CytoLED', d: 'How home red-light sessions compare with the doses used in studies, and what that means for your ten minutes.' },
  '/policy/shipping': { t: 'Shipping · CytoLED', d: 'CytoLED shipping: priced in euro, shipped from Europe - times, costs and tracking.' },
  '/policy/returns': { t: 'Returns · CytoLED', d: 'The CytoLED return policy: windows, conditions and how to start a return.' },
  '/policy/terms-and-conditions': { t: 'Terms and conditions · CytoLED', d: 'The terms and conditions for buying from and using cytoled.com.' },
  '/policy/privacy-policy': { t: 'Privacy policy · CytoLED', d: 'What data cytoled.com stores, why, and how to have it removed.' },
  '/policy/company': { t: 'Company details · CytoLED', d: 'CytoLED company and registration details.' },
};

function setTag(attr, name, content) {
  let el = document.head.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export default function PageMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const m = META[pathname] || META[pathname.replace(/\/$/, '')] || { t: BASE_TITLE, d: BASE_DESC };
    document.title = m.t;
    setTag('name', 'description', m.d);
    setTag('property', 'og:title', m.t);
    setTag('property', 'og:description', m.d);
    setTag('property', 'og:type', 'website');
    setTag('property', 'og:image', OG_IMG);
    setTag('property', 'og:url', ORIGIN + '/#' + pathname);
    setTag('name', 'twitter:card', 'summary_large_image');
    let canon = document.head.querySelector('link[rel="canonical"]');
    if (!canon) {
      canon = document.createElement('link');
      canon.setAttribute('rel', 'canonical');
      document.head.appendChild(canon);
    }
    canon.setAttribute('href', ORIGIN + '/#' + pathname);
  }, [pathname]);
  return null;
}
