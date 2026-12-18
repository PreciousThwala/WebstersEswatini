import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  createProduct,
  createCategory,
  deleteProduct,
  getAdminSummary,
  getCategory,
  getCategoryDescendantIds,
  getCategoryPath,
  getProduct,
  getCustomerReservation,
  getReservation,
  getReservationAudit,
  getReservationProofFilename,
  initializeCatalog,
  initializeTaxonomy,
  listCategories,
  listReservations,
  listProducts,
  createReservation,
  reviewReservationPayment,
  saveReservationProof,
  transitionReservation,
  updateProduct,
  updateCategory,
  uploadsDirectory,
} from './catalog.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000;
const paymentProofDirectory = path.join(__dirname, 'private', 'payment-proofs');
await fs.mkdir(paymentProofDirectory, { recursive: true });

const commitmentFeePercent = Number(process.env.COMMITMENT_FEE_PERCENT === undefined ? 20 : process.env.COMMITMENT_FEE_PERCENT);
const reservationHoldHours = Number(process.env.RESERVATION_HOLD_HOURS === undefined ? 24 : process.env.RESERVATION_HOLD_HOURS);
if (!Number.isFinite(commitmentFeePercent) || commitmentFeePercent <= 0 || commitmentFeePercent > 100) {
  throw new Error('COMMITMENT_FEE_PERCENT must be greater than 0 and no more than 100.');
}
if (!Number.isFinite(reservationHoldHours) || reservationHoldHours < 1 || reservationHoldHours > 168) {
  throw new Error('RESERVATION_HOLD_HOURS must be between 1 and 168.');
}

function validateCategory(body, existing = null) {
  const name = String(body.name || '').trim();
  const parentId = body.parentId === null || body.parentId === undefined || body.parentId === ''
    ? existing?.parentId
    : Number(body.parentId);
  const sortOrder = body.sortOrder === undefined ? existing?.sortOrder || 0 : Number(body.sortOrder);
  const parent = Number.isInteger(parentId) ? getCategory(parentId) : null;
  if (!name || name.length > 100) return { error: 'Enter a category name of 1–100 characters.' };
  if (!Number.isInteger(parentId) || !parent || !parent.isActive) return { error: 'Choose an active parent category.' };
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 10000) return { error: 'Sort order must be a whole number from 0 to 10000.' };
  const slug = existing?.slug || name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!slug) return { error: 'Category name must contain at least one letter or number.' };
  return {
    category: {
      parentId,
      slug,
      name,
      description: String(body.description === undefined ? existing?.description || '' : body.description).trim().slice(0, 500),
      sortOrder,
      isActive: body.isActive === undefined ? (existing?.isActive ?? true) : Boolean(body.isActive),
    },
  };
}

app.use(cors());
app.use(express.json({ limit: '6mb' }));

const products = [
  { title: "Rich Dad's - Before You Quit Your Job", author: 'Robert T. Kiyosaki', price: 249, category: 'fiction', color: '#75418a', accent: '#e26d29', badge: 'Bestseller' },
  { title: "Rich Dad's - Guide to Investing", author: 'Robert T. Kiyosaki', price: 320, category: 'fiction', color: '#593576', accent: '#d78540', badge: 'Bestseller' },
  { title: 'The 5AM Club', author: 'Robin Sharma', price: 189, category: 'fiction', color: '#f4f0e9', accent: '#ef8b34', badge: 'Popular read' },
  { title: "Rich Dad's - Poor Dad", author: 'Robert T. Kiyosaki', price: 275, category: 'fiction', color: '#f0ce35', accent: '#202020', badge: 'Bestseller' },
  { title: 'How to Win Friends and Influence People', author: 'Dale Carnegie', price: 199, category: 'fiction', color: '#c8202d', accent: '#f5f0e4', badge: 'Classic' },
  { title: 'Mathematics Grade 8', author: 'Websters Education', price: 275, category: 'school', grade: 'Grade 8', color: '#2d6958', accent: '#b7d0c5', badge: 'School list' },
  { title: 'Premium A4 Notebook', author: 'Websters Stationery', price: 85, category: 'stationery', color: '#b0a07f', accent: '#f2ecdc', badge: 'In stock' },
  { title: 'Websters Gift Voucher', author: 'Websters', price: 200, category: 'gifts', color: '#1d3557', accent: '#d5b25d', badge: 'Easy gifting' },
];
const adminPassword = process.env.ADMIN_PASSWORD || (process.env.NODE_ENV === 'production' ? '' : 'websters-local');
const adminSessions = new Map();
initializeTaxonomy();
initializeCatalog(products);

