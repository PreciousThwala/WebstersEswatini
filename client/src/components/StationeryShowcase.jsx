import React, { useEffect, useState } from 'react';
import { STATIONERY_SLIDESHOW } from '../config/siteConfig.js';
import { usePrefersReducedMotion } from '../hooks/useMotion.js';
import Reveal from './Reveal.jsx';

export default function StationeryShowcase({ cats = [], onPickCategory, onFilterQuery }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced || paused || STATIONERY_SLIDESHOW.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((idx) => (idx + 1) % STATIONERY_SLIDESHOW.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [reduced, paused]);

  const activeItem = STATIONERY_SLIDESHOW[activeIndex];
  const prev = () => setActiveIndex((idx) => (idx - 1 + STATIONERY_SLIDESHOW.length) % STATIONERY_SLIDESHOW.length);
  const next = () => setActiveIndex((idx) => (idx + 1) % STATIONERY_SLIDESHOW.length);

  const openStationery = () => {
    const stationeryCat = cats.find((c) => c.slug === 'stationery' && c.parentId === null);
    if (stationeryCat) onPickCategory?.(String(stationeryCat.id));
    else onFilterQuery?.(activeItem.query);
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="section stationery-showcase-section" id="stationery-showcase" aria-label="Stationery Slideshow">
      <div className="container">
        <Reveal className="section-heading">
          <div>
            <span className="eyebrow">WRITING, OFFICE &amp; SCHOOL ESSENTIALS</span>
            <h2>Stationery Showcase</h2>
          </div>
          <div className="showcase-controls">
            <button
              type="button"
              className="circle-nav"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Play stationery slideshow' : 'Pause stationery slideshow'}
            >
              {paused ? '▶' : '❚❚'}
            </button>
            <button type="button" className="circle-nav" onClick={prev} aria-label="Previous stationery item">
              ←
            </button>
            <span className="showcase-counter">
              {String(activeIndex + 1).padStart(2, '0')} / {String(STATIONERY_SLIDESHOW.length).padStart(2, '0')}
            </span>
            <button type="button" className="circle-nav" onClick={next} aria-label="Next stationery item">
              →
            </button>
          </div>
        </Reveal>

        <div
          className="stationery-slide-layout"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="stationery-stage">
            {STATIONERY_SLIDESHOW.map((item, idx) => {
              const total = STATIONERY_SLIDESHOW.length;
              const forward = (idx - activeIndex + total) % total;
              const isCenter = forward === 0;
              const isNext = forward === 1;
              const isPassed = forward === total - 1;
              let roleClass = 'is-hidden';
              let z = 1;
              if (isCenter) { roleClass = 'is-center'; z = 20; }
              else if (isNext) { roleClass = 'is-next'; z = 14; }
              else if (isPassed) { roleClass = 'is-passed'; z = 10; }

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`stationery-slide-card ${roleClass}`}
                  style={{ zIndex: z }}
                  onClick={() => (isCenter ? openStationery() : setActiveIndex(idx))}
                  aria-label={item.title}
                >
                  <img src={item.image} alt={item.title} loading="lazy" />
                </button>
              );
            })}
          </div>

          <div className="showcase-info" aria-live="polite">
            <div className="showcase-info-kicker">
              <span>{activeItem.category}</span>
              <em>In Store</em>
            </div>
            <h3>{activeItem.title}</h3>
            <p className="showcase-desc">{activeItem.description}</p>
            <div className="showcase-actions">
              <button type="button" className="btn primary" onClick={openStationery}>
                Browse Stationery <span aria-hidden="true">→</span>
              </button>
            </div>
            <div className="showcase-dots" role="tablist" aria-label="Select stationery slide">
              {STATIONERY_SLIDESHOW.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={item.title}
                  className={`showcase-dot ${idx === activeIndex ? 'is-active' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
