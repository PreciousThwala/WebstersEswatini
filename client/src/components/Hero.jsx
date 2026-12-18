import React, { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/useMotion.js';
import Cover from './Cover.jsx';

const FULL_LINE_1 = 'Crafting Success Stories,';
const FULL_LINE_2 = 'One Page at a Time!';
const TOTAL_CHARS = FULL_LINE_1.length + FULL_LINE_2.length;

export default function Hero({ entered, featuredBooks = [], onInspectBook }) {
  const reduced = usePrefersReducedMotion();
  const [charCount, setCharCount] = useState(reduced ? TOTAL_CHARS : 0);
  const [phase, setPhase] = useState('typing'); // 'typing' | 'hold' | 'clearing'
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  useEffect(() => {
    if (reduced || heroPaused || featuredBooks.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setHeroIndex((idx) => (idx + 1) % featuredBooks.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [reduced, heroPaused, featuredBooks.length]);

  useEffect(() => {
    if (reduced) {
      setCharCount(TOTAL_CHARS);
      return undefined;
    }

    let timer;
    if (phase === 'typing') {
      if (charCount < TOTAL_CHARS) {
        timer = window.setTimeout(() => setCharCount((c) => c + 1), 46);
      } else {
        timer = window.setTimeout(() => setPhase('hold'), 2600);
      }
    } else if (phase === 'hold') {
      setPhase('clearing');
    } else if (phase === 'clearing') {
      if (charCount > 0) {
        timer = window.setTimeout(() => setCharCount((c) => Math.max(0, c - 2)), 24);
      } else {
        timer = window.setTimeout(() => setPhase('typing'), 350);
      }
    }

    return () => window.clearTimeout(timer);
  }, [charCount, phase, reduced]);

  const line1Text = FULL_LINE_1.slice(0, Math.min(charCount, FULL_LINE_1.length));
  const line2Text = charCount > FULL_LINE_1.length
    ? FULL_LINE_2.slice(0, charCount - FULL_LINE_1.length)
    : '';
  const cursorOnLine1 = charCount <= FULL_LINE_1.length;

  const totalBooks = featuredBooks.length;
  const primary = totalBooks ? featuredBooks[heroIndex % totalBooks] : null;
  const secondary = totalBooks > 1 ? featuredBooks[(heroIndex + 1) % totalBooks] : null;
  const tertiary = totalBooks > 2 ? featuredBooks[(heroIndex + 2) % totalBooks] : null;

  return (
    <section className={`hero ${entered ? 'is-entered' : ''}`} id="top">
      <div className="hero-grid-bg" aria-hidden="true" />
      <div className="hero-orb" aria-hidden="true" />
      <div className="container hero-in">
        <div className="hero-copy">
          <span className="eyebrow hero-stagger-1">ESWATINI’S EDUCATIONAL &amp; LITERARY HOUSE</span>
          <h1
            className="hero-slogan-heading"
            aria-label="Crafting Success Stories, One Page at a Time!"
          >
            <span className="slogan-line" aria-hidden="true">
              <span className="slogan-ghost">{FULL_LINE_1}</span>
              <span className="slogan-typed-layer">
                <span className="slogan-typed">{line1Text}</span>
                {cursorOnLine1 && !reduced && <span className="slogan-cursor" />}
              </span>
            </span>
            <span className="slogan-line slogan-line-two" aria-hidden="true">
              <span className="slogan-ghost">{FULL_LINE_2}</span>
              <span className="slogan-typed-layer">
                <span className="slogan-typed">{line2Text}</span>
                {!cursorOnLine1 && !reduced && <span className="slogan-cursor" />}
              </span>
              <span className="slogan-underline is-live" />
            </span>
          </h1>
          <p className="hero-lead hero-stagger-3">
            Textbooks, international fiction, stationery, laboratory science equipment, and classroom resources — curated across six branches in Eswatini.
          </p>
          <div className="hero-cta hero-stagger-4">
            <a className="btn primary" href="#shop">
              Explore the collection <span aria-hidden="true">→</span>
            </a>
            <a className="btn outline" href="#stores">
              Find your nearest store
            </a>
          </div>
          <div className="hero-pillars hero-stagger-5" aria-label="Websters pillars">
            <div><strong>4</strong><span>Core Departments</span></div>
            <div><strong>6</strong><span>Branches Nationwide</span></div>
            <div><strong>20+</strong><span>Global Publishers</span></div>
          </div>
        </div>

        <div
          className="hero-stage"
          aria-label="Featured Websters titles slideshow"
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
        >
          {tertiary && (
            <button
              type="button"
              className="hero-book-layer layer-back"
              onClick={() => onInspectBook?.(tertiary)}
              aria-label={`Inspect ${tertiary.title}`}
            >
              <div key={tertiary.id} className="hero-slide-inner">
                <Cover p={tertiary} />
              </div>
            </button>
          )}
          {secondary && (
            <button
              type="button"
              className="hero-book-layer layer-side"
              onClick={() => onInspectBook?.(secondary)}
              aria-label={`Inspect ${secondary.title}`}
            >
              <div key={secondary.id} className="hero-slide-inner">
                <Cover p={secondary} />
              </div>
            </button>
          )}
          {primary ? (
            <button
              type="button"
              className="hero-book-layer layer-main"
              onClick={() => onInspectBook?.(primary)}
              aria-label={`Inspect ${primary.title}`}
            >
              <div key={primary.id} className="hero-slide-inner">
                <Cover p={primary} />
                <div className="hero-book-caption">
                  <span>FEATURED IN STORE</span>
                  <strong>{primary.title}</strong>
                  <small>{primary.author}</small>
                </div>
              </div>
            </button>
          ) : (
            <div className="hero-book-layer layer-main placeholder-editorial">
              <div className="editorial-plate">
                <span>THE WEBSTERS EDIT</span>
                <strong>Books · Stationery · Science</strong>
                <small>Eswatini</small>
              </div>
            </div>
          )}
          <div className="hero-seal" aria-hidden="true">
            <strong>W</strong>
            <small>WEBSTERS</small>
          </div>
        </div>
      </div>
    </section>
  );
}
