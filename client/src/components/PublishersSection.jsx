import React, { useState } from 'react';
import { PUBLISHERS, STATIONERY_BRANDS } from '../config/siteConfig.js';
import Reveal from './Reveal.jsx';

export default function PublishersSection({ onFilterPublisher }) {
  const [tab, setTab] = useState('publishers');
  const [selectedPublisher, setSelectedPublisher] = useState(null);

  return (
    <section className="section publishers-section" id="publishers">
      <div className="container">
        <Reveal className="section-heading">
          <div>
            <span className="eyebrow">TRUSTED IMPRINTS &amp; MAKERS</span>
            <h2>Publishers &amp; Stationery Brands</h2>
          </div>
          <div className="seg-tabs" role="tablist" aria-label="Publishers and brands">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'publishers'}
              className={`seg-tab ${tab === 'publishers' ? 'is-active' : ''}`}
              onClick={() => setTab('publishers')}
            >
              Our Publishers ({PUBLISHERS.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'brands'}
              className={`seg-tab ${tab === 'brands' ? 'is-active' : ''}`}
              onClick={() => setTab('brands')}
            >
              Stationery Brands ({STATIONERY_BRANDS.length})
            </button>
          </div>
        </Reveal>

        {tab === 'publishers' ? (
          <>
            <div className="publisher-marquee" aria-label="Featured publishers">
              <div className="publisher-track">
                {[...PUBLISHERS, ...PUBLISHERS].map((pub, index) => (
                  <button
                    key={`${pub.name}-${index}`}
                    type="button"
                    className={`publisher-pill ${selectedPublisher?.name === pub.name ? 'is-active' : ''}`}
                    onClick={() => setSelectedPublisher(pub)}
                  >
                    <div className="pub-logo-box">
                      {pub.image ? <img src={pub.image} alt={pub.name} loading="lazy" /> : <span className="pub-monogram-sm">{pub.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>}
                    </div>
                    <span>
                      <strong>{pub.name}</strong>
                      <small>{pub.focus}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {selectedPublisher && (
              <div className="publisher-spotlight">
                <div className="publisher-spotlight-info">
                  <div className="pub-logo-box lg">
                    {selectedPublisher.image ? <img src={selectedPublisher.image} alt={selectedPublisher.name} /> : <span className="pub-monogram-sm">{selectedPublisher.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>}
                  </div>
                  <div>
                    <span className="eyebrow">SELECTED PUBLISHER</span>
                    <h3>{selectedPublisher.name}</h3>
                    <p>{selectedPublisher.focus}</p>
                  </div>
                </div>
                <div className="publisher-spotlight-actions">
                  <button
                    type="button"
                    className="btn primary"
                    onClick={() => {
                      onFilterPublisher?.(selectedPublisher.query);
                      document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    Search {selectedPublisher.name} titles →
                  </button>
                  <button type="button" className="btn outline" onClick={() => setSelectedPublisher(null)}>
                    Close
                  </button>
                </div>
              </div>
            )}

            <div className="publisher-directory">
              {PUBLISHERS.map((pub) => (
                <button
                  key={pub.name}
                  type="button"
                  className="publisher-tile"
                  onClick={() => {
                    onFilterPublisher?.(pub.query);
                    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <div className="publisher-tile-logo">
                    {pub.image ? <img src={pub.image} alt={pub.name} loading="lazy" /> : <span className="pub-monogram-sm">{pub.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>}
                  </div>
                  <strong>{pub.name}</strong>
                  <small>{pub.focus}</small>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="brands-grid">
            {STATIONERY_BRANDS.map((brand) => (
              <div key={brand.name} className="brand-tile">
                <div className="brand-logo-wrap">
                  <img src={brand.image} alt={brand.name} loading="lazy" />
                </div>
                <span>{brand.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
