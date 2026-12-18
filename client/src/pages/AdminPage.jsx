import React, { useEffect, useMemo, useState } from 'react';
import BackButton from '../BackButton.jsx';
import PreciousStatus from '../PreciousStatus.jsx';
import {
  adminApi,
  AppStatusError,
  jsonRequest,
  logTechnicalError,
  money,
  paymentStatusLabel,
  reservationStatusLabel,
  safeApiMessage,
  statusFromError,
} from '../utils/api.js';

const emptyBook = {
  id: null,
  title: '',
  authors: '',
  categoryId: '',
  category: 'books',
  price: '',
  stockQuantity: 0,
  isbn: '',
  grade: '',
  curriculum: '',
  examBoard: '',
  edition: '',
  publisher: '',
  isFeatured: false,
  availability: 'check',
  description: '',
  badge: '',
  color: '#006738',
  accent: '#d6ad54',
  coverUrl: null,
  coverDataUrl: '',
  removeCover: false,
};

const emptyCategory = { id: null, parentId: '', name: '', description: '', sortOrder: 0, isActive: true };

function categoryPathLabel(category, categories) {
  const path = [];
  let current = category;
  while (current) {
    path.unshift(current.name);
    current = categories.find((item) => item.id === current.parentId);
  }
  return path.join(' / ');
}

function isCategoryPathActive(category, categories) {
  let current = category;
  while (current) {
    if (!current.isActive) return false;
    current = categories.find((item) => item.id === current.parentId);
  }
  return true;
}

