import React, { useEffect, useMemo, useState } from 'react';
import { TOWNS } from '../config/siteConfig.js';
import { api, AppStatusError, statusFromError } from '../utils/api.js';
import PreciousStatus from '../PreciousStatus.jsx';
import Reveal from './Reveal.jsx';

export default function StoresSection() {
  const [stores, setStores] = useState([]);
  const [selectedTown, setSelectedTown] = useState('All');
  const [activeStoreId, setActiveStoreId] = useState('');
  const [error, setError] = useState('');
  const [reloadVersion, setReloadVersion] = useState(0);

  useEffect(() => {
    const retryStores = () => setReloadVersion((version) => version + 1);
    api('/stores')
      .then((data) => {
        if (!Array.isArray(data)) throw new AppStatusError('server_error', 'Store details could not be loaded.', { retryable: true });
        setStores(data);
        if (data.length && !activeStoreId) setActiveStoreId(data[0].id || data[0].name);
        setError('');
      })
      .catch((requestError) => setError(statusFromError(requestError, 'Store details could not be loaded.', retryStores)));
  }, [reloadVersion]);

  const filteredStores = useMemo(() => {
    if (selectedTown === 'All') return stores;
    return stores.filter((store) => (store.town || '').toLowerCase() === selectedTown.toLowerCase());
  }, [stores, selectedTown]);

  useEffect(() => {
    if (filteredStores.length && !filteredStores.some((s) => (s.id || s.name) === activeStoreId)) {
      setActiveStoreId(filteredStores[0].id || filteredStores[0].name);
    }
  }, [filteredStores, activeStoreId]);

  const activeStore = filteredStores.find((s) => (s.id || s.name) === activeStoreId) || filteredStores[0] || null;

  return (
    <section className="section stores" id="stores">
      <div className="container">
        <Reveal className="section-heading">
          <div>
            <span className="eyebrow">REAL-WORLD NETWORK</span>
            <h2>Visit a Websters Store</h2>
          </div>
          <div className="town-filter" role="tablist" aria-label="Filter stores by town">
            {['All', ...TOWNS].map((town) => (
              <button
                key={town}
                type="button"
                role="tab"
                aria-selected={selectedTown === town}
                className={`chip ${selectedTown === town ? 'true' : ''}`}
                onClick={() => setSelectedTown(town)}
              >
                {town === 'All' ? 'All Towns' : town}
              </button>
            ))}
          </div>
        </Reveal>

        {error && <PreciousStatus status={error} compact />}

        <div className="stores-workbench">
          <div className="store-list-col">
            {filteredStores.map((s, index) => {
              const id = s.id || s.name;
              const isSelected = activeStore && (activeStore.id || activeStore.name) === id;
              return (
                <article
                  key={id}
                  className={`store-card ${isSelected ? 'is-selected' : ''}`}
                >
                  <button
                    type="button"
                    className="store-select-hit"
                    onClick={() => setActiveStoreId(id)}
                    aria-pressed={isSelected}
                  >
                    <div className="store-top">
                      <span className="store-town-badge">{s.town || s.name}</span>
                      <span className="store-num">{String(index + 1).padStart(2, '0')}</span>
                    </div>
                    <h3>{s.name}</h3>
                    <p className="store-address">{s.address}</p>
                  </button>
                  <dl className="store-meta">
                    <div>
                      <dt>Phone</dt>
                      <dd><a href={`tel:${s.phone.replace(/[^\d+]/g, '')}`}>{s.phone}</a></dd>
                    </div>
                    <div>
                      <dt>Email</dt>
                      <dd><a href={`mailto:${s.email}`}>{s.email}</a></dd>
                    </div>
                    {s.hours && (
                      <div>
                        <dt>Hours</dt>
                        <dd>{s.hours}</dd>
                      </div>
                    )}
                  </dl>
                  <div className="store-actions">
                    <a href={s.map} target="_blank" rel="noreferrer" className="text-link">
                      Get directions →
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="store-map-col">
            {activeStore && (
              <div className="store-map-card">
                <div className="store-map-head">
                  <div>
                    <span className="eyebrow">SELECTED BRANCH · {activeStore.town?.toUpperCase()}</span>
                    <h3>{activeStore.name}</h3>
                    <p>{activeStore.address}</p>
                  </div>
                  <a href={activeStore.map} target="_blank" rel="noreferrer" className="btn primary">
                    Directions →
                  </a>
                </div>
                {activeStore.mapEmbed ? (
                  <div className="store-map-frame">
                    <iframe
                      title={`Map for ${activeStore.name}`}
                      src={activeStore.mapEmbed}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="store-map-pending">
                    <span className="eyebrow">BRANCH LOCATION</span>
                    <h4>Exact map pin pending branch confirmation</h4>
                    <p>
                      Call <a href={`tel:${activeStore.phone.replace(/[^\d+]/g, '')}`}>{activeStore.phone}</a> or email{' '}
                      <a href={`mailto:${activeStore.email}`}>{activeStore.email}</a> for direct assistance with this Mbabane branch.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
