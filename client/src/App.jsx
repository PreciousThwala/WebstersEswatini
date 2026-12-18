import seedCatalog from './data/seedCatalog.json';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api, AppStatusError, statusFromError } from './utils/api.js';
import { useBackspaceNavigation } from './hooks/useBackspaceNavigation.js';
import PreciousStatus from './PreciousStatus.jsx';
import OpeningSequence from './components/OpeningSequence.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import QuickCategories from './components/QuickCategories.jsx';
import BookShowcase from './components/BookShowcase.jsx';
import StationeryShowcase from './components/StationeryShowcase.jsx';
import DepartmentsSection from './components/DepartmentsSection.jsx';
import LatestAndPopular from './components/LatestAndPopular.jsx';
import CatalogSection from './components/CatalogSection.jsx';
import PublishersSection from './components/PublishersSection.jsx';
import AboutSection from './components/AboutSection.jsx';
import StoresSection from './components/StoresSection.jsx';
import { ContactSection, Footer, SchoolBanner } from './components/ContactAndFooter.jsx';
import ProductDetailsModal from './components/ProductDetailsModal.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import AdminPage from './pages/AdminPage.jsx';
import LegalPage from './pages/LegalPage.jsx';

function Storefront() {
  const [introDone, setIntroDone] = useState(() => (
    typeof window !== 'undefined' && window.sessionStorage.getItem('websters-intro-seen') === '1'
  ));
  const [cats, setCats] = useState([]);
  const [allBooks, setAllBooks] = useState([]);
  const [catalogError, setCatalogError] = useState('');
  const [categoryLoadVersion, setCategoryLoadVersion] = useState(0);
  const [category, setCategory] = useState('all');
  const [searchSeed, setSearchSeed] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('websters-cart')) || []; } catch { return []; }
  });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const retryCategories = () => setCategoryLoadVersion((version) => version + 1);
    api('/categories')
      .then((data) => {
        if (!Array.isArray(data)) throw new AppStatusError('server_error', 'Categories could not be loaded.', { retryable: true });
        setCats(data);
        setCatalogError('');
      })
      .catch((requestError) => setCatalogError(statusFromError(requestError, 'Categories could not be loaded.', retryCategories)));

    api('/products?sort=newest')
      .then((data) => {
        if (Array.isArray(data)) setAllBooks(data);
      })
      .catch(() => { /* Main catalogue section handles retryable error UI */ });
  }, [categoryLoadVersion]);

  useEffect(() => {
    localStorage.setItem('websters-cart', JSON.stringify(cart));
  }, [cart]);

  const add = useCallback((p) => {
    setCart((c) => {
      const found = c.find((x) => x.id === p.id);
      return found ? c.map((x) => (x.id === p.id ? { ...x, qty: x.qty + 1 } : x)) : [...c, { ...p, qty: 1 }];
    });
    setOpen(true);
  }, []);

  const change = useCallback((id, d) => {
    setCart((c) => c.map((x) => (x.id === id ? { ...x, qty: x.qty + d } : x)).filter((x) => x.qty > 0));
  }, []);

  const clear = useCallback(() => setCart([]), []);
  const count = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);

  const handleEscapeOverlay = useCallback(() => {
    if (selectedProduct) {
      setSelectedProduct(null);
      return true;
    }
    if (open) {
      setOpen(false);
      return true;
    }
    return false;
  }, [selectedProduct, open]);

  useBackspaceNavigation({ onEscapeOverlay: handleEscapeOverlay, fallback: '/' });

  // Include books, Bibles, and stationery in the slideshows
  const showcaseItems = allBooks.length > 0
    ? allBooks
    : seedCatalog.products;

  return (
    <>
      <OpeningSequence onComplete={() => setIntroDone(true)} />
      <Header
        cartCount={count}
        onCart={() => setOpen(true)}
        cats={cats}
        onPickCategory={(id) => setCategory(String(id))}
      />
      <main>
        <Hero
          entered={introDone}
          featuredBooks={showcaseItems}
          onInspectBook={setSelectedProduct}
        />
        <QuickCategories
          cats={cats}
          onPickCategory={(id) => setCategory(String(id))}
          onFilterQuery={(query) => setSearchSeed(query)}
        />
        <BookShowcase
          books={showcaseItems}
          onDetails={setSelectedProduct}
          onReserve={add}
        />
        <LatestAndPopular
          books={allBooks}
          onDetails={setSelectedProduct}
          onReserve={add}
        />
        <StationeryShowcase
          cats={cats}
          onPickCategory={(id) => setCategory(String(id))}
          onFilterQuery={(query) => setSearchSeed(query)}
        />
        <DepartmentsSection
          cats={cats}
          active={category}
          onPick={(id) => setCategory(String(id))}
          onFilterQuery={(query) => setSearchSeed(query)}
        />
        {catalogError && (
          <div className="container">
            <PreciousStatus status={catalogError} compact />
          </div>
        )}
        <CatalogSection
          cats={cats}
          category={category}
          setCategory={setCategory}
          searchSeed={searchSeed}
          add={add}
          onDetails={setSelectedProduct}
        />
        <SchoolBanner />
        <PublishersSection onFilterPublisher={(query) => setSearchSeed(query)} />
        <AboutSection />
        <StoresSection />
        <ContactSection />
      </main>
      <Footer />
      <CartDrawer open={open} onClose={() => setOpen(false)} items={cart} change={change} clear={clear} />
      <ProductDetailsModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onReserve={(product) => { setSelectedProduct(null); add(product); }}
      />
    </>
  );
}

export default function App() {
  useBackspaceNavigation({ fallback: '/' });

  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '/admn' || path === '/admin') return <AdminPage />;
  if (path === '/terms') return <LegalPage type="terms" />;
  if (path === '/privacy') return <LegalPage type="privacy" />;
  return <Storefront />;
}