export default function AdminPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem('websters-admin-token') || '');
  const [password, setPassword] = useState('');
  const [summary, setSummary] = useState({ bookCount: 0, authorCount: 0, authors: [] });
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryForm, setCategoryForm] = useState(emptyCategory);
  const [reservations, setReservations] = useState([]);
  const [reservationSearch, setReservationSearch] = useState('');
  const [reservationStatusFilter, setReservationStatusFilter] = useState('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('all');
  const [fulfilmentFilter, setFulfilmentFilter] = useState('all');
  const [reservationSort, setReservationSort] = useState('newest');
  const [selectedReservationId, setSelectedReservationId] = useState('');
  const [reservationAudit, setReservationAudit] = useState([]);
  const [reservationAuditLoading, setReservationAuditLoading] = useState(false);
  const [book, setBook] = useState(emptyBook);
  const [bookBaseline, setBookBaseline] = useState(emptyBook);
  const [categoryBaseline, setCategoryBaseline] = useState(emptyCategory);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [categorySaving, setCategorySaving] = useState(false);
  const [reservationActionBusy, setReservationActionBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const hasUnsavedChanges = JSON.stringify(book) !== JSON.stringify(bookBaseline)
    || JSON.stringify(categoryForm) !== JSON.stringify(categoryBaseline);
  const confirmAdminBack = () => !hasUnsavedChanges
    || window.confirm('Leave without saving your product or category changes?');

  const selectedReservation = reservations.find((reservation) => reservation.id === selectedReservationId) || null;
  const filteredReservations = useMemo(() => {
    const needle = reservationSearch.trim().toLowerCase();
    const result = reservations.filter((reservation) => {
      const matchesSearch = !needle || [
        reservation.reservation_code,
        reservation.customer_name,
        reservation.email,
        reservation.phone,
        ...reservation.items.map((item) => item.title),
      ].some((value) => String(value || '').toLowerCase().includes(needle));
      return matchesSearch
        && (reservationStatusFilter === 'all' || reservation.status === reservationStatusFilter)
        && (paymentStatusFilter === 'all' || reservation.paymentStatus === paymentStatusFilter)
        && (fulfilmentFilter === 'all' || reservation.fulfilmentMethod === fulfilmentFilter);
    });
    const comparators = {
      newest: (a, b) => b.created_at.localeCompare(a.created_at),
      oldest: (a, b) => a.created_at.localeCompare(b.created_at),
      reference: (a, b) => a.reservation_code.localeCompare(b.reservation_code),
      customer: (a, b) => a.customer_name.localeCompare(b.customer_name),
    };
    return result.sort(comparators[reservationSort] || comparators.newest);
  }, [reservations, reservationSearch, reservationStatusFilter, paymentStatusFilter, fulfilmentFilter, reservationSort]);

  const loadCatalog = async (credential) => {
    setLoading(true);
    setError('');
    try {
      const [nextSummary, nextProducts, nextReservations, nextCategories] = await Promise.all([
        adminApi(credential, '/summary'),
        adminApi(credential, '/products'),
        adminApi(credential, '/reservations'),
        adminApi(credential, '/categories'),
      ]);
      if (nextSummary.error || nextProducts.error || nextReservations.error || nextCategories.error) {
        throw new Error(nextSummary.error || nextProducts.error || nextReservations.error || nextCategories.error);
      }
      setSummary(nextSummary);
      setProducts(nextProducts);
      setReservations(nextReservations);
      setCategories(nextCategories);
    } catch (requestError) {
      setError(statusFromError(requestError, 'Could not load the catalogue.', () => loadCatalog(credential)));
      if (requestError.statusCode === 401) {
        sessionStorage.removeItem('websters-admin-token');
        setToken('');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (token) loadCatalog(token); }, [token]);
  useEffect(() => {
    if (!selectedReservationId) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setSelectedReservationId('');
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selectedReservationId]);

  const signIn = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const response = await jsonRequest('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) throw new Error(response.error || 'Sign-in failed.');
      sessionStorage.setItem('websters-admin-token', response.token);
      setToken(response.token);
      setPassword('');
    } catch (requestError) {
      setError(statusFromError(requestError, 'Sign-in failed.', () => document.querySelector('.admin-login form')?.requestSubmit()));
    }
  };

  const editBook = (product) => {
    const nextBook = {
      ...emptyBook,
      ...product,
      authors: product.authors.join(', '),
      coverDataUrl: '',
      removeCover: false,
    };
    setBook(nextBook);
    setBookBaseline(nextBook);
    setNotice('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedProductCategory = categories.find((item) => String(item.id) === String(book.categoryId));
  const productCategoryPath = selectedProductCategory ? categoryPathLabel(selectedProductCategory, categories).split(' / ') : [];
  const productIsBook = productCategoryPath[0] === 'Books';

  const selectCover = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Choose a PNG, JPEG or WebP image.');
      event.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Cover images must be smaller than 5 MB.');
      event.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setBook((current) => ({ ...current, coverDataUrl: String(reader.result), removeCover: false }));
      setError('');
    };
    reader.onerror = () => setError('The selected cover image could not be read.');
    reader.readAsDataURL(file);
  };

  const saveBook = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    const payload = {
      ...book,
      price: Number(book.price),
      authors: book.authors.split(',').map((author) => author.trim()).filter(Boolean),
    };
    try {
      const saved = await adminApi(token, book.id ? `/products/${book.id}` : '/products', {
        method: book.id ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
      if (saved.error) throw new Error(saved.error);
      setBook(emptyBook);
      setBookBaseline(emptyBook);
      setNotice(saved.warning || (book.id ? 'Product details updated.' : 'Product added to the catalogue.'));
      await loadCatalog(token);
    } catch (requestError) {
      setError(statusFromError(requestError, 'The product could not be saved.'));
    } finally {
      setSaving(false);
    }
  };

  const removeBook = async (product) => {
    if (!window.confirm(`Remove "${product.title}" from the catalogue?`)) return;
    setError('');
    setNotice('');
    try {
      const response = await adminApi(token, `/products/${product.id}`, { method: 'DELETE' });
      if (response.error) throw new Error(response.error);
      setNotice(response.warning || 'Product removed from the catalogue.');
      await loadCatalog(token);
    } catch (requestError) {
      setError(statusFromError(requestError, 'The product could not be removed.'));
    }
  };

  const saveCategory = async (event) => {
    event.preventDefault();
    setCategorySaving(true);
    setError('');
    setNotice('');
    try {
      const payload = { ...categoryForm, parentId: Number(categoryForm.parentId), sortOrder: Number(categoryForm.sortOrder) };
      const response = await adminApi(token, categoryForm.id ? `/categories/${categoryForm.id}` : '/categories', {
        method: categoryForm.id ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
      if (response.error) throw new Error(response.error);
      setCategoryForm(emptyCategory);
      setCategoryBaseline(emptyCategory);
      setNotice(categoryForm.id ? 'Category updated.' : 'Category added.');
      await loadCatalog(token);
    } catch (requestError) {
      setError(statusFromError(requestError, 'The category could not be saved.'));
    } finally {
      setCategorySaving(false);
    }
  };

  const removeCategory = async (category) => {
    if (!window.confirm(`Deactivate "${category.name}"?`)) return;
    setError('');
    setNotice('');
    try {
      const response = await adminApi(token, `/categories/${category.id}`, { method: 'DELETE' });
      if (response.error) throw new Error(response.error);
      setNotice('Category deactivated.');
      await loadCatalog(token);
    } catch (requestError) {
      setError(statusFromError(requestError, 'The category could not be deactivated.'));
    }
  };

  const loadReservationAudit = async (reservationId) => {
    setReservationAuditLoading(true);
    try {
      const history = await adminApi(token, `/reservations/${encodeURIComponent(reservationId)}/audit`);
      if (history.error) throw new Error(history.error);
      setReservationAudit(history);
    } catch (requestError) {
      setError(statusFromError(requestError, 'Reservation history could not be loaded.', () => loadReservationAudit(reservationId)));
    } finally {
      setReservationAuditLoading(false);
    }
  };

  const viewReservation = async (reservation) => {
    setSelectedReservationId(reservation.id);
    setReservationAudit([]);
    await loadReservationAudit(reservation.id);
  };

  const reviewPayment = async (reservation, status) => {
    let reviewNote = '';
    if (status === 'verified') {
      if (!window.confirm(`Verify the payment for ${reservation.reservation_code}? Confirm it against the actual payment record.`)) return;
    } else {
      reviewNote = window.prompt('Reason for rejecting this proof (required):', '') || '';
      if (!reviewNote.trim()) return;
      if (!window.confirm(`Reject payment proof for ${reservation.reservation_code}?`)) return;
    }
    setReservationActionBusy(reservation.id);
    setError('');
    setNotice('');
    try {
      const response = await adminApi(token, `/reservations/${encodeURIComponent(reservation.id)}/payment`, {
        method: 'PATCH',
        body: JSON.stringify({ status, reviewNote }),
      });
      if (response.error) throw new Error(response.error);
      setNotice(status === 'verified'
        ? 'Payment marked Verified. Reservation approval is a separate step.'
        : 'Payment proof rejected. The customer can upload corrected proof using their reservation reference and email.');
      await loadCatalog(token);
      await loadReservationAudit(reservation.id);
    } catch (requestError) {
      setError(statusFromError(requestError, 'Payment status could not be updated.'));
    } finally {
      setReservationActionBusy('');
    }
  };

  const updateReservationStatus = async (reservation, status) => {
    const prompts = {
      approved: `Approve ${reservation.reservation_code} and reserve the requested stock?`,
      declined: `Decline reservation ${reservation.reservation_code}?`,
      cancelled: `Cancel reservation ${reservation.reservation_code}?`,
      expired: `Expire reservation ${reservation.reservation_code}?`,
      collected: `Mark ${reservation.reservation_code} as collected? This will deduct reserved stock.`,
      delivered: `Mark ${reservation.reservation_code} as delivered? This will deduct reserved stock.`,
    };
    if (!window.confirm(prompts[status])) return;
    setReservationActionBusy(reservation.id);
    setError('');
    setNotice('');
    try {
      const response = await adminApi(token, `/reservations/${encodeURIComponent(reservation.id)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (response.error) throw new Error(response.error);
      setNotice(`Reservation marked ${reservationStatusLabel(status)}.`);
      await loadCatalog(token);
      await loadReservationAudit(reservation.id);
    } catch (requestError) {
      setError(statusFromError(requestError, 'Reservation status could not be updated.'));
    } finally {
      setReservationActionBusy('');
    }
  };

  const downloadProof = async (reservation) => {
    setError('');
    try {
      let response;
      try {
        response = await fetch(`/api/admin/reservations/${encodeURIComponent(reservation.id)}/proof`, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch (fetchError) {
        const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
        logTechnicalError('/api/admin/reservations/:id/proof', fetchError);
        throw new AppStatusError(offline ? 'offline' : 'server_error', offline
          ? 'Check your internet connection, then try again.'
          : 'The Websters service could not be reached. Please try again in a moment.', { retryable: true, cause: fetchError });
      }
      if (!response.ok) {
        let result = null;
        try { result = await response.json(); } catch { /* Non-JSON error */ }
        if (response.status >= 500) {
          logTechnicalError('/api/admin/reservations/:id/proof', new Error('Proof download server error'), response.status);
          throw new AppStatusError('server_error', 'The payment receipt could not be loaded. Please try again.', { retryable: true, statusCode: response.status });
        }
        throw new AppStatusError('warning', safeApiMessage(result?.error) || 'The payment receipt could not be loaded.', { statusCode: response.status });
      }
      const file = await response.blob();
      const fileUrl = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = fileUrl;
      const extension = file.type === 'application/pdf' ? 'pdf' : file.type === 'image/png' ? 'png' : 'jpg';
      link.download = `payment-proof-${reservation.reservation_code}.${extension}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);
    } catch (requestError) {
      setError(statusFromError(requestError, 'The payment receipt could not be loaded.', () => downloadProof(reservation)));
    }
  };

  const signOut = async () => {
    try {
      const response = await adminApi(token, '/logout', { method: 'POST' });
      if (response.error) setError({ type: 'warning', message: safeApiMessage(response.error) || 'Sign-out completed with a warning.' });
    } catch (requestError) {
      setError(statusFromError(requestError, 'Could not sign out cleanly.'));
    } finally {
      sessionStorage.removeItem('websters-admin-token');
      setToken('');
      setProducts([]);
      setCategories([]);
      setReservations([]);
      setSelectedReservationId('');
      setReservationAudit([]);
      setSummary({ bookCount: 0, authorCount: 0, authors: [] });
    }
  };

  return (
    <div className="admin-page">
      <header className="admin-header">
        <a href="/" className="admin-logo"><img src="/websters-logo.png" alt="Websters" /><span>CATALOGUE DESK</span></a>
        <div><a href="/">View storefront →</a>{token && <button type="button" onClick={signOut}>Sign out</button>}</div>
      </header>
      {!token ? (
        <main className="admin-login">
          <span className="eyebrow">STAFF ACCESS</span>
          <h1>Catalogue management</h1>
          <p>Sign in to manage books, stationery, science equipment, educational aids, categories, and payment proofs.</p>
          <BackButton fallback="/" onBeforeNavigate={() => !password || window.confirm('Leave without signing in?')} />
          <form onSubmit={signIn}>
            <label>Admin password<input autoComplete="current-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
            <button className="btn primary">Sign in <span>→</span></button>
            {error && <PreciousStatus status={error} compact />}
          </form>
        </main>
      ) : (
        <main className="admin-main">
          <BackButton fallback="/" onBeforeNavigate={confirmAdminBack} />
          <div className="admin-title">
            <div>
              <span className="eyebrow">WEBSTERS · CATALOGUE</span>
              <h1>Manage your catalogue</h1>
              <p>Add products across all departments, curate Popular Books, organise categories, and verify Proof of Payment submissions.</p>
            </div>
            <button type="button" className="admin-new" onClick={() => { setBook(emptyBook); setBookBaseline(emptyBook); setError(''); setNotice(''); }}>＋ Add a product</button>
          </div>
          {error && <PreciousStatus status={error} compact />}
          {notice && <p className="admin-notice" role="status">{notice}</p>}
          <section className="admin-stats" aria-label="Catalogue overview">
            <article><span>Books in catalogue</span><strong>{summary.bookCount}</strong></article>
            <article><span>Authors on record</span><strong>{summary.authorCount}</strong></article>
            <article><span>Most-listed author</span><strong>{summary.authors[0]?.name || '—'}</strong></article>
          </section>
          <div className="admin-layout">
            <form className="admin-form" onSubmit={saveBook}>
              <div className="admin-form-title">
                <h2>{book.id ? 'Edit product' : 'Add a product'}</h2>
                {book.id && <button type="button" className="admin-text-btn" onClick={() => { setBook(emptyBook); setBookBaseline(emptyBook); }}>Cancel edit</button>}
              </div>
              <label>Product title<input required maxLength="180" value={book.title} onChange={(event) => setBook({ ...book, title: event.target.value })} placeholder="Enter the product title" /></label>
              <label>Author(s) <span className="optional">{productIsBook ? 'Required for books' : 'Optional for non-book items'}</span><input required={productIsBook} value={book.authors} onChange={(event) => setBook({ ...book, authors: event.target.value })} placeholder="Separate multiple authors with commas" /></label>
              <div className="admin-form-row">
                <label>Catalogue category<select required value={book.categoryId} onChange={(event) => setBook({ ...book, categoryId: event.target.value })}><option value="">Choose a category</option>{categories.filter((item) => item.parentId !== null && isCategoryPathActive(item, categories)).map((item) => <option key={item.id} value={item.id}>{categoryPathLabel(item, categories)}</option>)}</select></label>
                <label>Price (E) <span className="optional">Stored internally</span><input required type="number" min="0" step="0.01" value={book.price} onChange={(event) => setBook({ ...book, price: event.target.value })} placeholder="0.00" /></label>
              </div>
              <div className="admin-form-row">
                <label>Publisher <span className="optional">Optional</span><input maxLength="120" value={book.publisher || ''} onChange={(event) => setBook({ ...book, publisher: event.target.value })} placeholder="Cambridge, Oxford, Macmillan…" /></label>
                <label>ISBN <span className="optional">Optional</span><input maxLength="32" value={book.isbn} onChange={(event) => setBook({ ...book, isbn: event.target.value })} placeholder="ISBN-13" /></label>
              </div>
              <div className="admin-form-row">
                <label>Grade / form <span className="optional">Optional</span><input maxLength="80" value={book.grade} onChange={(event) => setBook({ ...book, grade: event.target.value })} placeholder="Grade 8, Form 4…" /></label>
                <label>Curriculum <span className="optional">Optional</span><input maxLength="100" value={book.curriculum} onChange={(event) => setBook({ ...book, curriculum: event.target.value })} placeholder="Curriculum / syllabus" /></label>
              </div>
              <div className="admin-form-row">
                <label>Exam board <span className="optional">Optional</span><input maxLength="100" value={book.examBoard} onChange={(event) => setBook({ ...book, examBoard: event.target.value })} placeholder="Cambridge, EGCSE…" /></label>
                <label>Edition <span className="optional">Optional</span><input maxLength="100" value={book.edition} onChange={(event) => setBook({ ...book, edition: event.target.value })} placeholder="Edition / year" /></label>
              </div>
              <div className="admin-form-row">
                <label>Availability<select value={book.availability} onChange={(event) => setBook({ ...book, availability: event.target.value })}><option value="check">Confirm with branch</option><option value="available">Listed as available</option><option value="unavailable">Unavailable</option></select></label>
                <label>Stock quantity<input required type="number" min={book.reservedQuantity || 0} max="1000000" step="1" value={book.stockQuantity} onChange={(event) => setBook({ ...book, stockQuantity: Number(event.target.value) })} /><small>{book.reservedQuantity || 0} currently reserved.</small></label>
              </div>
              <div className="admin-form-row">
                <label>Collection tag <span className="optional">Optional</span><input maxLength="40" value={book.badge || ''} onChange={(event) => setBook({ ...book, badge: event.target.value })} placeholder="Bestseller, New arrival…" /></label>
                <label className="category-active"><input type="checkbox" checked={Boolean(book.isFeatured)} onChange={(event) => setBook({ ...book, isFeatured: event.target.checked })} /> Feature in Popular Books</label>
              </div>
              <label>Description <span className="optional">Optional</span><textarea rows="3" maxLength="5000" value={book.description} onChange={(event) => setBook({ ...book, description: event.target.value })} placeholder="A short description of the item" /></label>
              <label className="cover-upload">Product image <span className="optional">PNG, JPEG or WebP · max 5 MB</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={selectCover} /></label>
              {(book.coverDataUrl || (book.coverUrl && !book.removeCover)) && <div className="admin-preview"><img src={book.coverDataUrl || book.coverUrl} alt="Selected product image preview" /><button type="button" onClick={() => setBook({ ...book, coverUrl: null, coverDataUrl: '', removeCover: true })}>Remove image</button></div>}
              <button className="btn primary" disabled={saving}>{saving ? 'Saving…' : book.id ? 'Save changes' : 'Add product'} <span>→</span></button>
            </form>
            <section className="admin-authors">
              <div className="admin-form-title"><div><h2>Authors</h2><p>Books linked to each author</p></div></div>
              <div className="author-table">
                {summary.authors.map((author) => <div className="author-row" key={author.id}><span>{author.name}</span><b>{author.bookCount} {author.bookCount === 1 ? 'book' : 'books'}</b></div>)}
                {!summary.authors.length && <p className="admin-empty">Add a book to start your author directory.</p>}
              </div>
              <div className="admin-form-title books-heading"><div><h2>Product list</h2><p>{products.length} items</p></div></div>
              {loading ? <p className="admin-empty">Loading catalogue…</p> : <div className="admin-book-list">
                {products.map((product) => <article className="admin-book" key={product.id}>
                  <div className="admin-book-cover">{product.coverUrl ? <img src={product.coverUrl} alt="" /> : <span>{product.title.slice(0, 1)}</span>}</div>
                  <div className="admin-book-copy"><b>{product.title}{product.isFeatured ? ' ★' : ''}</b><small>{product.authors.join(', ')}</small><small>{product.categoryPath.map((item) => item.name).join(' / ')} · {money(product.price)}</small><small>Stock: {product.stockQuantity} · Reserved: {product.reservedQuantity}</small></div>
                  <div className="admin-book-actions"><button type="button" onClick={() => editBook(product)}>Edit</button><button type="button" onClick={() => removeBook(product)}>Delete</button></div>
                </article>)}
                {!products.length && <p className="admin-empty">No products yet. Add the first item using the form.</p>}
              </div>}
            </section>
          </div>
          <section className="admin-categories">
            <div className="admin-form-title"><div><h2>Category management</h2><p>Create, update or deactivate categories across Books, Stationery, Science Equipment, and Educational Aids.</p></div></div>
            <div className="admin-category-layout">
              <form className="admin-category-form" onSubmit={saveCategory}>
                <h3>{categoryForm.id ? 'Edit category' : 'Add category or subcategory'}</h3>
                <label>Parent category<select required value={categoryForm.parentId} onChange={(event) => setCategoryForm({ ...categoryForm, parentId: event.target.value })}><option value="">Choose a parent</option>{categories.filter((item) => isCategoryPathActive(item, categories)).map((item) => <option key={item.id} value={item.id}>{categoryPathLabel(item, categories)}</option>)}</select></label>
                <label>Name<input required maxLength="100" value={categoryForm.name} onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })} /></label>
                <label>Description <span className="optional">Optional</span><textarea rows="2" maxLength="500" value={categoryForm.description} onChange={(event) => setCategoryForm({ ...categoryForm, description: event.target.value })} /></label>
                <label>Display order<input type="number" min="0" max="10000" step="1" value={categoryForm.sortOrder} onChange={(event) => setCategoryForm({ ...categoryForm, sortOrder: event.target.value })} /></label>
                {categoryForm.id && <label className="category-active"><input type="checkbox" checked={categoryForm.isActive} onChange={(event) => setCategoryForm({ ...categoryForm, isActive: event.target.checked })} /> Active in the storefront</label>}
                <div className="admin-category-form-actions"><button className="admin-new" disabled={categorySaving}>{categorySaving ? 'Saving…' : categoryForm.id ? 'Save category' : 'Add category'}</button>{categoryForm.id && <button type="button" className="admin-text-btn" onClick={() => { setCategoryForm(emptyCategory); setCategoryBaseline(emptyCategory); }}>Cancel</button>}</div>
              </form>
              <div className="admin-category-list">
                {categories.filter((item) => item.parentId !== null).map((item) => <article className={`admin-category-row ${item.isActive ? '' : 'inactive'}`} key={item.id}>
                  <div><b>{categoryPathLabel(item, categories)}</b><small>{item.productCount} products · {item.childCount} subcategories{item.isActive ? '' : ' · inactive'}</small></div>
                  <div className="admin-book-actions"><button type="button" onClick={() => { const nextCategory = { ...item, parentId: String(item.parentId) }; setCategoryForm(nextCategory); setCategoryBaseline(nextCategory); }}>Edit</button>{item.isActive && <button type="button" onClick={() => removeCategory(item)}>Deactivate</button>}</div>
                </article>)}
              </div>
            </div>
          </section>
          <section className="admin-reservations">
            <div className="admin-form-title"><div><h2>Order &amp; Proof of Payment management</h2><p>Reservation progress and payment verification are managed separately. Verify funds against your bank record before approving.</p></div><b>{filteredReservations.length} of {reservations.length} requests</b></div>
            <div className="reservation-filters">
              <label>Search<input type="search" value={reservationSearch} onChange={(event) => setReservationSearch(event.target.value)} placeholder="Reference, customer, phone, email or book" /></label>
              <label>Order status<select value={reservationStatusFilter} onChange={(event) => setReservationStatusFilter(event.target.value)}><option value="all">All statuses</option>{['pending', 'approved', 'declined', 'cancelled', 'expired', 'collected', 'delivered'].map((status) => <option key={status} value={status}>{reservationStatusLabel(status)}</option>)}</select></label>
              <label>Payment status<select value={paymentStatusFilter} onChange={(event) => setPaymentStatusFilter(event.target.value)}><option value="all">All payment statuses</option>{['awaiting_payment', 'proof_submitted', 'verified', 'rejected'].map((status) => <option key={status} value={status}>{paymentStatusLabel(status)}</option>)}</select></label>
              <label>Fulfilment<select value={fulfilmentFilter} onChange={(event) => setFulfilmentFilter(event.target.value)}><option value="all">Delivery and pickup</option><option value="delivery">Delivery</option><option value="pickup">In-store pickup</option></select></label>
              <label>Sort by<select value={reservationSort} onChange={(event) => setReservationSort(event.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="reference">Reference</option><option value="customer">Customer name</option></select></label>
            </div>
            {!reservations.length ? <p className="admin-empty">No orders have been submitted.</p> : !filteredReservations.length ? <p className="admin-empty">No orders match these filters.</p> : (
              <div className="reservation-table-wrap">
                <table className="reservation-table">
                  <thead><tr><th>Reference</th><th>Items · quantity</th><th>Customer</th><th>Phone</th><th>Email</th><th>Date</th><th>Fulfilment</th><th>Payment</th><th>Order</th><th>Actions</th></tr></thead>
                  <tbody>{filteredReservations.map((reservation) => {
                    const quantity = reservation.items.reduce((sum, item) => sum + item.quantity, 0);
                    return <tr key={reservation.id}>
                      <td><button type="button" className="reservation-reference" onClick={() => viewReservation(reservation)}>{reservation.reservation_code}</button></td>
                      <td>{reservation.items.map((item) => <div key={`${reservation.id}-${item.productId}`}>{item.title} × {item.quantity}</div>)}</td>
                      <td>{reservation.customer_name}</td>
                      <td><a href={`tel:${reservation.phone.replace(/[^\d+]/g, '')}`}>{reservation.phone}</a></td>
                      <td><a href={`mailto:${reservation.email}`}>{reservation.email}</a></td>
                      <td>{new Date(reservation.created_at).toLocaleString()}</td>
                      <td>{reservation.fulfilmentMethod === 'delivery' ? 'Delivery' : 'In-store pickup'}</td>
                      <td><span className={`status-pill payment-${reservation.paymentStatus}`}>{paymentStatusLabel(reservation.paymentStatus)}</span></td>
                      <td><span className={`status-pill status-${reservation.status}`}>{reservationStatusLabel(reservation.status)}</span></td>
                      <td><button type="button" className="admin-text-btn" disabled={reservationActionBusy === reservation.id} onClick={() => viewReservation(reservation)}>View · {quantity}</button></td>
                    </tr>;
                  })}</tbody>
                </table>
              </div>
            )}
          </section>
          {selectedReservation && <div className="reservation-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedReservationId(''); }}>
            <section className="reservation-dialog" role="dialog" aria-modal="true" aria-labelledby="reservation-dialog-title">
              <div className="reservation-dialog-heading"><div><BackButton onBack={() => setSelectedReservationId('')} className="reservation-detail-back" /><span className="eyebrow">ORDER DETAILS</span><h2 id="reservation-dialog-title">{selectedReservation.reservation_code}</h2></div><button type="button" className="reservation-dialog-close" aria-label="Close order details" onClick={() => setSelectedReservationId('')}>×</button></div>
              <div className="reservation-detail-statuses"><div><span>Order status</span><b className={`status-pill status-${selectedReservation.status}`}>{reservationStatusLabel(selectedReservation.status)}</b></div><div><span>Payment status</span><b className={`status-pill payment-${selectedReservation.paymentStatus}`}>{paymentStatusLabel(selectedReservation.paymentStatus)}</b></div></div>
              <div className="reservation-detail-grid">
                <div><b>Customer</b><span>{selectedReservation.customer_name}</span><a href={`mailto:${selectedReservation.email}`}>{selectedReservation.email}</a><a href={`tel:${selectedReservation.phone.replace(/[^\d+]/g, '')}`}>{selectedReservation.phone}</a></div>
                <div><b>Fulfilment</b><span>{selectedReservation.fulfilmentMethod === 'delivery' ? 'Delivery' : 'In-store pickup'}</span><span>{selectedReservation.fulfilmentMethod === 'delivery' ? selectedReservation.deliveryAddress : `${selectedReservation.store_name} — ${selectedReservation.store_address}`}</span><small>Created {new Date(selectedReservation.created_at).toLocaleString()}</small><small>Request expires {new Date(selectedReservation.hold_expires_at).toLocaleString()}</small></div>
              </div>
              <div className="reservation-detail-block"><h3>Items and totals</h3>{selectedReservation.items.map((item, index) => <div className="reservation-detail-item" key={`${selectedReservation.id}-${item.productId}-${index}`}><span>{item.title} × {item.quantity}</span><b>{money(item.price * item.quantity)}</b></div>)}<div className="reservation-detail-item"><span>Total</span><b>{money(selectedReservation.total)}</b></div><div className="reservation-detail-item"><span>Commitment fee · balance due</span><b>{money(selectedReservation.commitment_fee)} · {money(selectedReservation.balance_due)}</b></div></div>
              <div className="reservation-detail-block"><h3>Proof of payment</h3><p>Payment reference: {selectedReservation.payment_reference || 'Not provided'} · Date: {selectedReservation.payment_date || 'Not provided'}</p>{selectedReservation.paymentReviewNote || selectedReservation.review_note ? <p className="admin-notice">Review note: {selectedReservation.paymentReviewNote || selectedReservation.review_note}</p> : null}
                {selectedReservation.hasProof ? <button type="button" className="admin-text-btn" disabled={reservationActionBusy === selectedReservation.id} onClick={() => downloadProof(selectedReservation)}>Download private proof</button> : <p>No proof uploaded.</p>}
                {selectedReservation.status === 'pending' && selectedReservation.paymentStatus === 'proof_submitted' && <div className="reservation-detail-actions"><button type="button" className="admin-new" disabled={reservationActionBusy === selectedReservation.id} onClick={() => reviewPayment(selectedReservation, 'verified')}>Verify payment</button><button type="button" className="admin-reject" disabled={reservationActionBusy === selectedReservation.id} onClick={() => reviewPayment(selectedReservation, 'rejected')}>Reject proof</button></div>}
              </div>
              <div className="reservation-detail-block"><h3>Order actions</h3>{selectedReservation.status === 'pending' && <div className="reservation-detail-actions">
                <button type="button" className="admin-new" disabled={reservationActionBusy === selectedReservation.id || selectedReservation.paymentStatus !== 'verified'} onClick={() => updateReservationStatus(selectedReservation, 'approved')}>Approve &amp; reserve stock</button>
                {selectedReservation.paymentStatus !== 'verified' && <small>Verify payment before approval.</small>}
                <button type="button" className="admin-reject" disabled={reservationActionBusy === selectedReservation.id} onClick={() => updateReservationStatus(selectedReservation, 'declined')}>Decline</button>
                <button type="button" className="admin-text-btn" disabled={reservationActionBusy === selectedReservation.id} onClick={() => updateReservationStatus(selectedReservation, 'cancelled')}>Cancel</button>
                <button type="button" className="admin-text-btn" disabled={reservationActionBusy === selectedReservation.id} onClick={() => updateReservationStatus(selectedReservation, 'expired')}>Expire</button>
              </div>}
                {selectedReservation.status === 'approved' && <div className="reservation-detail-actions">
                  {selectedReservation.fulfilmentMethod === 'pickup' && <button type="button" className="admin-new" disabled={reservationActionBusy === selectedReservation.id} onClick={() => updateReservationStatus(selectedReservation, 'collected')}>Mark collected</button>}
                  {selectedReservation.fulfilmentMethod === 'delivery' && <button type="button" className="admin-new" disabled={reservationActionBusy === selectedReservation.id} onClick={() => updateReservationStatus(selectedReservation, 'delivered')}>Mark delivered</button>}
                  <button type="button" className="admin-text-btn" disabled={reservationActionBusy === selectedReservation.id} onClick={() => updateReservationStatus(selectedReservation, 'cancelled')}>Cancel</button>
                  <button type="button" className="admin-text-btn" disabled={reservationActionBusy === selectedReservation.id} onClick={() => updateReservationStatus(selectedReservation, 'expired')}>Expire</button>
                </div>}
                {!['pending', 'approved'].includes(selectedReservation.status) && <p>This order is in a final status and cannot be changed.</p>}
              </div>
              <div className="reservation-detail-block"><h3>Audit history</h3>{reservationAudit.length ? <ol className="reservation-audit-list">{reservationAudit.map((entry, index) => <li key={`${entry.createdAt}-${index}`}><b>{entry.action.replaceAll('_', ' ')}</b><span>{new Date(entry.createdAt).toLocaleString()} · {entry.actor}</span><small>Order: {reservationStatusLabel(entry.reservationStatus)} · Payment: {paymentStatusLabel(entry.paymentStatus)}</small>{entry.note && <p>{entry.note}</p>}</li>)}</ol> : <p>{reservationAuditLoading ? 'Loading audit history…' : 'No audit events are available.'}</p>}</div>
            </section>
          </div>}
        </main>
      )}
    </div>
  );
}