function isAdmin(req, res, next) {
  const token = req.get('authorization')?.replace(/^Bearer\s+/i, '') || '';
  const expiresAt = adminSessions.get(token);
  if (!token || !expiresAt || expiresAt <= Date.now()) {
    adminSessions.delete(token);
    return res.status(401).json({ error: 'Admin sign-in is required.' });
  }
  req.adminToken = token;
  next();
}

function validAdminPassword(password) {
  const expected = Buffer.from(adminPassword);
  const actual = Buffer.from(String(password || ''));
  return Boolean(adminPassword && expected.length === actual.length && crypto.timingSafeEqual(expected, actual));
}

function validateProduct(body) {
  const authors = Array.isArray(body.authors) ? body.authors : String(body.authors || '').split(',');
  const cleanAuthors = [...new Set(authors.map((name) => String(name).trim()).filter(Boolean))];
  const title = String(body.title || '').trim();
  const price = Number(body.price);
  const stockQuantity = Number(body.stockQuantity);
  const categoryId = Number(body.categoryId);
  const categoryRecord = Number.isInteger(categoryId) && categoryId > 0 ? getCategory(categoryId) : null;
  const categoryPath = categoryRecord ? getCategoryPath(categoryId) : [];
  if (!title || title.length > 180) return { error: 'Enter a title of 1–180 characters.' };
  if (!categoryRecord || !categoryRecord.isActive || !categoryPath.length || categoryPath.some((ancestor) => !ancestor.isActive)) return { error: 'Choose an active catalogue category.' };
  if ((categoryPath[0].slug === 'books' && !cleanAuthors.length) || cleanAuthors.length > 10 || cleanAuthors.some((name) => name.length > 120)) return { error: 'Books need 1–10 authors, each no longer than 120 characters.' };
  if (!Number.isFinite(price) || price < 0 || price > 1000000) return { error: 'Enter a valid price.' };
  if (!Number.isSafeInteger(stockQuantity) || stockQuantity < 0 || stockQuantity > 1000000) return { error: 'Enter a whole stock quantity from 0 to 1,000,000.' };
  return {
    product: {
      title,
      authors: cleanAuthors,
      price,
      category: categoryPath[0].slug,
      categoryId,
      stockQuantity,
      isbn: String(body.isbn || '').trim().slice(0, 32),
      grade: String(body.grade || '').trim().slice(0, 80),
      curriculum: String(body.curriculum || '').trim().slice(0, 100),
      examBoard: String(body.examBoard || '').trim().slice(0, 100),
      edition: String(body.edition || '').trim().slice(0, 100),
      publisher: String(body.publisher || '').trim().slice(0, 120),
      isFeatured: Boolean(body.isFeatured),
      availability: ['available', 'check', 'unavailable'].includes(body.availability) ? body.availability : 'check',
      description: String(body.description || '').trim().slice(0, 5000),
      color: /^#[0-9a-f]{6}$/i.test(body.color) ? body.color : '#174b3a',
      accent: /^#[0-9a-f]{6}$/i.test(body.accent) ? body.accent : null,
      badge: String(body.badge || '').trim().slice(0, 40) || null,
    },
  };
}

