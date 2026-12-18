import React, { useEffect } from 'react';
import { SHOW_PUBLIC_PRICES } from '../config/siteConfig.js';
import { money } from '../utils/api.js';
import BackButton from '../BackButton.jsx';
import Cover from './Cover.jsx';

export default function ProductDetailsModal({ product, onClose, onReserve }) {
  useEffect(() => {
    if (!product) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div className="product-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
        <button type="button" className="product-modal-close" onClick={onClose} aria-label="Close product details">×</button>
        <Cover p={product} />
        <div className="product-modal-copy">
          <BackButton onBack={onClose} className="product-details-back" />
          <span className="eyebrow">{product.categoryPath?.map((category) => category.name).join(' / ') || product.category}</span>
          <h2 id="product-modal-title">{product.title}</h2>
          <p className="modal-author">{product.author}</p>
          {product.description && <p className="modal-desc">{product.description}</p>}
          <dl>
            {product.publisher && <div><dt>Publisher</dt><dd>{product.publisher}</dd></div>}
            {product.grade && <div><dt>Grade / form</dt><dd>{product.grade}</dd></div>}
            {product.curriculum && <div><dt>Curriculum</dt><dd>{product.curriculum}</dd></div>}
            {product.examBoard && <div><dt>Exam board</dt><dd>{product.examBoard}</dd></div>}
            {product.edition && <div><dt>Edition</dt><dd>{product.edition}</dd></div>}
            {product.isbn && <div><dt>ISBN</dt><dd>{product.isbn}</dd></div>}
            <div>
              <dt>Availability</dt>
              <dd>
                {product.availability === 'available'
                  ? 'Listed as available; branch confirmation recommended'
                  : product.availability === 'unavailable'
                    ? 'Currently unavailable'
                    : 'Please confirm with your selected branch'}
              </dd>
            </div>
          </dl>
          {SHOW_PUBLIC_PRICES ? (
            <strong className="product-modal-price">{money(product.price)}</strong>
          ) : (
            <p className="modal-price-note">Pricing &amp; branch confirmation provided upon reservation or branch enquiry.</p>
          )}
          <button
            type="button"
            className="btn primary"
            disabled={product.availability === 'unavailable'}
            onClick={() => onReserve(product)}
          >
            Reserve this title <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>
    </div>
  );
}
