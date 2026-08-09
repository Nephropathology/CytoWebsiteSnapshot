import React from 'react';
import { imgProps } from '../imgset.js';
import { Link as RouterLink } from 'react-router-dom';
import { ArrowRight } from '@carbon/icons-react';
import CountUp from '../components/CountUp.jsx';
import Deferred from '../components/Deferred.jsx';
/* SNAPSHOT perf: the hub used to import contentIndex, eagerly parsing all 19
   content JSONs (the 87 KB gz ContentPage chunk) for nine cards. The tiny
   generated manifest (scripts/gen-hub-manifest.mjs) carries exactly the
   fields the cards render. */
import hubManifest from '../hub-manifest.json';
const sp = (n) => `var(--cds-spacing-${n})`;

/* Overnight 2026-07-07: the Articles + Interviews hub (flagship new page).
   Cards are driven by the real poured content modules; excerpts are the live
   site's own verbatim descriptions. NOTE data honesty: no real per-year
   publications series exists on disk, so there is NO drawn research-volume
   chart - the cited ~9,000 total (Heiskanen database) appears as a stat only. */

const ARTICLE_ORDER = ['what-is-red-light-therapy', 'at-home-versus-research-dosing', 'red-light-therapy-and-skin-health', 'resistance-exercise', 'melatonin'];
const INTERVIEW_ORDER = ['vladimir-heiskanen-interview', 'ray-peat-interview', 'jelle-hoste-interview', 'freddyfairhair-interview'];

/* SNAPSHOT: relative urls (subpath hosting; see ContentPage.jsx) */
const asUrl = (src) => String(src).replace(/\\/g, '/').replace(/^\/+/, '');

/* Maurits 2026-07-23: the brief-46 CARD_IMG override pulled RANDOM video
   poster frames from the raw t-minus clips as card art - banned. Cards use
   each article's own real imagery (shoot stills / interview headers), which
   are all distinct files now. */
const bySlug = Object.fromEntries(hubManifest.map((d) => [d.slug, d]));

function Card({ d, eager }) {
  const img = d.img;
  const src = img && asUrl(img.src);
  const to = '/science/' + d.slug;
  return (
    <RouterLink className="hub-card" to={to}>
      {/* SNAPSHOT perf: the first cards are the hub's LCP candidates - they
          load eagerly at high priority; the rest stay lazy */}
      {src && <span className="hub-card-media"><img {...imgProps(src, '(max-width: 720px) 92vw, 480px')} alt={(img && img.alt) || ''} {...(eager ? { fetchpriority: 'high' } : { loading: 'lazy' })} /></span>}
      <span className="hub-card-body">
        <span className="tag">{d.kind === 'interview' ? 'Interview' : 'Article'}</span>
        <h3>{d.title}</h3>
        <p>{d.excerpt.slice(0, 220)}</p>
        <span className="go">Read <ArrowRight size={16} /></span>
      </span>
    </RouterLink>
  );
}

export default function ScienceHub() {
  const articles = ARTICLE_ORDER.map((s) => bySlug[s]).filter(Boolean);
  const interviews = INTERVIEW_ORDER.map((s) => bySlug[s]).filter(Boolean);
  return (
    <>
      <section className="section no-rule cp-hero">
        <div className="wrap">
          <p className="eyebrow">Articles + interviews</p>
          <h1>The science, <b>written down.</b></h1>
          <p className="lead cp-intro">Long-form articles on how red and near-infrared light works, and conversations with the people who study it. The same standard as our measurements: accurate information, even when it is not pretty.</p>
          <div className="stat-row" style={{ marginTop: sp('07') }}>
            <div className="stat"><div className="n tnum"><CountUp value={9000} prefix="~" /></div><div className="l">PBM research articles, 1990 to 2025 (Heiskanen database)</div></div>
            <div className="stat"><div className="n tnum"><CountUp value={480} suffix=" nm" sep={false} /></div><div className="l">melanopsin peak (Bailes &amp; Lucas 2013)</div></div>
            <div className="stat"><div className="n tnum"><CountUp value={580} suffix=" nm" sep={false} /></div><div className="l">CytoSleep block edge, measured</div></div>
          </div>
        </div>
      </section>
      {/* brief 45: the hyperbolic depth-horizon disk is REMOVED ("clarifies
          absolutely nothing") - the depth story is told by the products-page skin
          section. The hub goes straight from the hero into the ARTICLES, which is
          what this page is for. The piece stays in src/lab. */}

      {/* plain grids, NOT Reveal: the reveal-on-scroll left the whole card area an
          invisible void at first paint on 1080p-class viewports (matrix review,
          high severity). Content-first beats a reveal flourish on a hub. */}
      <section className="section">
        <div className="wrap">
          <h2>Articles</h2>
          <div className="hub-grid" style={{ marginTop: sp('06') }}>
            {articles.map((d, i) => <Card key={d.slug} d={d} eager={i < 2} />)}
          </div>
        </div>
      </section>
      <Deferred minHeight={700}><section className="section">
        <div className="wrap">
          <h2>Interviews</h2>
          <div className="hub-grid" style={{ marginTop: sp('06') }}>
            {interviews.map((d) => <Card key={d.slug} d={d} />)}
          </div>
        </div>
      </section></Deferred>
    </>
  );
}