async function writeCover(dataUrl) {
  if (typeof dataUrl !== 'string') throw new Error('Invalid cover image.');
  const match = dataUrl.match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) throw new Error('Use a PNG, JPEG or WebP cover image.');
  const buffer = Buffer.from(match[2], 'base64');
  if (!buffer.length || buffer.length > 5 * 1024 * 1024) throw new Error('Cover images must be smaller than 5 MB.');
  const isPng = match[1] === 'png' && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const isJpeg = match[1] === 'jpeg' && buffer.subarray(0, 3).equals(Buffer.from([255, 216, 255]));
  const isWebp = match[1] === 'webp' && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  if (!isPng && !isJpeg && !isWebp) throw new Error('The selected file is not a valid image of the specified type.');
  const extension = match[1] === 'jpeg' ? 'jpg' : match[1];
  const filename = `${crypto.randomUUID()}.${extension}`;
  await fs.writeFile(path.join(uploadsDirectory, filename), buffer, { flag: 'wx' });
  return `/uploads/${filename}`;
}

async function removeCover(coverUrl) {
  if (!coverUrl || !coverUrl.startsWith('/uploads/')) return;
  await fs.rm(path.join(uploadsDirectory, path.basename(coverUrl)), { force: true });
}

const stores = [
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

// ---------- API ----------
app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/categories', (_req, res) => res.json(listCategories()));
app.get('/api/stores', (_req, res) => res.json(stores));
app.get('/api/reservation-policy', (_req, res) => res.json({
  commitmentFeePercent,
  holdHours: reservationHoldHours,
  paymentInstructions: process.env.PAYMENT_INSTRUCTIONS || 'Contact your selected branch to confirm current payment details. Use your reservation number as the payment reference.',
}));
app.use('/uploads', express.static(uploadsDirectory, { fallthrough: false, maxAge: '1d' }));

app.get('/api/products', (req, res) => {
  res.json(listProducts({
    category: req.query.category,
    categoryId: req.query.categoryId,
    q: String(req.query.q || '').trim().slice(0, 120),
    sort: req.query.sort,
    grade: String(req.query.grade || '').trim().slice(0, 80),
    curriculum: String(req.query.curriculum || '').trim().slice(0, 100),
    availability: req.query.availability,
    featured: req.query.featured,
  }));
});

app.post('/api/admin/login', (req, res) => {
  if (!adminPassword) return res.status(503).json({ error: 'Set ADMIN_PASSWORD before enabling catalogue management.' });
  if (!validAdminPassword(req.body?.password)) return res.status(401).json({ error: 'That admin password is not correct.' });
  const now = Date.now();
  for (const [token, expiresAt] of adminSessions) if (expiresAt <= now) adminSessions.delete(token);
  const token = crypto.randomBytes(32).toString('hex');
  adminSessions.set(token, now + 8 * 60 * 60 * 1000);
  res.json({ ok: true, token });
});

app.post('/api/admin/logout', isAdmin, (req, res) => {
  adminSessions.delete(req.adminToken);
  res.json({ ok: true });
});
app.get('/api/admin/summary', isAdmin, (_req, res) => res.json(getAdminSummary()));
app.get('/api/admin/products', isAdmin, (_req, res) => res.json(listProducts({ includeInactive: true })));
app.get('/api/admin/categories', isAdmin, (_req, res) => res.json(listCategories({ includeInactive: true })));

app.post('/api/admin/categories', isAdmin, (req, res) => {
  const result = validateCategory(req.body || {});
  if (result.error) return res.status(400).json({ error: result.error });
  if (listCategories({ includeInactive: true }).some((category) => category.parentId === result.category.parentId && category.name.toLowerCase() === result.category.name.toLowerCase())) {
    return res.status(409).json({ error: 'A category with this name already exists under that parent.' });
  }
  try {
    const category = createCategory(result.category);
    res.status(201).json(category);
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({ error: 'A category with this name already exists under that parent.' });
    throw error;
  }
});

app.put('/api/admin/categories/:id', isAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = Number.isInteger(id) ? getCategory(id) : null;
  if (!existing) return res.status(404).json({ error: 'Category not found.' });
  if (existing.parentId === null) return res.status(400).json({ error: 'The Books and Stationery sections cannot be moved or removed.' });
  const result = validateCategory(req.body || {}, existing);
  if (result.error) return res.status(400).json({ error: result.error });
  if (getCategoryDescendantIds(id).includes(result.category.parentId)) return res.status(400).json({ error: 'A category cannot be moved into itself or one of its subcategories.' });
  if (listCategories({ includeInactive: true }).some((category) => category.id !== id && category.parentId === result.category.parentId && category.name.toLowerCase() === result.category.name.toLowerCase())) {
    return res.status(409).json({ error: 'A category with this name already exists under that parent.' });
  }
  try {
    const category = updateCategory(id, result.category);
    res.json(category);
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({ error: 'A category with this name already exists under that parent.' });
    throw error;
  }
});

