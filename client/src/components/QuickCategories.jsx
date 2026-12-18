import React from 'react';
import { QUICK_CATEGORIES } from '../config/siteConfig.js';
import Reveal from './Reveal.jsx';

export default function QuickCategories({ cats = [], onPickCategory, onFilterQuery }) {
  const handleSelect = (item) => {
    if (item.target) {
      document.querySelector(item.target)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const matched = cats.find((c) => c.slug === item.catSlug);
    if (matched) {
      onPickCategory?.(String(matched.id));
    } else if (item.fallbackQuery) {
      onFilterQuery?.(item.fallbackQuery);
    } else {
      onPickCategory?.('all');
    }
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="quick-cats-section" aria-label="Browse categories">
      <div className="container">
        <Reveal className="quick-cats-grid">
          {QUICK_CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              className="quick-cat-item"
              onClick={() => handleSelect(item)}
            >
              {item.type === 'badge' ? (
                <span className="quick-cat-circle is-text" style={{ background: item.badgeColor }}>
                  <span>{item.badgeText}</span>
                </span>
              ) : (
                <span className="quick-cat-circle">
                  <img src={item.icon} alt="" loading="lazy" />
                </span>
              )}
              <span className="quick-cat-label">{item.label}</span>
            </button>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
