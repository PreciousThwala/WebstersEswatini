import React, { useState } from 'react';
import { ABOUT_DATA, ABOUT_IMAGES, BRAND } from '../config/siteConfig.js';
import Reveal from './Reveal.jsx';

export default function AboutSection() {
  const [activeTab, setActiveTab] = useState('story');

  return (
    <section className="section about-section" id="about">
      <div className="container">
        <div className="about-grid">
          <Reveal className="about-editorial">
            <span className="eyebrow">ABOUT WEBSTERS (PTY) LTD</span>
            <h2>{ABOUT_DATA.headline}</h2>
            <p className="about-slogan">{BRAND.slogan}</p>
            <p className="about-intro">{ABOUT_DATA.intro}</p>

            <div className="about-photos">
              {ABOUT_IMAGES.map((img) => (
                <div className="about-photo-frame" key={img.src}>
                  <img src={img.src} alt={img.alt} loading="lazy" />
                </div>
              ))}
            </div>

            <div className="about-quote">
              <span className="quote-mark" aria-hidden="true">“</span>
              <p>{ABOUT_DATA.quality}</p>
            </div>
          </Reveal>

          <Reveal delay={100} className="about-panel">
            <div className="seg-tabs about-tabs" role="tablist" aria-label="About Websters">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'story'}
                className={`seg-tab ${activeTab === 'story' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('story')}
              >
                Vision &amp; Mission
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'values'}
                className={`seg-tab ${activeTab === 'values' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('values')}
              >
                Core Values (10)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'advantages'}
                className={`seg-tab ${activeTab === 'advantages' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('advantages')}
              >
                Why Websters
              </button>
            </div>

            {activeTab === 'story' && (
              <div className="about-tab-body">
                <article className="about-pillar">
                  <span>OUR VISION</span>
                  <p>{ABOUT_DATA.vision}</p>
                </article>
                <article className="about-pillar">
                  <span>OUR MISSION</span>
                  <p>{ABOUT_DATA.mission}</p>
                </article>
                <article className="about-pillar">
                  <span>QUALITY COMMITTED</span>
                  <p>{ABOUT_DATA.quality}</p>
                </article>
              </div>
            )}

            {activeTab === 'values' && (
              <div className="values-grid">
                {ABOUT_DATA.values.map((item, idx) => (
                  <div className="value-item" key={item.name}>
                    <span className="value-num">{String(idx + 1).padStart(2, '0')}</span>
                    <div>
                      <strong>{item.name}</strong>
                      <p>{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'advantages' && (
              <ul className="advantages-list">
                {ABOUT_DATA.advantages.map((adv) => (
                  <li key={adv}>
                    <span className="adv-check" aria-hidden="true">✓</span>
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
