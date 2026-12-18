import React, { useEffect, useState } from 'react';
import { SHOW_PUBLIC_PRICES } from '../config/siteConfig.js';
import { api, AppStatusError, money, statusFromError } from '../utils/api.js';
import Cover from './Cover.jsx';
import PreciousStatus from '../PreciousStatus.jsx';
import Reveal from './Reveal.jsx';

export default function CatalogSection({ cats, category, setCategory, searchSeed, add, onDetails }) {
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('newest');
  const [grade, setGrade] = useState('');
  const [curriculum, setCurriculum] = useState('');
  const [availability, setAvailability] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadVersion, setReloadVersion] = useState(0);

  useEffect(() => {
    if (searchSeed) setQ(searchSeed);
  }, [searchSeed]);

  const selected = cats.find((item) => String(item.id) === String(category));
  const path = [];
  let current = selected;
  while (current) {
    path.unshift(current);
    current = cats.find((item) => item.id === current.parentId);
  }
  const section = path[0] || null;
  const categoryLevels = [];
  let levelParent = section;
  while (levelParent) {
    const options = cats.filter((item) => item.parentId === levelParent.id);
    if (!options.length) break;
    const selectedChild = path.find((item) => item.parentId === levelParent.id);
    categoryLevels.push({ parent: levelParent, options, selectedChild });
    if (!selectedChild) break;
    levelParent = selectedChild;
  }

  useEffect(() => {
    setLoading(true);
    setError('');
    let active = true;
    const params = new URLSearchParams({ q, sort });
    if (category !== 'all') params.set('categoryId', category);
    if (grade.trim()) params.set('grade', grade.trim());
    if (curriculum.trim()) params.set('curriculum', curriculum.trim());
    if (availability !== 'all') params.set('availability', availability);
    const retryProducts = () => setReloadVersion((version) => version + 1);
    const t = setTimeout(() => {
      api(`/products?${params}`)
        .then((data) => {
          if (data.error || !Array.isArray(data)) {
            throw new AppStatusError('server_error', 'The catalogue could not be displayed. Please try again.', { retryable: true });
          }
          if (active) setProducts(data);
        })
        .catch((requestError) => {
          if (active) setError(statusFromError(requestError, 'Products could not be loaded.', retryProducts));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [category, q, sort, grade, curriculum, availability, reloadVersion]);

  const hasFilters = q || category !== 'all' || grade || curriculum || availability !== 'all';

  return (
    <section className="section shop" id="shop">
      <div className="container">
        <Reveal className="shop-head">
          <div>
            <span className="eyebrow">THE COMPLETE CATALOGUE</span>
            <h2>Explore &amp; reserve</h2>
          </div>
          <label className="search-wrap">
            <span aria-hidden="true">⌕</span>
            <input
              className="search"
              aria-label="Search products"
              placeholder="Search titles, authors, ISBN, or publishers…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
        </Reveal>

        <div className="catalog-filters taxonomy-filters">
          <label>
            Department
            <select value={section ? String(section.id) : ''} onChange={(event) => setCategory(event.target.value || 'all')}>
              <option value="">All departments</option>
              {cats.filter((item) => item.parentId === null).map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
          </label>
          {categoryLevels.map((level, index) => (
            <label key={level.parent.id}>
              {index === 0 ? 'Category / genre' : `Subcategory${index > 1 ? ` ${index}` : ''}`}
              <select
                value={level.selectedChild ? String(level.selectedChild.id) : ''}
                onChange={(event) => setCategory(event.target.value || String(level.parent.id))}
              >
                <option value="">All {index === 0 ? section?.name : 'subcategories'}</option>
                {level.options.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </label>
          ))}
          <label>
            Grade / form
            <input placeholder="e.g. Grade 8" value={grade} onChange={(e) => setGrade(e.target.value)} />
          </label>
          <label>
            Curriculum / exam board
            <input placeholder="e.g. Cambridge" value={curriculum} onChange={(e) => setCurriculum(e.target.value)} />
          </label>
          <label>
            Availability
            <select value={availability} onChange={(e) => setAvailability(e.target.value)}>
              <option value="all">Any availability</option>
              <option value="available">Listed as available</option>
              <option value="check">Confirm with branch</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </label>
          <label>
            Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Recently added</option>
              <option value="title">Title A–Z</option>
              {SHOW_PUBLIC_PRICES && <option value="price_low">Price: low to high</option>}
              {SHOW_PUBLIC_PRICES && <option value="price_high">Price: high to low</option>}
            </select>
          </label>
        </div>

        <div className="chips">
          {[{ id: 'all', name: 'All departments' }, ...cats.filter((item) => item.parentId === null)].map((c) => (
            <button
              key={c.id}
              type="button"
              className={`chip ${category === 'all' ? c.id === 'all' : String(c.id) === String(section?.id) ? 'true' : 'false'}`}
              onClick={() => setCategory(c.id === 'all' ? 'all' : String(c.id))}
            >
              {c.name}
            </button>
          ))}
          {hasFilters && (
            <button
              type="button"
              className="chip chip-reset"
              onClick={() => { setQ(''); setCategory('all'); setGrade(''); setCurriculum(''); setAvailability('all'); }}
            >
              Clear filters ×
            </button>
          )}
        </div>

        <div className="grid" aria-live="polite">
          {loading && <p className="empty">Finding titles…</p>}
          {!loading && error && <PreciousStatus status={error} compact />}
          {!loading && products.map((p) => (
            <article className="card" key={p.id}>
              <div
                className="card-cover-trigger"
                onClick={() => onDetails(p)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDetails(p); } }}
              >
                <Cover p={p} />
              </div>
              <div className="card-info">
                <p className="author">{p.author || p.mainCategoryName}</p>
                <h3>{p.title}</h3>
                <p className="availability">
                  {p.availability === 'available'
                    ? 'Listed as available'
                    : p.availability === 'unavailable'
                      ? 'Currently unavailable'
                      : 'Availability confirmed by branch'}
                </p>
                <div className="row">
                  {SHOW_PUBLIC_PRICES ? <b>{money(p.price)}</b> : <span className="price-on-request">Branch enquiry</span>}
                  <div className="card-actions">
                    <button type="button" className="details-btn" onClick={() => onDetails(p)}>Details</button>
                    <button
                      type="button"
                      className="add-btn"
                      onClick={() => add(p)}
                      disabled={p.availability === 'unavailable'}
                      aria-label={`Reserve ${p.title}`}
                    >
                      Reserve <span>+</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
          {!loading && !error && !products.length && (
            <div className="empty-catalogue-box">
              <p className="empty">No products match these filters yet.</p>
              {hasFilters && (
                <button
                  type="button"
                  className="btn outline"
                  onClick={() => { setQ(''); setCategory('all'); setGrade(''); setCurriculum(''); setAvailability('all'); }}
                >
                  Show all products
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
