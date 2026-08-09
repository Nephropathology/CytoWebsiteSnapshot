import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@carbon/react';
import { ArrowRight } from '@carbon/icons-react';
import SectionVideo from './SectionVideo.jsx';

/* VARIANT C "Cinematic" hero, full-bleed REAL footage with a glassmorphic statement
   card over it. No dial, no spectrum, no geometric bg: the film IS the background.
   The most "scrolling-through-a-movie" opening. */
export default function CinematicHero({ video, eyebrow, title, sub, ctas = [], compact = false }) {
  const nav = useNavigate();
  return (
    <section className={'cine-hero' + (compact ? ' cine-hero--compact' : '')}>
      <SectionVideo src={video.mp4} webm={video.webm} poster={video.poster} className="cine-bg" />
      <div className="cine-scrim" aria-hidden="true" />
      <div className="cine-copy">
        <div className="cine-card glass">
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          {sub && <p className="lead">{sub}</p>}
          {ctas.length > 0 && (
            <div className="cine-actions">
              {ctas.map((c, i) => (
                <Button key={i} size="lg" kind={i === 0 ? 'primary' : 'tertiary'} renderIcon={ArrowRight} onClick={() => nav(c.to)}>{c.label}</Button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
