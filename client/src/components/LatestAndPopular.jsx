import React from 'react';
import { SHOW_PUBLIC_PRICES } from '../config/siteConfig.js';
import { money } from '../utils/api.js';
import Cover from './Cover.jsx';
import Reveal from './Reveal.jsx';

function BookShelfCard({ book, index, onDetails, onReserve }) {
  return (
    <Reveal delay={index * 70} className="editorial-book-card">
      <div
        className="editorial-book-cover-wrap"
        onClick={() => onDetails(book)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDetails(book); } }}
      >
        <Cover p={book} />
      </div>
      <div className="editorial-book-body">
        <span className="editorial-book-cat">{book.categoryName || book.mainCategoryName || 'Books'}</span>
        <h3>{book.title}</h3>
        <p className="editorial-book-author">{book.author}</p>
        {SHOW_PUBLIC_PRICES && <p className="editorial-book-price">{money(book.price)}</p>}
        <div className="editorial-book-actions">
          <button type="button" className="details-btn" onClick={() => onDetails(book)}>Details</button>
          <button
            type="button"
            className="add-btn"
            onClick={() => onReserve(book)}
            disabled={book.availability === 'unavailable'}
          >
            Reserve <span>+</span>
          </button>
        </div>
      </div>
    </Reveal>
  );
}

export default function LatestAndPopular({ books = [], onDetails, onReserve }) {
  const onlyBooks = books.filter((item) => item.mainCategorySlug !== 'stationery');
  const latestArrivals = onlyBooks.slice(0, 4);

  const adminFeatured = onlyBooks.filter((item) => item.isFeatured);
  const popularBooks = (adminFeatured.length
    ? adminFeatured
    : onlyBooks.filter((item) => ['Bestseller', 'Popular read', 'Classic'].includes(item.badge))
  ).slice(0, 4);

  if (!latestArrivals.length && !popularBooks.length) return null;

  return (
    <>
      {latestArrivals.length > 0 && (
        <section className="section latest-section" id="latest-arrivals">
          <div className="container">
            <Reveal className="section-heading">
              <div>
                <span className="eyebrow">FRESH ON THE SHELVES</span>
                <h2>LATEST BOOKS</h2>
              </div>
              <a className="text-link" href="#shop">Browse full catalogue →</a>
            </Reveal>
            <div className="editorial-shelf-grid">
              {latestArrivals.map((book, idx) => (
                <BookShelfCard key={book.id} book={book} index={idx} onDetails={onDetails} onReserve={onReserve} />
              ))}
            </div>
          </div>
        </section>
      )}

      {popularBooks.length > 0 && (
        <section className="section popular-section" id="popular-books">
          <div className="container">
            <Reveal className="section-heading">
              <div>
                <span className="eyebrow">POPULAR BOOKS · READER FAVOURITES</span>
                <h2>BEST SELLING</h2>
              </div>
              <span className="section-subnote">Selected by Websters booksellers</span>
            </Reveal>
            <div className="editorial-shelf-grid">
              {popularBooks.map((book, idx) => (
                <BookShelfCard key={book.id} book={book} index={idx} onDetails={onDetails} onReserve={onReserve} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
