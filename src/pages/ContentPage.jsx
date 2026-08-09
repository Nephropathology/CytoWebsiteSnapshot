import React, { useEffect, useMemo, useRef, useState } from 'react';
import { imgProps } from '../imgset.js';
import { useParams, Link as RouterLink } from 'react-router-dom';
import { Accordion, AccordionItem, TextInput, TextArea, Button } from '@carbon/react';
import { ArrowRight } from '@carbon/icons-react';
import Reveal from '../components/Reveal.jsx';
import SectionVideo from '../components/SectionVideo.jsx';
import PinnedMech from '../components/PinnedMech.jsx';
import Melanopsin480Sweep from '../lab/Melanopsin480Sweep.jsx';
const sp = (n) => `var(--cds-spacing-${n})`;

/* 2026-07-08 Directive 2: per-slug scroll mechanic, mounted between the masthead
   figure and the reading body. Data-driven; articles without an entry are untouched.
   All figures in the captions are the mechanics' own measured inputs (realdata.js). */
const ARTICLE_MECH = {
  /* Maurits 2026-07-24 evening: the dosing article "probably shouldn't start
     off with that animation" - DoseAccumulator removed (lives on in src/lab).
     The MELATONIN article instead reuses the melanopsin-480 sweep ("you can
     re-use the melanopsin activation article, makes a lot of sense somewhere
     in this article") - the exact visual for the 480 nm story it tells. */
  melatonin: {
    mech: Melanopsin480Sweep,
    kicker: 'The wakeful signal, measured',
    title: 'Only one colour wakes you up.',
    caption: 'Melanopsin response peaks at 480 nm blue-green and is essentially silent across red and near-infrared. The curve is the standard human melanopsin action spectrum (Govardovskii A1 nomogram, peak 480 nm).',
  },
  /* #17: the IrradianceField mount at the start of what-is-red-light-therapy was
     misplaced (no context there) and left dead space below; removed. The mechanic
     stays on the #/lab bench with a sqrt-scaled axis fix. */
  /* Maurits 2026-07-23: the twilight ladder is REMOVED from the melatonin
     article ("the animation there has no place in there, it is very silly") -
     it lives on in src/lab only. */
};

/* Overnight 2026-07-07: shared renderer for the 20 content pages. Content modules are
   VERBATIM extractions from research/ (the live site's real copy), written by the
   content-pour pass into src/content/<slug>.json. Section types map to fixed
   renderers; kinds (article/interview/policy/company/faq/hub) set the layout register.

   2026-07-08 editorial pass: article + interview kinds now render a real editorial
   template (constrained measure, sticky contents rail + reading-progress, framed
   figures WITH captions, pull-quotes, byline + reading-time, related-articles footer).
   Presentation only. No copy is fabricated; body text stays verbatim from the JSON. */
const modules = import.meta.glob('../content/*.json', { eager: true });
const bySlug = {};
for (const m of Object.values(modules)) { const d = m.default || m; if (d && d.slug) bySlug[d.slug] = d; }
export const contentIndex = bySlug;

/* SNAPSHOT: RELATIVE urls - the site is hosted under a subpath (GitHub Pages
   /CytoWebsiteSnapshot/, local /dist/), where root-absolute media 404s. Hash
   routing keeps the document path constant, so relative always resolves. */
const asUrl = (src) => String(src).replace(/\\/g, '/').replace(/^\/+/, '');
const wordCount = (s) => String(s || '').split(/\s+/).filter(Boolean).length;
// collapse a container cleanly if its image fails to load (some asset trees are
// not present in every build), instead of showing a broken-image placeholder
const hideOnError = (sel) => (e) => { const n = e.currentTarget.closest(sel); if (n) n.style.display = 'none'; };

/* verbatim scrape text may carry markdown links: render [label](url) as real anchors */
function rich(text) {
  const parts = [];
  let last = 0; let m; let matched = false;
  const re = /\[([^\]]+)\]\(([^)]+)\)/g;
  const s = String(text || '');
  while ((m = re.exec(s))) {
    matched = true;
    if (m.index > last) parts.push(s.slice(last, m.index));
    parts.push(<a key={m.index} href={m[2]} target="_blank" rel="noreferrer">{m[1]}</a>);
    last = m.index + m[0].length;
  }
  if (last < s.length) parts.push(s.slice(last));
  // return the parsed nodes whenever a link matched - including a cell that is a
  // single pure link (parts.length === 1), which the old >1 guard left as raw md.
  return matched ? parts : s;
}

