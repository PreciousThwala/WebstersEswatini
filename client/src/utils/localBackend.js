import seedData from '../data/seedCatalog.json';

const STORAGE_KEY = 'websters-standalone-db-v1';
const SESSION_KEY = 'websters-standalone-admin-sessions';

const STORES = [
  {
    id: 'mbabane-dzeliwe',
    name: 'Mbabane — Dzeliwe Street',
    town: 'Mbabane',
    address: 'No. 120 Dzeliwe Street, Mbabane',
    phone: '+268 2404 2242',
    email: 'mbabane@webstersbooks.co.sz',
    hours: 'Confirm operating hours with branch',
    lat: -26.3220947,
    lng: 31.1446041,
    mapEmbed: 'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d14304.544079242576!2d31.1446041!3d-26.3220947!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1ee8cfcb54065211%3A0x21f798d72b2b5f14!2sWebsters%20Bookshop!5e0!3m2!1sen!2s!4v1722848297361!5m2!1sen!2s',
    map: 'https://www.google.com/maps/search/?api=1&query=Websters+Books+120+Dzeliwe+Street+Mbabane+Eswatini',
    addressPending: false,
  },
  {
    id: 'mbabane-swazi-plaza',
    name: 'Mbabane — Swazi Plaza',
    town: 'Mbabane',
    address: 'Swazi Plaza, Mbabane',
    phone: '+268 2404 2560',
    email: 'info@webstersbooks.co.sz',
    hours: 'Confirm operating hours with branch',
    lat: null,
    lng: null,
    mapEmbed: null,
    map: 'https://www.google.com/maps/search/?api=1&query=Websters+Books+Swazi+Plaza+Mbabane+Eswatini',
    addressPending: false,
  },
  {
    id: 'manzini',
    name: 'Manzini — Bhunu Mall',
    town: 'Manzini',
    address: 'Bhunu Mall, Shop No. U21, Manzini',
    phone: '+268 2505 5227',
    email: 'manzini@webstersbooks.co.sz',
    hours: 'Confirm operating hours with branch',
    lat: -26.4966848,
    lng: 31.3787282,
    mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3570.7285126654488!2d31.378728199999998!3d-26.496684799999993!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1eef4f00279ce7ed%3A0x2e137c69060272b7!2sWebstersbooks%20Manzini!5e0!3m2!1sen!2s!4v1723126438756!5m2!1sen!2s',
    map: 'https://www.google.com/maps/search/?api=1&query=Websters+Books+Bhunu+Mall+Manzini+Eswatini',
    addressPending: false,
  },
  {
    id: 'siteki',
    name: 'Siteki',
    town: 'Siteki',
    address: 'Unit 3, Plot No. 18, opposite Mpumalanga Supermarket, Siteki',
    phone: '+268 2343 4197',
    email: 'siteki@webstersbooks.co.sz',
    hours: 'Confirm operating hours with branch',
    lat: -26.4547794,
    lng: 31.9470068,
    mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3572.0294571631216!2d31.9470068!3d-26.4547794!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1ee5e9006f1c45d1%3A0xf9f48c285c85ec54!2sWebstersbooks%20Siteki!5e0!3m2!1sen!2s!4v1723211671438!5m2!1sen!2s',
    map: 'https://www.google.com/maps/search/?api=1&query=Websters+Books+Siteki+Eswatini',
    addressPending: false,
  },
  {
    id: 'buhleni',
    name: 'Buhleni',
    town: 'Buhleni',
    address: 'Buhleni Plaza, Shop No. 10, Buhleni',
    phone: '+268 2431 6394',
    email: 'buhleni@webstersbooks.co.sz',
    hours: 'Confirm operating hours with branch',
    lat: -25.9254663,
    lng: 31.5084284,
    mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3588.297146386359!2d31.508428400000003!3d-25.9254663!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1ee89b0025e3268b%3A0xe667e3efca5437a5!2sWebstersbooks%20Buhleni!5e0!3m2!1sen!2s!4v1723211574524!5m2!1sen!2s',
    map: 'https://www.google.com/maps/search/?api=1&query=Websters+Books+Buhleni+Eswatini',
    addressPending: false,
  },
  {
    id: 'nhlangano',
    name: 'Nhlangano',
    town: 'Nhlangano',
    address: 'Shop No. 1, Lot 218 – 5th Street, Nhlangano',
    phone: '+268 2207 8330',
    email: 'nhlangano@webstersbooks.co.sz',
    hours: 'Confirm operating hours with branch',
    lat: -27.1138692,
    lng: 31.2001802,
    mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3551.347292888223!2d31.200180200000002!3d-27.113869200000003!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1eefa100181a2fbb%3A0x6c9d28cf5cf1b7!2sWebstersbooks%20Nhlangano!5e0!3m2!1sen!2s!4v1723485799714!5m2!1sen!2s',
    map: 'https://www.google.com/maps/search/?api=1&query=Websters+Books+5th+Street+Nhlangano+Eswatini',
    addressPending: false,
  },
];

