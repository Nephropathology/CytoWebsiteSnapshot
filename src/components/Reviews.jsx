import React from 'react';
import { imgProps } from '../imgset.js';
import { REVIEWS } from '../realdata.js';

/* ONE review component used on every page. Natural masonry WALL (CSS columns) where
   real reviews of different lengths pack together as they fall, like an authentic feed.
   Real verbatim quotes + real photos only (no fabricated stars/dates). INTEGRITY (A13/A24):
   these reviewers are AFFILIATES, not verified buyers, so the cue reads "Affiliate" (honest),
   never "Verified buyer" (which would be a false trust claim). */
function Avatar({ t }) {
  const initials = t.name.split(/[ ,]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  if (!t.img && !t.cdn) return <div className="rv-ava rv-ava--initials" aria-hidden="true">{initials}</div>;
  return (
    <img className="rv-ava" {...imgProps(t.img || t.cdn, '96px')} alt={t.name} loading="lazy" referrerPolicy="no-referrer"
      onError={(e) => { if (t.cdn && e.currentTarget.src !== t.cdn) e.currentTarget.src = t.cdn; }} />
  );
}

export default function Reviews({ count = REVIEWS.length }) {
  const list = REVIEWS.slice(0, count);
  return (
    <div className="rv-wall">
      {list.map((t) => (
        <figure className="rv-card" key={t.name}>
          <div className="rv-head">
            <Avatar t={t} />
            <figcaption><span className="rv-name">{t.name}</span><span className="rv-role">{t.role}</span></figcaption>
          </div>
          <blockquote className="rv-quote">{t.quote}</blockquote>
          <div className="rv-foot">
            <span className="rv-verified">Affiliate</span>
            <span className="rv-badge">{t.badge}</span>
          </div>
        </figure>
      ))}
    </div>
  );
}
