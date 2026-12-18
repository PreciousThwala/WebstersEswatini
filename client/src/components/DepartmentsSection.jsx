import React from 'react';
import { DEPARTMENTS, PROMO_BANNERS } from '../config/siteConfig.js';
import Reveal from './Reveal.jsx';

export default function DepartmentsSection({ cats = [], active, onPick, onFilterQuery }) {
  const topCategories = cats.filter((item) => item.parentId === null);
  let selectedRoot = cats.find((item) => String(item.id) === String(active));
  while (selectedRoot?.parentId) {
    selectedRoot = cats.find((item) => item.id === selectedRoot.parentId);
  }

  return (
    <section className="section departments-section" id="departments">
      <div className="container">
        <Reveal className="section-heading">
          <div>
            <span className="eyebrow">FOUR PRIMARY DEPARTMENTS</span>
            <h2>Everything learners &amp; institutions need</h2>
          </div>
          <a className="text-link" href="#shop">Explore full catalogue →</a>
        </Reveal>

        <div className="departments-grid">
          {DEPARTMENTS.map((dept, index) => {
            const matchedCat = topCategories.find((c) => c.slug === dept.slug);
            const isSelected = matchedCat && selectedRoot?.id === matchedCat.id;

            return (
              <Reveal key={dept.slug} delay={index * 70}>
                <button
                  type="button"
                  className={`dept-card ${isSelected ? 'is-selected' : ''}`}
                  style={{ '--dept-accent': dept.accent, '--dept-surface': dept.surface }}
                  onClick={() => {
                    if (matchedCat) onPick(matchedCat.id);
                    else onPick('all');
                    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <div className="dept-top">
                    <span className="dept-kicker">{dept.kicker}</span>
                    <div className="dept-icon-circle">
                      <img src={dept.icon} alt="" loading="lazy" />
                    </div>
                  </div>
                  <div className="dept-body">
                    <h3>{dept.title}</h3>
                    <p>{dept.subtitle}</p>
                    <small>{dept.detail}</small>
                  </div>
                  <div className="dept-foot">
                    <span>Browse {dept.title.toLowerCase()}</span>
                    <span className="dept-arrow" aria-hidden="true">→</span>
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>

        <div className="promo-banners-grid">
          {PROMO_BANNERS.map((banner, idx) => (
            <Reveal key={banner.id} delay={idx * 90}>
              <button
                type="button"
                className="promo-banner-card"
                onClick={() => {
                  onFilterQuery?.(banner.query);
                  document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <img src={banner.image} alt={banner.alt} loading="lazy" />
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
