import React, { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/useMotion.js';
import Cover from './Cover.jsx';
import Reveal from './Reveal.jsx';

function availabilityText(status) {
  if (status === 'available') return 'Available in store';
  if (status === 'unavailable') return 'Currently unavailable';
  return 'Confirm availability with branch';
}

export default function BookShowcase({ books = [], onDetails, onReserve }) {
  const showcaseBooks = books.slice(0, 7);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (activeIndex >= showcaseBooks.length) setActiveIndex(0);
  }, [showcaseBooks.length, activeIndex]);

  useEffect(() => {
    if (reduced || paused || showcaseBooks.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((idx) => (idx + 1) % showcaseBooks.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, [reduced, paused, showcaseBooks.length]);

  if (!showcaseBooks.length) return null;

  const activeBook = showcaseBooks[activeIndex] || showcaseBooks[0];
  const prev = () => setActiveIndex((idx) => (idx - 1 + showcaseBooks.length) % showcaseBooks.length);
  const next = () => setActiveIndex((idx) => (idx + 1) % showcaseBooks.length);

  const onStageKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      prev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      next();
    }
  };

  return (
    <section className="section showcase-section" id="showcase" aria-label="Interactive Book Showcase">
      <div className="container">
        <Reveal className="section-heading showcase-head">
          <div>
            <span className="eyebrow">THE BOOK EXPERIENCE</span>
            <h2>Curated from our shelves</h2>
          </div>
          <div className="showcase-controls">
            <button
              type="button"
              className="circle-nav"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
              title={paused ? 'Play slideshow' : 'Pause slideshow'}
            >
              {paused ? '▶' : '❚❚'}
            </button>
            <button type="button" className="circle-nav" onClick={prev} aria-label="Previous book">
              ←
            </button>
            <span className="showcase-counter">
              {String(activeIndex + 1).padStart(2, '0')} / {String(showcaseBooks.length).padStart(2, '0')}
            </span>
            <button type="button" className="circle-nav" onClick={next} aria-label="Next book">
              →
            </button>
          </div>
        </Reveal>

        <div
          className="showcase-layout"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <div
            className="showcase-stage"
            tabIndex={0}
            onKeyDown={onStageKeyDown}
            role="region"
            aria-roledescription="carousel"
            aria-label="3D book cover slideshow — use left and right arrows to browse"
          >
            <div className="showcase-pedestal" aria-hidden="true" />
            {showcaseBooks.map((book, index) => {
              const total = showcaseBooks.length;
              // Forward distance from activeIndex: 0 = front, 1 = next in queue, total-1 = just moved behind
              const forward = (index - activeIndex + total) % total;
              const isCenter = forward === 0;
              const isJustPassed = forward === total - 1;
              const isNextUp = forward === 1;
              const isSecondUp = forward === 2;

              let roleClass = 'is-hidden';
              let z = 1;
              if (isCenter) {
                roleClass = 'is-center';
                z = 20;
              } else if (isJustPassed) {
                roleClass = 'is-passed';
                z = 12;
              } else if (isNextUp) {
                roleClass = 'is-next';
                z = 15;
              } else if (isSecondUp) {
                roleClass = 'is-queued';
                z = 10;
              }

              return (
                <button
                  key={book.id}
                  type="button"
                  className={`showcase-book ${roleClass}`}
                  style={{ zIndex: z }}
                  onClick={() => (isCenter ? onDetails(book) : setActiveIndex(index))}
                  aria-label={isCenter ? `View details for ${book.title}` : `Bring ${book.title} to front`}
                  aria-current={isCenter ? 'true' : undefined}
                >
                  <Cover p={book} />
                </button>
              );
            })}
          </div>

          <div className="showcase-info" aria-live="polite">
            <div className="showcase-info-kicker">
              <span>{activeBook.categoryPath?.map((c) => c.name).join(' · ') || 'Books'}</span>
              {activeBook.badge && <em>{activeBook.badge}</em>}
            </div>
            <h3>{activeBook.title}</h3>
            <p className="showcase-author">By {activeBook.author || 'Websters Selection'}</p>
            {activeBook.publisher && <p className="showcase-meta-line">Publisher: <strong>{activeBook.publisher}</strong></p>}
            {activeBook.grade && <p className="showcase-meta-line">Level: <strong>{activeBook.grade}</strong></p>}
            {activeBook.description && <p className="showcase-desc">{activeBook.description}</p>}
            <div className="showcase-availability">
              <span className={`avail-dot avail-${activeBook.availability || 'check'}`} />
              <span>{availabilityText(activeBook.availability)}</span>
            </div>
            <div className="showcase-actions">
              <button
                type="button"
                className="btn primary"
                disabled={activeBook.availability === 'unavailable'}
                onClick={() => onReserve(activeBook)}
              >
                Reserve title <span aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                className="btn outline"
                onClick={() => onDetails(activeBook)}
              >
                Full details
              </button>
            </div>
            <div className="showcase-dots" role="tablist" aria-label="Select featured book">
              {showcaseBooks.map((book, idx) => (
                <button
                  key={book.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={book.title}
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