app.delete('/api/admin/categories/:id', isAdmin, (req, res) => {
  const category = getCategory(Number(req.params.id));
  if (!category) return res.status(404).json({ error: 'Category not found.' });
  if (category.parentId === null) return res.status(400).json({ error: 'The Books and Stationery sections cannot be removed.' });
  const updated = updateCategory(category.id, {
    parentId: category.parentId,
    slug: category.slug,
    name: category.name,
    description: category.description,
    sortOrder: category.sortOrder,
    isActive: false,
  });
  res.json(updated);
});

app.post('/api/admin/products', isAdmin, async (req, res) => {
  const result = validateProduct(req.body || {});
  if (result.error) return res.status(400).json({ error: result.error });
  let coverUrl = null;
  try {
    if (req.body.coverDataUrl) coverUrl = await writeCover(req.body.coverDataUrl);
    const product = createProduct({ ...result.product, coverUrl });
    res.status(201).json(product);
  } catch (error) {
    await removeCover(coverUrl);
    res.status(400).json({ error: error.message || 'The book could not be saved.' });
  }
});

app.put('/api/admin/products/:id', isAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const existing = Number.isInteger(id) ? getProduct(id) : null;
  if (!existing) return res.status(404).json({ error: 'Book not found.' });
  const result = validateProduct(req.body || {});
  if (result.error) return res.status(400).json({ error: result.error });
  let nextCoverUrl = req.body.removeCover ? null : existing.coverUrl;
  let uploadedCoverUrl = null;
  try {
    if (req.body.coverDataUrl) {
      uploadedCoverUrl = await writeCover(req.body.coverDataUrl);
      nextCoverUrl = uploadedCoverUrl;
    }
    const product = updateProduct(id, { ...result.product, coverUrl: nextCoverUrl });
    if (existing.coverUrl !== nextCoverUrl) {
      try {
        await removeCover(existing.coverUrl);
      } catch (error) {
        console.error('Book saved, but the previous cover could not be removed:', error);
        res.json({ ...product, warning: 'The book was saved, but the previous cover image could not be removed.' });
        return;
      }
    }
    res.json(product);
  } catch (error) {
    await removeCover(uploadedCoverUrl);
    res.status(400).json({ error: error.message || 'The book could not be updated.' });
  }
});

app.delete('/api/admin/products/:id', isAdmin, async (req, res) => {
  const product = deleteProduct(Number(req.params.id));
  if (product?.error) return res.status(409).json({ error: product.error });
  if (!product) return res.status(404).json({ error: 'Book not found.' });
  try {
    await removeCover(product.coverUrl);
    res.json({ ok: true });
  } catch (error) {
    console.error('Book removed, but its cover could not be deleted:', error);
    res.json({ ok: true, warning: 'The book was removed, but its cover image file could not be deleted.' });
  }
});

app.post('/api/contact', (req, res) => {
  const { name, email, phone = '', town = '', region = '', subject = '', message, termsAccepted, marketingOptIn = false } = req.body || {};
  const location = town || region;
  if (!String(name || '').trim() || !String(message || '').trim() || !/^\S+@\S+\.\S+$/.test(String(email || ''))) {
    return res.status(400).json({ error: 'Enter your name, a valid email address, and a message.' });
  }
  if (String(name).length > 160 || String(email).length > 254 || String(phone).length > 40 || String(location).length > 80 || String(subject).length > 160 || String(message).length > 5000) {
    return res.status(400).json({ error: 'One or more fields exceed the permitted length.' });
  }
  if (termsAccepted !== true) return res.status(400).json({ error: 'Please accept the Terms & Conditions to send your message.' });
  console.log('Contact message:', { name: String(name).trim(), email: String(email).trim(), phone, town: location, subject, message: String(message).trim(), marketingOptIn: marketingOptIn === true });
  res.json({ ok: true, message: 'Thanks! We will get back to you shortly.' });
});