const POLICY = {
  commitmentFeePercent: 20,
  holdHours: 24,
  paymentInstructions: 'Contact your selected branch to confirm current payment details. Use your reservation number as the payment reference.',
};

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.categories) && Array.isArray(parsed.products)) {
        return {
          categories: parsed.categories,
          products: parsed.products,
          reservations: parsed.reservations || [],
          audits: parsed.audits || [],
          contacts: parsed.contacts || [],
          newsletter: parsed.newsletter || [],
        };
      }
    }
  } catch { /* fall back to seed */ }
  const initial = {
    categories: seedData.categories.map((c) => ({ ...c })),
    products: seedData.products.map((p) => ({ ...p })),
    reservations: [],
    audits: [],
    contacts: [],
    newsletter: [],
  };
  saveDb(initial);
  return initial;
}

function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch { /* ignore quota issues */ }
}

function getCategoryPath(id, categories) {
  const path = [];
  let cur = categories.find((c) => c.id === Number(id));
  while (cur) {
    path.unshift(cur);
    cur = categories.find((c) => c.id === cur.parentId);
  }
  return path;
}

function getDescendantIds(id, categories, activeOnly = false) {
  const start = categories.find((c) => c.id === Number(id));
  if (!start || (activeOnly && !start.isActive)) return [];
  const ids = [start.id];
  const queue = [start.id];
  while (queue.length) {
    const parentId = queue.shift();
    for (const child of categories) {
      if (child.parentId === parentId && (!activeOnly || child.isActive)) {
        ids.push(child.id);
        queue.push(child.id);
      }
    }
  }
  return ids;
}

function enrichProduct(p, categories) {
  const path = getCategoryPath(p.categoryId, categories);
  return {
    ...p,
    categoryPath: path,
    categoryName: path.length ? path[path.length - 1].name : p.categoryName || '',
    mainCategoryId: path.length ? path[0].id : p.mainCategoryId || null,
    mainCategoryName: path.length ? path[0].name : p.mainCategoryName || '',
    mainCategorySlug: path.length ? path[0].slug : p.mainCategorySlug || '',
  };
}

function isCategoryVisible(id, categories) {
  const path = getCategoryPath(id, categories);
  return path.length > 0 && path.every((c) => c.isActive);
}

function requireAdmin(headers = {}) {
  const auth = headers.Authorization || headers.authorization || '';
  const token = auth.replace(/^Bearer\s+/i, '').trim();
  if (!token) throw { status: 401, error: 'Admin sign-in is required.' };
  const sessions = JSON.parse(sessionStorage.getItem(SESSION_KEY) || '{}');
  const exp = sessions[token];
  if (!exp || exp <= Date.now()) {
    delete sessions[token];
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessions));
    throw { status: 401, error: 'Admin sign-in is required.' };
  }
  return true;
}