/* real Carbon form (matrix review: the poured 'Form field' cards were a degenerate
   placeholder). No storefront backend yet, and the truth rule forbids a fake
   "sent!" - submit VALIDATES (v3 audit E7-1: the form was silently inert),
   then opens the visitor's mail client addressed to the real contact address
   and says exactly that, with a copy-the-message fallback for visitors whose
   devices have no mail handler. */
function ContactForm({ items }) {
  const [errors, setErrors] = useState({});
  const [sentBody, setSentBody] = useState('');
  const [copied, setCopied] = useState(false);
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const onSubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const errs = {};
    for (const it of items) {
      const v = String(f.get(it.t) || '').trim();
      if (!v) errs[it.t] = 'Please fill in ' + it.t.toLowerCase() + '.';
      else if ((it.d === 'email' || /email/i.test(it.t)) && !isEmail(v)) errs[it.t] = 'That does not look like an email address.';
      /* v11 L-01: cheap abuse guards - an emoji-filled phone field passed silently */
      else if (it.d === 'tel' && !/^[0-9+()./\-\s]{5,24}$/.test(v)) errs[it.t] = 'That does not look like a phone number.';
    }
    setErrors(errs);
    setCopied(false);
    if (Object.keys(errs).length) {
      setSentBody('');
      /* v10 M-03: focus the FIRST invalid control (items order) so keyboard/SR
         users land on the problem; the role=status line still announces. Focus
         moves only here on submit - corrections never re-steal it. Lookup via
         form.elements[name] (same contract FormData already relies on). */
      const first = items.find((it) => errs[it.t]);
      const el = first && e.currentTarget.elements[first.t];
      if (el && typeof el.focus === 'function') el.focus();
      return;
    }
    const body = items.map((it) => `${it.t}: ${f.get(it.t) || ''}`).join('\n');
    setSentBody(body);
    window.location.href = 'mailto:info@cytoled.com?subject=' + encodeURIComponent('Contact via cytoled.com') + '&body=' + encodeURIComponent(body);
  };
  const copyMsg = async () => {
    try { await navigator.clipboard.writeText('To: info@cytoled.com\n\n' + sentBody); setCopied(true); } catch (_) { setCopied(false); }
  };
  return (
    <form className="cp-form-grid" onSubmit={onSubmit} noValidate>
      {items.map((it) => it.d === 'textarea'
        ? <TextArea key={it.t} id={'cf-' + it.t} name={it.t} labelText={it.t + ' (required)'} rows={5} maxLength={4000} required invalid={!!errors[it.t]} invalidText={errors[it.t] || ''} />
        : <TextInput key={it.t} id={'cf-' + it.t} name={it.t} type={it.d || 'text'} labelText={it.t + ' (required)'} maxLength={it.d === 'tel' ? 24 : 120} required invalid={!!errors[it.t]} invalidText={errors[it.t] || ''} />)}
      <div><Button type="submit">Submit</Button></div>
      <div className="cp-form-status" role="status" aria-live="polite">
        {Object.keys(errors).length > 0 && (
          <p className="cp-form-err">Please fix the highlighted {Object.keys(errors).length === 1 ? 'field' : 'fields'} above.</p>
        )}
        {sentBody && (
          <div className="cp-form-ok">
            <p>Your email app should now be open with this message addressed to <b>info@cytoled.com</b>. Nothing opened? Email us directly, or copy the message:</p>
            <Button kind="tertiary" size="sm" onClick={copyMsg} type="button">{copied ? 'Copied' : 'Copy message + address'}</Button>
          </div>
        )}
      </div>
    </form>
  );
}

