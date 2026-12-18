import React, { useEffect, useState } from 'react';
import { BRAND } from '../config/siteConfig.js';
import { useActiveSection } from '../hooks/useMotion.js';

export default function Header({ cartCount, onCart, cats = [], onPickCategory }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const activeSection = useActiveSection(['top', 'about', 'shop', 'stores', 'contact']);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const pickDept = (slug) => {
    setOpen(false);
    const matched = cats.find((c) => c.slug === slug && c.parentId === null);
    if (matched) onPickCategory?.(String(matched.id));
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className={`header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="announcement">
        <div className="container announcement-in">
          <div className="announcement-contact">
            <a href={BRAND.phoneHref}>{BRAND.phoneDisplay}</a>
            <span aria-hidden="true">|</span>
            <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
          </div>
          <div className="announcement-meta">
            <span>Mbabane (Dzeliwe &amp; Swazi Plaza) · Manzini · Siteki · Buhleni · Nhlangano</span>
          </div>
        </div>
      </div>
      <div className="container header-in">
        <a href="#top" className="brand" aria-label="Websters Eswatini home">
          <img src="/websters-logo.png" alt="Websters" />
        </a>
        <nav className={`nav ${open ? 'open' : ''}`} aria-label="Main navigation">
          <a href="#top" className={activeSection === 'top' ? 'is-active' : ''} onClick={() => setOpen(false)}>Home</a>
          <a href="#about" className={activeSection === 'about' ? 'is-active' : ''} onClick={() => setOpen(false)}>About Us</a>
          <a href="#shop" onClick={(e) => { e.preventDefault(); pickDept('books'); }}>Books</a>
          <a href="#shop" onClick={(e) => { e.preventDefault(); pickDept('stationery'); }}>Stationery</a>
          <a href="#stores" className={activeSection === 'stores' ? 'is-active' : ''} onClick={() => setOpen(false)}>Stores</a>
          <a href="#contact" className={activeSection === 'contact' ? 'is-active' : ''} onClick={() => setOpen(false)}>Contact Us</a>
        </nav>
        <div className="header-actions">
          <button
            type="button"
            className="cart-btn"
            onClick={onCart}
            aria-label={`Open reservation bag with ${cartCount} items`}
          >
            <span className="bag-icon" aria-hidden="true" />
            <span className="bag-label">Bag</span>
            <b>{cartCount}</b>
          </button>
          <button
            type="button"
            className={`burger ${open ? 'active' : ''}`}
            onClick={() => setOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={open}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