export async function handleLocalApi(pathWithQuery, opts = {}) {
  const [rawPath, queryStr = ''] = pathWithQuery.split('?');
  const path = rawPath.replace(/^\/api/, '');
  const method = (opts.method || 'GET').toUpperCase();
  const params = new URLSearchParams(queryStr);
  const body = opts.body ? JSON.parse(opts.body) : {};
  const db = loadDb();

  if (path === '/health' && method === 'GET') {
    return { ok: true, mode: 'standalone' };
  }

  if (path === '/stores' && method === 'GET') {
    return STORES;
  }

  if (path === '/reservation-policy' && method === 'GET') {
    return POLICY;
  }

  if (path === '/categories' && method === 'GET') {
    return db.categories.filter((c) => isCategoryVisible(c.id, db.categories));
  }

  if (path === '/products' && method === 'GET') {
    let items = db.products
      .filter((p) => isCategoryVisible(p.categoryId, db.categories))
      .map((p) => enrichProduct(p, db.categories));

    const categoryId = params.get('categoryId');
    if (categoryId && Number(categoryId) !== 0) {
      const ids = getDescendantIds(Number(categoryId), db.categories, true);
      items = items.filter((p) => ids.includes(p.categoryId));
    }
    const category = params.get('category');
    if (category && category !== 'all') {
      items = items.filter((p) => p.category === category);
    }
    const q = (params.get('q') || '').trim().toLowerCase();
    if (q) {
      items = items.filter((p) => [
        p.title,
        p.isbn,
        p.grade,
        p.curriculum,
        p.examBoard,
        p.publisher,
        ...(p.authors || []),
        ...(p.categoryPath || []).map((c) => c.name),
      ].some((v) => String(v || '').toLowerCase().includes(q)));
    }
    const grade = (params.get('grade') || '').trim().toLowerCase();
    if (grade) items = items.filter((p) => String(p.grade || '').toLowerCase().includes(grade));
    const curriculum = (params.get('curriculum') || '').trim().toLowerCase();
    if (curriculum) items = items.filter((p) => String(p.curriculum || '').toLowerCase().includes(curriculum));
    const availability = params.get('availability');
    if (availability && ['available', 'check', 'unavailable'].includes(availability)) {
      items = items.filter((p) => p.availability === availability);
    }
    const featured = params.get('featured');
    if (featured === 'true' || featured === '1') {
      items = items.filter((p) => p.isFeatured);
    }

    const sort = params.get('sort') || 'newest';
    if (sort === 'title') items.sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === 'price_low') items.sort((a, b) => a.price - b.price || a.title.localeCompare(b.title));
    else if (sort === 'price_high') items.sort((a, b) => b.price - a.price || a.title.localeCompare(b.title));
    else items.sort((a, b) => b.id - a.id);

    return items;
  }

  if (path === '/contact' && method === 'POST') {
    const { name, email, phone = '', town = '', region = '', subject = '', message, termsAccepted, marketingOptIn = false } = body;
    if (!String(name || '').trim() || !String(message || '').trim() || !/^\S+@\S+\.\S+$/.test(String(email || ''))) {
      throw { status: 400, error: 'Enter your name, a valid email address, and a message.' };
    }
    if (termsAccepted !== true) throw { status: 400, error: 'Please accept the Terms & Conditions to send your message.' };
    db.contacts.push({ name, email, phone, town: town || region, subject, message, marketingOptIn, createdAt: new Date().toISOString() });
    saveDb(db);
    return { ok: true, message: 'Thanks! We will get back to you shortly.' };
  }

  if (path === '/newsletter' && method === 'POST') {
    const { email } = body;
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) throw { status: 400, error: 'Enter a valid email.' };
    db.newsletter.push({ email, createdAt: new Date().toISOString() });
    saveDb(db);
    return { ok: true, message: 'You are on the list!' };
  }

  if (path === '/reservations' && method === 'POST') {
    const { name, email, phone, fulfilmentMethod = 'pickup', storeName = '', deliveryAddress = '', items = [], termsAccepted, proofDataUrl = '', paymentReference = '', paymentDate = '' } = body;
    if (!String(name || '').trim() || !/^\S+@\S+\.\S+$/.test(String(email || '')) || !String(phone || '').trim() || !Array.isArray(items) || !items.length) {
      throw { status: 400, error: 'Enter your name, valid email, phone number and at least one item.' };
    }
    if (termsAccepted !== true) throw { status: 400, error: 'Please accept the Terms & Conditions to create a reservation.' };
    let store = null;
    if (fulfilmentMethod === 'pickup') {
      store = STORES.find((s) => s.name === storeName);
      if (!store) throw { status: 400, error: 'Choose one of the Websters pickup branches.' };
    } else if (!String(deliveryAddress || '').trim()) {
      throw { status: 400, error: 'Enter your delivery address.' };
    }

    const lineItems = items.map((entry) => {
      const prod = db.products.find((p) => p.id === Number(entry.id));
      if (!prod) throw { status: 400, error: 'One or more selected products are no longer available.' };
      const qty = Math.max(1, Math.min(99, Number(entry.qty) || 1));
      return {
        productId: prod.id,
        title: prod.title,
        authors: (prod.authors || []).join(', '),
        price: prod.price,
        quantity: qty,
      };
    });

    const total = Math.round(lineItems.reduce((s, i) => s + i.price * i.quantity, 0) * 100) / 100;
    const commitmentFee = Math.round(total * POLICY.commitmentFeePercent) / 100;
    const balanceDue = Math.round((total - commitmentFee) * 100) / 100;
    const now = new Date();
    const id = crypto.randomUUID();
    const reservationCode = `WB-${id.slice(0, 8).toUpperCase()}`;
    const hasProof = Boolean(proofDataUrl);

    const record = {
      id,
      reservation_code: reservationCode,
      reservationCode,
      customer_name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      fulfilmentMethod,
      deliveryAddress: deliveryAddress.trim(),
      store_name: store ? store.name : 'Delivery',
      storeName: store ? store.name : 'Delivery',
      store_address: store ? store.address : deliveryAddress.trim(),
      total,
      commitment_fee: commitmentFee,
      commitmentFee,
      balance_due: balanceDue,
      balanceDue,
      status: 'pending',
      paymentStatus: hasProof ? 'proof_submitted' : 'awaiting_payment',
      hasProof,
      proofDataUrl: proofDataUrl || '',
      payment_reference: paymentReference.trim(),
      payment_date: paymentDate,
      paymentReviewNote: '',
      created_at: now.toISOString(),
      hold_expires_at: new Date(now.getTime() + POLICY.holdHours * 3600 * 1000).toISOString(),
      holdExpiresAt: new Date(now.getTime() + POLICY.holdHours * 3600 * 1000).toISOString(),
      items: lineItems,
    };
    db.reservations.unshift(record);
    db.audits.push({
      reservationId: id,
      actor: 'customer',
      action: hasProof ? 'reservation_created_with_proof' : 'reservation_created',
      reservationStatus: 'pending',
      paymentStatus: record.paymentStatus,
      note: hasProof ? `Ref: ${record.payment_reference}` : '',
      createdAt: now.toISOString(),
    });
    saveDb(db);
    return { ok: true, reservation: record, paymentInstructions: POLICY.paymentInstructions };
  }

  if (path === '/reservations/lookup' && method === 'POST') {
    const code = String(body.reservationCode || '').trim().toUpperCase();
    const email = String(body.email || '').trim().toLowerCase();
    const found = db.reservations.find((r) => r.reservationCode === code && r.email === email);
    if (!found) throw { status: 404, error: 'Reservation not found for that reference and email.' };
    return { ok: true, reservation: found };
  }

  const proofMatch = path.match(/^\/reservations\/([^/]+)\/proof$/);
  if (proofMatch && method === 'POST') {
    const resId = decodeURIComponent(proofMatch[1]);
    const found = db.reservations.find((r) => r.id === resId && r.email === String(body.email || '').trim().toLowerCase());
    if (!found) throw { status: 404, error: 'Reservation not found.' };
    if (found.status !== 'pending') throw { status: 400, error: 'Proof cannot be uploaded for this reservation status.' };
    found.proofDataUrl = body.proofDataUrl || '';
    found.hasProof = Boolean(found.proofDataUrl);
    found.payment_reference = String(body.paymentReference || '').trim();
    found.payment_date = String(body.paymentDate || '');
    found.paymentStatus = 'proof_submitted';
    found.paymentReviewNote = '';
    db.audits.push({
      reservationId: found.id,
      actor: 'customer',
      action: 'payment_proof_uploaded',
      reservationStatus: found.status,
      paymentStatus: found.paymentStatus,
      note: `Ref: ${found.payment_reference}`,
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    return { ok: true, status: found.status, paymentStatus: found.paymentStatus, message: 'Proof uploaded. Staff will verify it against bank records.' };
  }

  // ---------- Admin Routes ----------
  if (path === '/admin/login' && method === 'POST') {
    const expected = import.meta.env?.VITE_ADMIN_PASSWORD || 'websters-local';
    if (String(body.password || '') !== expected) {
      throw { status: 401, error: 'That admin password is not correct.' };
    }
    const token = crypto.randomUUID().replaceAll('-', '');
    const sessions = JSON.parse(sessionStorage.getItem(SESSION_KEY) || '{}');
    sessions[token] = Date.now() + 8 * 60 * 60 * 1000;
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessions));
    return { ok: true, token };
  }

  if (path === '/admin/logout' && method === 'POST') {
    const auth = (opts.headers?.Authorization || '').replace(/^Bearer\s+/i, '').trim();
    const sessions = JSON.parse(sessionStorage.getItem(SESSION_KEY) || '{}');
    delete sessions[auth];
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessions));
    return { ok: true };
  }

  if (path.startsWith('/admin/')) {
    requireAdmin(opts.headers);

    if (path === '/admin/summary' && method === 'GET') {
      const books = db.products.filter((p) => p.category !== 'stationery' && p.category !== 'gifts');
      const authorMap = new Map();
      for (const b of books) {
        for (const a of b.authors || []) {
          authorMap.set(a, (authorMap.get(a) || 0) + 1);
        }
      }
      const authors = [...authorMap.entries()]
        .map(([name, bookCount], idx) => ({ id: idx + 1, name, bookCount }))
        .sort((a, b) => b.bookCount - a.bookCount || a.name.localeCompare(b.name));
      return { bookCount: books.length, authorCount: authors.length, authors };
    }

    if (path === '/admin/products' && method === 'GET') {
      return db.products.map((p) => enrichProduct(p, db.categories)).sort((a, b) => b.id - a.id);
    }

    if (path === '/admin/categories' && method === 'GET') {
      return db.categories.map((c) => ({
        ...c,
        productCount: db.products.filter((p) => p.categoryId === c.id).length,
        childCount: db.categories.filter((ch) => ch.parentId === c.id).length,
      }));
    }

    if (path === '/admin/products' && method === 'POST') {
      const nextId = Math.max(0, ...db.products.map((p) => p.id)) + 1;
      const catPath = getCategoryPath(body.categoryId, db.categories);
      const newProd = {
        id: nextId,
        title: String(body.title || '').trim(),
        authors: Array.isArray(body.authors) ? body.authors : [],
        author: Array.isArray(body.authors) ? body.authors.join(', ') : '',
        price: Number(body.price) || 0,
        category: catPath[0]?.slug || 'books',
        categoryId: Number(body.categoryId),
        stockQuantity: Number(body.stockQuantity) || 0,
        reservedQuantity: 0,
        isbn: body.isbn || '',
        grade: body.grade || '',
        curriculum: body.curriculum || '',
        examBoard: body.examBoard || '',
        edition: body.edition || '',
        publisher: body.publisher || '',
        isFeatured: Boolean(body.isFeatured),
        availability: body.availability || 'check',
        description: body.description || '',
        badge: body.badge || null,
        color: body.color || '#006738',
        accent: body.accent || '#01a49e',
        coverUrl: body.coverDataUrl || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      db.products.push(newProd);
      saveDb(db);
      return enrichProduct(newProd, db.categories);
    }

    const prodIdMatch = path.match(/^\/admin\/products\/(\d+)$/);
    if (prodIdMatch && method === 'PUT') {
      const id = Number(prodIdMatch[1]);
      const idx = db.products.findIndex((p) => p.id === id);
      if (idx < 0) throw { status: 404, error: 'Book not found.' };
      const existing = db.products[idx];
      const catPath = getCategoryPath(body.categoryId, db.categories);
      const updated = {
        ...existing,
        ...body,
        id,
        authors: Array.isArray(body.authors) ? body.authors : existing.authors,
        author: Array.isArray(body.authors) ? body.authors.join(', ') : existing.author,
        category: catPath[0]?.slug || existing.category,
        categoryId: Number(body.categoryId) || existing.categoryId,
        coverUrl: body.removeCover ? null : (body.coverDataUrl || existing.coverUrl),
        updatedAt: new Date().toISOString(),
      };
      db.products[idx] = updated;
      saveDb(db);
      return enrichProduct(updated, db.categories);
    }

    if (prodIdMatch && method === 'DELETE') {
      const id = Number(prodIdMatch[1]);
      db.products = db.products.filter((p) => p.id !== id);
      saveDb(db);
      return { ok: true };
    }

    if (path === '/admin/categories' && method === 'POST') {
      const nextId = Math.max(0, ...db.categories.map((c) => c.id)) + 1;
      const slug = String(body.name || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const created = {
        id: nextId,
        parentId: Number(body.parentId),
        slug,
        name: String(body.name || '').trim(),
        description: body.description || '',
        sortOrder: Number(body.sortOrder) || 0,
        isActive: true,
        isSystem: false,
      };
      db.categories.push(created);
      saveDb(db);
      return created;
    }

    const catIdMatch = path.match(/^\/admin\/categories\/(\d+)$/);
    if (catIdMatch && method === 'PUT') {
      const id = Number(catIdMatch[1]);
      const idx = db.categories.findIndex((c) => c.id === id);
      if (idx < 0) throw { status: 404, error: 'Category not found.' };
      db.categories[idx] = { ...db.categories[idx], ...body, id, parentId: Number(body.parentId) };
      saveDb(db);
      return db.categories[idx];
    }

    if (catIdMatch && method === 'DELETE') {
      const id = Number(catIdMatch[1]);
      const idx = db.categories.findIndex((c) => c.id === id);
      if (idx < 0) throw { status: 404, error: 'Category not found.' };
      db.categories[idx].isActive = false;
      saveDb(db);
      return db.categories[idx];
    }

    if (path === '/admin/reservations' && method === 'GET') {
      return db.reservations;
    }

    const auditMatch = path.match(/^\/admin\/reservations\/([^/]+)\/audit$/);
    if (auditMatch && method === 'GET') {
      const id = decodeURIComponent(auditMatch[1]);
      return db.audits.filter((a) => a.reservationId === id);
    }

    const payMatch = path.match(/^\/admin\/reservations\/([^/]+)\/payment$/);
    if (payMatch && method === 'PATCH') {
      const id = decodeURIComponent(payMatch[1]);
      const res = db.reservations.find((r) => r.id === id);
      if (!res) throw { status: 404, error: 'Reservation not found.' };
      res.paymentStatus = body.status;
      res.paymentReviewNote = body.reviewNote || '';
      db.audits.push({
        reservationId: id,
        actor: 'admin',
        action: body.status === 'verified' ? 'payment_verified' : 'payment_rejected',
        reservationStatus: res.status,
        paymentStatus: res.paymentStatus,
        note: res.paymentReviewNote,
        createdAt: new Date().toISOString(),
      });
      saveDb(db);
      return res;
    }

    const statusMatch = path.match(/^\/admin\/reservations\/([^/]+)\/status$/);
    if (statusMatch && method === 'PATCH') {
      const id = decodeURIComponent(statusMatch[1]);
      const res = db.reservations.find((r) => r.id === id);
      if (!res) throw { status: 404, error: 'Reservation not found.' };
      res.status = body.status;
      db.audits.push({
        reservationId: id,
        actor: 'admin',
        action: `reservation_${body.status}`,
        reservationStatus: res.status,
        paymentStatus: res.paymentStatus,
        note: '',
        createdAt: new Date().toISOString(),
      });
      saveDb(db);
      return res;
    }
  }

  throw { status: 404, error: 'Endpoint not found.' };
}

export function getLocalProofDataUrl(reservationId) {
  const db = loadDb();
  const found = db.reservations.find((r) => r.id === reservationId);
  return found?.proofDataUrl || null;
}