function Section({ s }) {
  if (s.type === 'form') {
    return (
      <div className="cp-form">
        {s.heading && <h2>{s.heading}</h2>}
        <ContactForm items={s.items || []} />
      </div>
    );
  }
  if (s.type === 'faq' || s.type === 'qa') {
    const items = s.items || [];
    if (s.type === 'qa') {
      return (
        <div className="cp-qa">
          {s.heading && <h2>{s.heading}</h2>}
          {items.map((it, i) => (
            <div className="cp-qa-turn" key={i}>
              <p className="cp-q">{it.q}</p>
              <p className="cp-a">{rich(it.a)}</p>
            </div>
          ))}
        </div>
      );
    }
    return (
      <div className="cp-faq">
        {s.heading && <h2>{s.heading}</h2>}
        <Accordion>
          {items.map((it, i) => <AccordionItem key={i} title={it.q}><p>{rich(it.a)}</p></AccordionItem>)}
        </Accordion>
      </div>
    );
  }
  if (s.type === 'steps') {
    return (
      <div className="cp-steps">
        {s.heading && <h2>{s.heading}</h2>}
        <Reveal className="cp-steps-grid">
          {(s.items || []).map((it, i) => (
            <div className="cp-step" key={i}><span className="cp-step-n tnum">{String(i + 1).padStart(2, '0')}</span><h3>{it.t}</h3><p>{it.d}</p></div>
          ))}
        </Reveal>
      </div>
    );
  }
  if (s.type === 'quote') {
    return <blockquote className="cp-quote"><p>{s.quote}</p>{s.cite && <cite>{s.cite}</cite>}</blockquote>;
  }
  if (s.type === 'table') {
    /* #16B: the condition studies were flattened from a real 4-column table into a
       bare caps list. Restored as a table. Cells render markdown links where the
       source has real paper URLs; where the scrape kept only an Author/Year
       citation, that citation shows as text (no fabricated URL). */
    return (
      <div className="cp-table-wrap">
        {s.heading && <h2>{s.heading}</h2>}
        <div className="cp-table-scroll">
          {/* study link-grids are a layout table for a flat alphabetical link list
              (no real column headers) -> role=presentation drops table semantics
              so AT reads a link sequence, and the "no headers" rule doesn't fire. */}
          {/* Codex deep-responsive audit 2026-07-21, finding 2: on phone the
              4-column evidence table showed only its first two columns behind
              an undiscoverable horizontal scroll - and the hidden columns held
              the actual findings. Columned tables now carry per-cell labels so
              <=600px can restack every row into a labeled card (index.scss);
              the studies link-grid (no real columns) keeps its layout. */}
          <table
            className={'cp-table' + (s.variant ? ' cp-table--' + s.variant : '') + (s.columns ? ' cp-table--labeled' : '')}
            role={s.variant === 'studies' ? 'presentation' : undefined}
          >
            {s.columns && <thead><tr>{s.columns.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>}
            <tbody>
              {(s.rows || []).map((row, ri) => (
                <tr key={ri}>{row.map((cell, ci) => <td key={ci} data-label={s.columns ? s.columns[ci] : undefined}>{rich(cell)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
  if (s.type === 'links') {
    // #34: manual groups carry a real PDF-cover image -> render it as a
    // drop-shadowed cover thumbnail beside the language download links (the live
    // site shows covers, not a bare text list). Plain link lists are unchanged.
    if (s.cover) {
      return (
        <div className="cp-manual">
          {s.heading && <h2>{s.heading}</h2>}
          <div className="cp-manual-row">
            <div className="cp-manual-cover">
              <img {...imgProps(asUrl(s.cover), '(max-width: 720px) 45vw, 280px')} alt={s.coverAlt || (s.heading ? s.heading + ' manual cover' : 'Manual cover')} loading="lazy" onError={hideOnError('.cp-manual-cover')} />
            </div>
            <ul className="cp-manual-links">
              {(s.items || []).map((it, i) => (
                it.href
                  ? <li key={i}><a href={it.href} target="_blank" rel="noreferrer">{it.label} <ArrowRight size={16} /></a></li>
                  : <li key={i}><span className="cp-manual-soon">{it.label}</span></li>
              ))}
            </ul>
          </div>
        </div>
      );
    }
    return (
      <div className="cp-links">
        {s.heading && <h2>{s.heading}</h2>}
        <ul>{(s.items || []).map((it, i) => <li key={i}><a href={it.href} target="_blank" rel="noreferrer">{it.label} <ArrowRight size={16} /></a></li>)}</ul>
      </div>
    );
  }
  return (
    <div className="cp-prose">
      {s.heading && <h2>{s.heading}</h2>}
      {(s.paras || []).map((p, i) => <p key={i}>{rich(p)}</p>)}
    </div>
  );
}

function Figure({ img, variant }) {
  if (!img) return null;
  return (
    <figure className={'cp-figure' + (variant ? ' cp-figure--' + variant : '')}>
      <div className="cp-frame"><img {...imgProps(asUrl(img.src), '(max-width: 720px) 92vw, 720px')} alt={img.alt || ''} loading="lazy" onError={hideOnError('.cp-figure')} /></div>
      {img.alt && <figcaption className="cp-figcap">{img.alt}</figcaption>}
    </figure>
  );
}

/* Presentation aids, all DERIVED from the verbatim JSON (never fabricated):
   reading time from word count, byline from an existing "Written ... by X" line,
   reference count from the References link list. */
function bylineOf(d) {
  // only a short standalone credit line ("Written ... by NAME"), never a mid-body
  // sentence that happens to contain "written by" (e.g. citing a review's authors)
  const re = /^written\b.*\bby\s+([A-Z][^.\n]{1,50}?)\.?$/i;
  for (const s of d.sections || []) {
    for (const p of (s.paras || [])) {
      const t = String(p).trim();
      if (wordCount(t) > 12) continue;
      const m = re.exec(t);
      if (m) return m[1].trim();
    }
  }
  return null;
}

function readStats(d) {
  let words = 0; let refs = 0;
  for (const s of d.sections || []) {
    (s.paras || []).forEach((p) => { words += wordCount(p); });
    if (s.quote) words += wordCount(s.quote);
    (s.items || []).forEach((it) => {
      ['q', 'a', 't', 'd'].forEach((k) => { if (it[k]) words += wordCount(it[k]); });
    });
    if (s.type === 'links' && /reference/i.test(s.heading || '')) refs = (s.items || []).length;
  }
  return { min: Math.max(1, Math.round(words / 220)), refs };
}

function relatedOf(slug, kind) {
  const all = Object.values(bySlug).filter((x) => (x.kind === 'article' || x.kind === 'interview') && x.slug !== slug);
  all.sort((a, b) => {
    const ak = a.kind === kind ? 0 : 1; const bk = b.kind === kind ? 0 : 1;
    if (ak !== bk) return ak - bk;
    return a.slug < b.slug ? -1 : 1;
  });
  return all.slice(0, 3);
}

function EditorialPage({ d, slug }) {
  const rootRef = useRef(null);
  const [activeId, setActiveId] = useState(null);

  const sections = d.sections || [];
  // #31: consistency - give the main content block a Contents entry so EVERY
  // interview gets the same Contents (+ References) sidebar. Ray Peat had one only
  // because his sections happened to be headed; the others were mostly un-headed
  // prose/qa and fell below the >1 threshold. No content invented - the existing
  // first content section is simply labelled where it has no heading of its own.
  const toc = useMemo(() => {
    const hasMainHeading = sections.some((s) => /^(interview|q\s*&\s*a|questions|the interview)\b/i.test((s.heading || '').trim()));
    let namedFirst = hasMainHeading;
    return sections
      .map((s, i) => {
        let label = (s.heading || '').trim();
        if (!label && !namedFirst && (s.type === 'qa' || s.type === 'prose')) {
          label = d.kind === 'interview' ? 'The interview' : 'Introduction';
          namedFirst = true;
        }
        return { id: 'sec-' + i, label };
      })
      .filter((t) => t.label);
  }, [d]);
  const { min, refs } = useMemo(() => readStats(d), [d]);
  const byline = useMemo(() => bylineOf(d), [d]);
  const related = useMemo(() => relatedOf(slug, d.kind), [slug, d]);

  const hero = (d.images || []).find((im) => im.placement === 'hero');
  const inlineImgs = (d.images || []).filter((im) => im.placement === 'inline');
  // spread inline figures evenly through the body so real imagery fills the column
  const figAfter = {};
  if (inlineImgs.length && sections.length) {
    inlineImgs.forEach((img, k) => {
      const at = Math.min(sections.length - 1, Math.round(((k + 1) * sections.length) / (inlineImgs.length + 1)) - 1);
      if (figAfter[at] === undefined) figAfter[at] = img; else figAfter[Math.min(sections.length - 1, at + 1)] = img;
    });
  }

  // reading-progress: scroll-POSITION driven (not a free-running animation), rAF-throttled
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = root.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const total = rect.height - vh;
      const passed = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      const p = total > 0 ? passed / total : 0;
      root.style.setProperty('--cp-progress', String(Math.min(1, Math.max(0, p))));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [slug]);

  // scrollspy: highlight the contents entry for the section nearest the top
  useEffect(() => {
    const secs = Array.from(document.querySelectorAll('.cp-main .cp-sec[id]'));
    if (!secs.length) return undefined;
    const io = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis[0]) setActiveId(vis[0].target.id);
    }, { rootMargin: '-18% 0px -72% 0px', threshold: 0 });
    secs.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [slug]);

  const onTocClick = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setActiveId(id);
  };

  return (
    <article ref={rootRef} className={'cpage cpage--' + d.kind + ' is-editorial'}>
      <div className="cp-progress" aria-hidden="true" />

      {/* brief 55 finding 1: the masthead used to hold all text in the left ~40%
          with the right half of the first viewport empty, the portrait sitting
          full-width below two loose gaps. With a hero image the masthead is now
          a two-column spread - text left, portrait right - which fills the void
          and tightens the opening rhythm (findings 1, 4, 23). */}
      <section className="section no-rule cp-masthead">
        <div className="wrap">
          <div className={'cp-masthead-grid' + (hero ? ' has-media' : '')}>
            <div className="cp-masthead-inner">
              <p className="eyebrow">{d.eyebrow}</p>
              <h1>{d.title}</h1>
              {d.intro && <p className="lead cp-intro">{d.intro}</p>}
              <div className="cp-meta">
                {byline && <span className="cp-meta-item">By <b>{byline}</b></span>}
                {!byline && <span className="cp-meta-item">{d.kind === 'interview' ? 'Interview' : 'Article'}</span>}
                <span className="cp-meta-item">{min} min read</span>
                {refs > 0 && <span className="cp-meta-item">{refs} references</span>}
              </div>
            </div>
            {hero && (
              <div className="cp-masthead-media">
                <Figure img={hero} variant="hero" />
              </div>
            )}
          </div>
        </div>
      </section>

      {ARTICLE_MECH[slug] && <PinnedMech {...ARTICLE_MECH[slug]} viewports={1.6} />}

      <section className="section no-rule cp-shellwrap"><div className="wrap">
        <div className="cp-sheet">
          <div className={'cp-shell' + (toc.length > 1 ? '' : ' cp-shell--norail')}>
            {toc.length > 1 && (
              <aside className="cp-rail" aria-label="Table of contents">
                <nav className="cp-toc" aria-label="Contents">
                  <p className="cp-toc-label">Contents</p>
                  <ol>
                    {toc.map((t, i) => (
                      <li key={t.id}>
                        <a
                          href={'#' + t.id}
                          className={activeId === t.id ? 'is-active' : ''}
                          onClick={(e) => onTocClick(e, t.id)}
                        >
                          <span className="cp-toc-n tnum">{String(i + 1).padStart(2, '0')}</span>
                          <span className="cp-toc-t">{t.label}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </aside>
            )}
            <div className="cp-main">
              {sections.map((s, i) => (
                <React.Fragment key={i}>
                  <div className="cp-sec" id={'sec-' + i}><Section s={s} /></div>
                  {figAfter[i] && <Figure img={figAfter[i]} />}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </div></section>

      {related.length > 0 && (
        <section className="section cp-related"><div className="wrap">
          <p className="eyebrow">Keep reading</p>
          <h2>Related articles and interviews</h2>
          <div className="cp-related-grid">
            {related.map((r) => {
              const img = (r.images || [])[0];
              return (
                <RouterLink key={r.slug} className="cp-rel-card" to={'/science/' + r.slug}>
                  {img && <span className="cp-rel-media"><img {...imgProps(asUrl(img.src), '(max-width: 720px) 30vw, 220px')} alt={img.alt || ''} loading="lazy" onError={hideOnError('.cp-rel-media')} /></span>}
                  <span className="cp-rel-body">
                    <span className="cp-rel-kind">{r.kind === 'interview' ? 'Interview' : 'Article'}</span>
                    <h3>{r.title}</h3>
                    <span className="cp-rel-go">Read <ArrowRight size={16} /></span>
                  </span>
                </RouterLink>
              );
            })}
          </div>
        </div></section>
      )}
    </article>
  );
}

export default function ContentPage({ slug: fixedSlug }) {
  const params = useParams();
  const slug = fixedSlug || params.slug;
  const d = bySlug[slug];
  if (!d) {
    return (
      <section className="section"><div className="wrap">
        <p className="eyebrow">Not found</p>
        <h1>That page does not exist.</h1>
        <p className="lead" style={{ marginTop: sp('05') }}><RouterLink to="/">Back to the start</RouterLink></p>
      </div></section>
    );
  }

  if (d.kind === 'article' || d.kind === 'interview') {
    return <EditorialPage d={d} slug={slug} />;
  }

  // policy / company / faq / hub: simple single-measure layout; LONG policies
  // (Terms / Privacy) get a contents sidebar (#33) reusing the editorial cp-rail.
  const hero = (d.images || []).find((im) => im.placement === 'hero');
  const ptoc = (d.sections || [])
    .map((s, i) => ({ id: 'sec-' + i, label: (s.heading || '').trim() }))
    .filter((t) => t.label);
  const withRail = d.kind === 'policy' && ptoc.length >= 5;
  return (
    <article className={'cpage cpage--' + d.kind}>
      {/* brief 49: policy-page headers are centred so they line up with the
          centered content card below (shipping / returns / terms / privacy).
          brief 47: the FAQ opens the same way - straight into the questions
          under a clean centred title, no cropped header image. */}
      <section className={'section no-rule cp-hero' + (d.kind === 'policy' || d.kind === 'faq' ? ' cp-hero--center' : '')}>
        <div className="wrap">
          <p className="eyebrow">{d.eyebrow}</p>
          <h1>{d.title}</h1>
          {d.intro && <p className="lead cp-intro">{d.intro}</p>}
        </div>
      </section>
      {/* Maurits 2026-07-23 About redo: NO cover-cropped photo-strip header on
          About - the page opens typographically (title + the kytos line). */}
      {hero && d.kind !== 'faq' && slug !== 'about' && (
        <section className="section no-rule cp-heromedia"><div className="wrap">
          {/* SNAPSHOT perf: the masthead figure is the article LCP element -
              eager + high priority, never lazy */}
          <figure className="cp-frame"><img {...imgProps(asUrl(hero.src), '(max-width: 720px) 92vw, 860px')} alt={hero.alt || ''} fetchpriority="high" /></figure>
        </div></section>
      )}
      {slug === 'about' && (
        <section className="section no-rule about-name">
          <div className="wrap">
            <p className="eyebrow">What the name means</p>
            <p className="lead about-name-line">Cyto is the Greek <b>kytos</b>: the cell. Red and near-infrared light, 660 and 850 nm, is the band the research follows into tissue toward the cell - and the mitochondria most often named as its absorption site. LED is the instrument that makes that band repeatable.</p>
          </div>
        </section>
      )}
      {slug === 'about' ? (
        /* Maurits 2026-07-24 evening ("absolute nonsensical garbage, make a
           sensible page, use the current one as a baseline"): the eclipse
           SCRUB is gone (its 160vh runway read as a broken orange blob over
           dead space on a short page). One calm flow now: mission -> the two
           instruments as a STATIC band -> engineering as a copy+figure split
           -> the founding story. Everything on the same themed sheets as the
           rest of the site. */
        <>
          <section className="section cp-body"><div className="wrap cp-measure">
            {d.sections[0] && <Section s={d.sections[0]} />}
          </div></section>
          <section className="section no-rule about-inst"><div className="wrap">
            <p className="eyebrow">The two instruments</p>
            <h2>The sun for your day, <b>the moon for your night.</b></h2>
            <div className="about-inst-grid">
              <RouterLink to="/panels" className="about-inst-card about-inst-card--sun">
                <span className="about-inst-disc" aria-hidden="true" />
                <h3>The sun · panels</h3>
                <p>The warm 660 and 850 nm band, on demand, while you recover. Real measured irradiance from the 43 W Zero to the 506 W Pentaplex.</p>
                <span className="go">Panels <ArrowRight size={16} /></span>
              </RouterLink>
              <RouterLink to="/glasses" className="about-inst-card about-inst-card--moon">
                <span className="about-inst-disc" aria-hidden="true" />
                <h3>The moon · glasses</h3>
                <p>When the sun sets, CytoSleep removes the wakeful light below 580 nm so your evening stops fighting your melatonin.</p>
                <span className="go">Glasses <ArrowRight size={16} /></span>
              </RouterLink>
            </div>
            <p className="cite about-inst-cite">One rhythm, two instruments.</p>
          </div></section>
          {/* Maurits 2026-07-24: About is PEOPLE-FREE (the circle photo was a
              glasses-page affiliate shot mislabeled "founder" in the content
              pour - truth rule). The centrepiece is ENGINEERING: the One head
              exploded layer by layer, rendered in Blender from the verified
              lattice geometry (ledpattern.js), turning slowly. */}
          <section className="section no-rule about-eng"><div className="wrap">
            <div className="about-eng-split">
              <div className="about-eng-copy">
                <p className="eyebrow">Engineered, not assembled</p>
                <h2>One head, <b>layer by layer.</b></h2>
                <p className="lead">Chassis, board, lens: and between them the 70-diode lattice every CytoLED head carries, 660 and 850 nm in their real diagonal chains. The animation is rendered from the same verified geometry the product pages animate - nothing decorative, nothing invented.</p>
              </div>
              <figure className="about-eng-fig">
                <SectionVideo
                  src="forge-assets/video/about/led-exploded.mp4"
                  webm="forge-assets/video/about/led-exploded.webm"
                  poster="forge-assets/video/about/led-exploded-poster.jpg"
                />
                <figcaption className="pmech-cap">The One head, exploded. Blender render from the measured lattice.</figcaption>
              </figure>
            </div>
          </div></section>
          <section className="section cp-body"><div className="wrap cp-measure">
            {(d.sections || []).slice(1).map((s, i) => <Section key={i} s={s} />)}
          </div></section>
        </>
      ) : withRail ? (
        <section className="section no-rule cp-shellwrap"><div className="wrap">
          <div className="cp-shell">
            <aside className="cp-rail" aria-label="Table of contents">
              <nav className="cp-toc" aria-label="Contents">
                <p className="cp-toc-label">Contents</p>
                <ol>
                  {/* brief 15: the app is HASH-routed, so a bare href="#sec-N" is
                      swallowed by the router and never scrolls (the filed dead
                      Terms links). Same preventDefault + scrollIntoView as the
                      editorial rail. href = the page's own route so middle-click /
                      open-in-new-tab lands on this page, never a #sec-N 404
                      (GPT-5.5 sanity flag). */}
                  {ptoc.map((t, i) => (
                    <li key={t.id}>
                      <a
                        href={window.location.hash || '#'}
                        onClick={(e) => {
                          e.preventDefault();
                          const el = document.getElementById(t.id);
                          if (!el) return;
                          const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                          el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
                        }}
                      >
                        <span className="cp-toc-n tnum">{String(i + 1).padStart(2, '0')}</span>
                        <span className="cp-toc-t">{t.label}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </aside>
            <div className="cp-main">
              {(d.sections || []).map((s, i) => (
                <div className="cp-sec" id={'sec-' + i} key={i}><Section s={s} /></div>
              ))}
            </div>
          </div>
        </div></section>
      ) : (
        <section className="section cp-body"><div className="wrap cp-measure">
          {(d.sections || []).map((s, i) => <Section key={i} s={s} />)}
        </div></section>
      )}
    </article>
  );
}