app.post('/api/newsletter', (req, res) => {
  const { email } = req.body || {};
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email.' });
  console.log('📰 Newsletter signup:', email);
  res.json({ ok: true, message: 'You are on the list!' });
});

app.post('/api/reservations', async (req, res) => {
  const { name, email, phone, storeName, items, termsAccepted } = req.body || {};
  if (!String(name || '').trim() || !/^\S+@\S+\.\S+$/.test(String(email || '')) || !String(phone || '').trim() || !Array.isArray(items) || !items.length) {
    return res.status(400).json({ error: 'Enter your name, valid email, phone number and at least one item.' });
  }
  if (String(name).trim().length > 160 || String(email).trim().length > 254 || String(phone).trim().length > 40 || items.length > 30) {
    return res.status(400).json({ error: 'One or more reservation details exceed the permitted limits.' });
  }
  if (termsAccepted !== true) return res.status(400).json({ error: 'Please accept the Terms & Conditions to create a reservation.' });
  const fulfilmentMethod = String(req.body.fulfilmentMethod || 'pickup').trim().toLowerCase();
  if (!['pickup', 'delivery'].includes(fulfilmentMethod)) return res.status(400).json({ error: 'Choose delivery or in-store pickup.' });
  const deliveryAddress = String(req.body.deliveryAddress || '').trim();
  let store = null;
  if (fulfilmentMethod === 'pickup') {
    store = stores.find((branch) => branch.name === storeName);
    if (!store) return res.status(400).json({ error: 'Choose a valid pickup branch.' });
  } else if (!deliveryAddress || deliveryAddress.length > 500) {
    return res.status(400).json({ error: 'Enter a delivery address of 1–500 characters.' });
  }
  const quantities = new Map();
  for (const item of items) {
    const id = Number(item?.id);
    const quantity = Number(item?.qty);
    if (!Number.isSafeInteger(id) || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 50) {
      return res.status(400).json({ error: 'Each item must have a valid product and a quantity from 1 to 50.' });
    }
    quantities.set(id, (quantities.get(id) || 0) + quantity);
  }
  if ([...quantities.values()].some((quantity) => quantity > 50)) {
    return res.status(400).json({ error: 'A maximum of 50 copies of each title can be reserved.' });
  }
  const orderItems = [...quantities.entries()].map(([id, quantity]) => {
    const product = getProduct(id);
    if (!product || product.availability === 'unavailable' || getCategoryPath(product.categoryId).some((category) => !category.isActive)) return null;
    return {
      productId: product.id,
      title: product.title,
      authors: product.author,
      price: product.price,
      quantity,
      isbn: product.isbn,
      grade: product.grade,
      curriculum: product.curriculum,
      examBoard: product.examBoard,
      edition: product.edition,
    };
  });
  if (orderItems.some((item) => item === null)) return res.status(400).json({ error: 'One or more selected titles are unavailable. Refresh the catalogue and try again.' });
  const proofDataUrl = req.body?.proofDataUrl;
  let decodedProof = null;
  let paymentReference = '';
  let paymentDate = '';
  if (proofDataUrl) {
    paymentReference = String(req.body.paymentReference || '').trim();
    paymentDate = String(req.body.paymentDate || '').trim();
    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(paymentDate) ? new Date(`${paymentDate}T00:00:00Z`) : null;
    if (!paymentReference || paymentReference.length > 120 || !parsedDate || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== paymentDate) {
      return res.status(400).json({ error: 'Enter a payment reference and a valid payment date when uploading proof.' });
    }
    try {
      decodedProof = decodePaymentProof(proofDataUrl);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }
  const total = Math.round(orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
  const commitmentFee = Math.round(total * commitmentFeePercent) / 100;
  const now = new Date();
  const reservation = {
    id: crypto.randomUUID(),
    reservationCode: `WB-${crypto.randomUUID().toUpperCase()}`,
    customerName: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    phone: String(phone).trim(),
    fulfilmentMethod,
    deliveryAddress: fulfilmentMethod === 'delivery' ? deliveryAddress : '',
    storeName: store?.name || '',
    storeAddress: store?.address || '',
    total,
    commitmentFee,
    balanceDue: Math.round((total - commitmentFee) * 100) / 100,
    paymentStatus: decodedProof ? 'proof_submitted' : 'awaiting_payment',
    paymentReference,
    paymentDate,
    createdAt: now.toISOString(),
    holdExpiresAt: new Date(now.getTime() + reservationHoldHours * 60 * 60 * 1000).toISOString(),
  };
  let proofFilename = null;
  try {
    if (decodedProof) {
      proofFilename = `${crypto.randomUUID()}.${decodedProof.extension}`;
      await fs.writeFile(path.join(paymentProofDirectory, proofFilename), decodedProof.buffer, { flag: 'wx', mode: 0o600 });
      reservation.proofFilename = proofFilename;
    }
    createReservation(reservation, orderItems);
    const customerReservation = getCustomerReservation(reservation.reservationCode, reservation.email);
    res.status(201).json({
      ok: true,
      reservation: customerReservation,
      paymentInstructions: process.env.PAYMENT_INSTRUCTIONS || 'Contact your selected branch to confirm current payment details. Use your reservation number as the payment reference.',
    });
  } catch (error) {
    if (proofFilename) await fs.rm(path.join(paymentProofDirectory, proofFilename), { force: true });
    console.error('Could not create reservation:', error);
    res.status(500).json({ error: 'The reservation could not be saved. Please try again or contact your selected branch.' });
  }
});

function decodePaymentProof(dataUrl) {
  if (typeof dataUrl !== 'string') throw new Error('Select a PDF, PNG or JPEG payment receipt.');
  const match = dataUrl.match(/^data:(application\/pdf|image\/png|image\/jpeg);base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) throw new Error('Use a PDF, PNG or JPEG payment receipt.');
  const buffer = Buffer.from(match[2], 'base64');
  if (!buffer.length || buffer.length > 4 * 1024 * 1024) throw new Error('Payment receipts must be 4 MB or smaller.');
  const isPdf = match[1] === 'application/pdf' && buffer.toString('ascii', 0, 5) === '%PDF-';
  const isPng = match[1] === 'image/png' && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const isJpeg = match[1] === 'image/jpeg' && buffer.subarray(0, 3).equals(Buffer.from([255, 216, 255]));
  if (!isPdf && !isPng && !isJpeg) throw new Error('The receipt does not match its selected file type.');
  return { buffer, extension: isPdf ? 'pdf' : isPng ? 'png' : 'jpg' };
}

app.post('/api/reservations/:id/proof', async (req, res) => {
  const reservation = getReservation(req.params.id);
  if (!reservation || reservation.email !== String(req.body?.email || '').trim().toLowerCase()) {
    return res.status(404).json({ error: 'Reservation not found. Check the reservation number and email address.' });
  }
  if (new Date(reservation.hold_expires_at) <= new Date() || reservation.status !== 'pending' || !['awaiting_payment', 'rejected'].includes(reservation.paymentStatus)) {
    return res.status(409).json({ error: 'This reservation is no longer accepting payment proof. Contact your selected branch for help.' });
  }
  const paymentReference = String(req.body?.paymentReference || '').trim();
  const paymentDate = String(req.body?.paymentDate || '').trim();
  const parsedPaymentDate = /^\d{4}-\d{2}-\d{2}$/.test(paymentDate) ? new Date(`${paymentDate}T00:00:00Z`) : null;
  if (!paymentReference || paymentReference.length > 120 || !parsedPaymentDate || Number.isNaN(parsedPaymentDate.getTime()) || parsedPaymentDate.toISOString().slice(0, 10) !== paymentDate) {
    return res.status(400).json({ error: 'Enter the payment reference and a valid payment date.' });
  }
  let decoded;
  try {
    decoded = decodePaymentProof(req.body?.proofDataUrl);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
  const filename = `${crypto.randomUUID()}.${decoded.extension}`;
  const destination = path.join(paymentProofDirectory, filename);
  const previousFilename = getReservationProofFilename(reservation.id);
  try {
    await fs.writeFile(destination, decoded.buffer, { flag: 'wx', mode: 0o600 });
    const updated = saveReservationProof(reservation.id, { filename, paymentReference, paymentDate });
    if (!updated) {
      await fs.rm(destination, { force: true });
      return res.status(409).json({ error: 'This reservation has expired or its status changed. Contact your selected branch.' });
    }
    if (previousFilename) await fs.rm(path.join(paymentProofDirectory, path.basename(previousFilename)), { force: true });
    res.json({ ok: true, status: updated.status, paymentStatus: updated.paymentStatus, message: 'Proof submitted. Payment is pending staff verification; an upload is not payment confirmation.' });
  } catch (error) {
    await fs.rm(destination, { force: true }).catch((cleanupError) => console.error('Could not remove incomplete receipt:', cleanupError));
    console.error('Could not save payment proof:', error);
    res.status(500).json({ error: 'We could not save the receipt. Please try again or contact your selected branch.' });
  }
});

app.post('/api/reservations/lookup', (req, res) => {
  const { reservationCode, email } = req.body || {};
  const reservation = getCustomerReservation(reservationCode, email);
  if (!reservation) return res.status(404).json({ error: 'Reservation not found. Check the reference number and email address.' });
  res.json({ ok: true, reservation });
});

app.get('/api/admin/reservations', isAdmin, (_req, res) => res.json(listReservations()));
app.get('/api/admin/reservations/:id/audit', isAdmin, (req, res) => {
  if (!getReservation(req.params.id)) return res.status(404).json({ error: 'Reservation not found.' });
  res.json(getReservationAudit(req.params.id));
});

app.get('/api/admin/reservations/:id/proof', isAdmin, (req, res) => {
  const filename = getReservationProofFilename(req.params.id);
  if (!filename) return res.status(404).json({ error: 'Payment receipt not found.' });
  const safeFilename = path.basename(filename);
  res.set({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' });
  res.download(path.join(paymentProofDirectory, safeFilename), `payment-proof-${req.params.id}.${path.extname(safeFilename).slice(1)}`, (error) => {
    if (error && !res.headersSent) res.status(404).json({ error: 'Payment receipt not found.' });
  });
});

app.patch('/api/admin/reservations/:id/payment', isAdmin, (req, res) => {
  const { status, reviewNote = '' } = req.body || {};
  if (!['verified', 'rejected'].includes(status)) return res.status(400).json({ error: 'Choose verified or rejected for the payment status.' });
  if (String(reviewNote).length > 500) return res.status(400).json({ error: 'The payment review note must be 500 characters or fewer.' });
  const reservation = reviewReservationPayment(req.params.id, { status, reviewNote: String(reviewNote).trim() });
  if (reservation?.error) return res.status(409).json({ error: reservation.error });
  if (!reservation) return res.status(404).json({ error: 'Reservation not found.' });
  res.json({ ok: true, reservation });
});

app.patch('/api/admin/reservations/:id/status', isAdmin, (req, res) => {
  const { status, note = '' } = req.body || {};
  if (!['approved', 'declined', 'cancelled', 'expired', 'collected', 'delivered'].includes(status)) {
    return res.status(400).json({ error: 'Choose a valid reservation status.' });
  }
  if (String(note).length > 500) return res.status(400).json({ error: 'The action note must be 500 characters or fewer.' });
  const reservation = transitionReservation(req.params.id, { status, note: String(note).trim() });
  if (reservation?.error) return res.status(409).json({ error: reservation.error });
  if (!reservation) return res.status(404).json({ error: 'Reservation not found.' });
  res.json({ ok: true, reservation });
});

// ---------- Serve built client in production ----------
const dist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(dist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(dist, 'index.html'), (err) => err && next());
});

app.listen(PORT, () => console.log(`Websters server running on http://localhost:${PORT}`));
