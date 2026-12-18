import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

let catalog;
let dataDirectory;
let originalDataDirectory;

before(async () => {
  dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'websters-catalog-test-'));
  originalDataDirectory = process.env.WEBSTERS_DATA_DIR;
  process.env.WEBSTERS_DATA_DIR = dataDirectory;
  const legacyDb = new DatabaseSync(path.join(dataDirectory, 'websters.sqlite'));
  legacyDb.exec(`
    CREATE TABLE products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      price REAL NOT NULL,
      category TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT '#174b3a',
      accent TEXT,
      badge TEXT,
      description TEXT NOT NULL DEFAULT '',
      isbn TEXT NOT NULL DEFAULT '',
      cover_url TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE authors (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, name_key TEXT NOT NULL UNIQUE);
    CREATE TABLE product_authors (
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      author_id INTEGER NOT NULL REFERENCES authors(id) ON DELETE CASCADE,
      PRIMARY KEY (product_id, author_id)
    );
    CREATE TABLE reservations (
      id TEXT PRIMARY KEY,
      reservation_code TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      store_name TEXT NOT NULL,
      store_address TEXT NOT NULL,
      total REAL NOT NULL,
      commitment_fee REAL NOT NULL,
      balance_due REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'awaiting_proof',
      proof_status TEXT NOT NULL DEFAULT 'not_uploaded',
      payment_reference TEXT NOT NULL DEFAULT '',
      payment_date TEXT NOT NULL DEFAULT '',
      proof_filename TEXT,
      review_note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      hold_expires_at TEXT NOT NULL,
      reviewed_at TEXT
    );
    CREATE TABLE reservation_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reservation_id TEXT NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      authors TEXT NOT NULL,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      isbn TEXT NOT NULL DEFAULT '',
      grade TEXT NOT NULL DEFAULT '',
      curriculum TEXT NOT NULL DEFAULT '',
      exam_board TEXT NOT NULL DEFAULT '',
      edition TEXT NOT NULL DEFAULT ''
    );
    INSERT INTO products (title, price, category, color, created_at, updated_at)
    VALUES ('Legacy school title', 40, 'school', '#174b3a', '2025-01-01', '2025-01-01');
    INSERT INTO authors (name, name_key) VALUES ('Legacy Author', 'legacy author');
    INSERT INTO product_authors (product_id, author_id) VALUES (1, 1);
    INSERT INTO reservations (
      id, reservation_code, customer_name, email, phone, store_name, store_address, total, commitment_fee, balance_due,
      status, proof_status, created_at, hold_expires_at
    ) VALUES
      ('legacy-awaiting', 'WB-LEGACY-AWAITING', 'Legacy Customer', 'legacy@example.com', '+268 0000 0000', 'Mbabane', 'Test address', 40, 8, 32, 'awaiting_verification', 'pending_review', '2025-01-01', '2099-01-01'),
      ('legacy-approved', 'WB-LEGACY-APPROVED', 'Legacy Customer', 'legacy@example.com', '+268 0000 0000', 'Mbabane', 'Test address', 80, 16, 64, 'confirmed', 'verified', '2025-01-02', '2099-01-02');
    INSERT INTO reservation_items (reservation_id, product_id, title, authors, price, quantity)
    VALUES ('legacy-approved', 1, 'Legacy school title', 'Legacy Author', 40, 2);
  `);
  legacyDb.close();
  catalog = await import('./catalog.js');
  catalog.initializeTaxonomy();
});

after(() => {
  catalog?.closeCatalog();
  if (originalDataDirectory === undefined) delete process.env.WEBSTERS_DATA_DIR;
  else process.env.WEBSTERS_DATA_DIR = originalDataDirectory;
  if (dataDirectory) fs.rmSync(dataDirectory, { recursive: true, force: true });
});

test('catalog supports metadata search and stable price sorting', () => {
  const legacyAwaiting = catalog.getReservation('legacy-awaiting');
  assert.equal(legacyAwaiting.status, 'pending');
  assert.equal(legacyAwaiting.paymentStatus, 'proof_submitted');
  const legacyApproved = catalog.getReservation('legacy-approved');
  assert.equal(legacyApproved.status, 'approved');
  assert.equal(legacyApproved.paymentStatus, 'verified');
  assert.equal(catalog.getProduct(1).stockQuantity, 2);
  assert.equal(catalog.getProduct(1).reservedQuantity, 2);

  const migrated = catalog.listProducts({ q: 'Legacy school title' })[0];
  assert.equal(migrated.grade, '');
  assert.equal(migrated.availability, 'check');
  assert.equal(migrated.categoryPath.at(-1).name, 'Unclassified Books');

  const first = catalog.createProduct({
    title: 'Cambridge Maths Grade 8',
    authors: ['A. Example'],
    price: 250,
    stockQuantity: 5,
    category: 'school',
    isbn: '9781234567890',
    grade: 'Grade 8',
    curriculum: 'Cambridge',
    examBoard: 'Cambridge',
    edition: '4th',
    availability: 'check',
    description: 'School mathematics coursebook',
    color: '#174b3a',
    accent: '#d7a54a',
    badge: '',
    coverUrl: null,
  });
  catalog.createProduct({
    title: 'Affordable Workbook',
    authors: ['B. Example'],
    price: 100,
    category: 'school',
    isbn: '',
    grade: '',
    curriculum: '',
    examBoard: '',
    edition: '',
    availability: 'available',
    description: '',
    color: '#174b3a',
    accent: null,
    badge: '',
    coverUrl: null,
  });

  assert.equal(catalog.listProducts({ q: '9781234567890' })[0].id, first.id);
  assert.equal(catalog.listProducts({ grade: 'Grade 8', curriculum: 'Cambridge' })[0].examBoard, 'Cambridge');
  assert.deepEqual(catalog.listProducts({ category: 'school', sort: 'price_low' }).map((product) => product.price), [40, 100, 250]);
  assert.equal(catalog.listProducts({ availability: 'available' }).length, 1);
});

test('taxonomy seeds the requested hierarchy and filters products by descendants', () => {
  const categories = catalog.listCategories();
  const books = categories.find((category) => category.slug === 'books');
  const stationery = categories.find((category) => category.slug === 'stationery');
  const fiction = categories.find((category) => category.name === 'Fiction');
  const fantasy = categories.find((category) => category.name === 'Fantasy');
  const highFantasy = categories.find((category) => category.name === 'High Fantasy');
  assert.ok(books);
  assert.ok(stationery);
  assert.equal(fiction.parentId, books.id);
  assert.equal(fantasy.parentId, fiction.id);
  assert.equal(highFantasy.parentId, fantasy.id);

  const seededCount = categories.length;
  catalog.initializeTaxonomy();
  assert.equal(catalog.listCategories().length, seededCount);

  const product = catalog.createProduct({
    title: 'The High Fantasy Handbook',
    authors: ['A. Example'],
    price: 99,
    category: 'books',
    categoryId: highFantasy.id,
    description: 'Fantasy classification test',
    color: '#174b3a',
    coverUrl: null,
  });
  assert.equal(catalog.listProducts({ categoryId: fantasy.id }).some((item) => item.id === product.id), true);
  assert.equal(catalog.listProducts({ categoryId: fiction.id, q: 'High Fantasy' }).some((item) => item.id === product.id), true);
  assert.equal(catalog.listProducts({ categoryId: stationery.id }).some((item) => item.id === product.id), false);

  const movable = catalog.createCategory({ parentId: books.id, slug: 'taxonomy-move-test', name: 'Move Test', description: '', sortOrder: 900 });
  const movedProduct = catalog.createProduct({ title: 'Moving Category Test', authors: ['Test Author'], price: 5, category: 'books', categoryId: movable.id });
  catalog.updateCategory(movable.id, { ...movable, parentId: stationery.id });
  assert.equal(catalog.getProduct(movedProduct.id).category, 'stationery');
  assert.equal(catalog.listProducts({ categoryId: stationery.id }).some((item) => item.id === movedProduct.id), true);

  catalog.updateCategory(fantasy.id, { ...fantasy, isActive: false });
  assert.equal(catalog.listCategories().some((category) => category.id === highFantasy.id), false);
  assert.equal(catalog.listProducts({ categoryId: fiction.id }).some((item) => item.id === product.id), false);
  assert.equal(catalog.listProducts({ includeInactive: true }).some((item) => item.id === product.id), true);
  catalog.updateCategory(fantasy.id, { ...fantasy, isActive: true });
  assert.equal(catalog.listProducts({ categoryId: fantasy.id }).some((item) => item.id === product.id), true);
});

test('reservation and payment statuses remain separate and inventory changes on fulfilment', () => {
  const product = catalog.listProducts({ q: 'Cambridge Maths Grade 8' })[0];
  const id = crypto.randomUUID();
  const now = new Date();
  const reservation = catalog.createReservation({
    id,
    reservationCode: `WB-${crypto.randomUUID().toUpperCase()}`,
    customerName: 'Test Customer',
    email: 'customer@example.com',
    phone: '+268 0000 0000',
    fulfilmentMethod: 'pickup',
    storeName: 'Mbabane',
    storeAddress: 'Test address',
    total: 500,
    commitmentFee: 100,
    balanceDue: 400,
    createdAt: now.toISOString(),
    holdExpiresAt: new Date(now.getTime() + 60 * 60 * 1000).toISOString(),
  }, [{
    productId: product.id,
    title: product.title,
    authors: product.author,
    price: product.price,
    quantity: 2,
    isbn: product.isbn,
    grade: product.grade,
    curriculum: product.curriculum,
    examBoard: product.examBoard,
    edition: product.edition,
  }]);

  assert.equal(reservation.items[0].quantity, 2);
  assert.equal(reservation.items[0].title, product.title);
  assert.equal(reservation.status, 'pending');
  assert.equal(reservation.paymentStatus, 'awaiting_payment');
  assert.equal(catalog.getCustomerReservation(reservation.reservation_code, reservation.email).id, id);

  const submitted = catalog.saveReservationProof(id, {
    filename: 'private-test-proof.pdf',
    paymentReference: 'BANK-123',
    paymentDate: new Date().toISOString().slice(0, 10),
  });
  assert.equal(submitted.status, 'pending');
  assert.equal(submitted.paymentStatus, 'proof_submitted');
  assert.equal(catalog.getReservationProofFilename(id), 'private-test-proof.pdf');

  const verified = catalog.reviewReservationPayment(id, { status: 'verified', reviewNote: '' });
  assert.equal(verified.status, 'pending');
  assert.equal(verified.paymentStatus, 'verified');
  assert.equal(catalog.transitionReservation(id, { status: 'approved' }).status, 'approved');
  assert.equal(catalog.getProduct(product.id).reservedQuantity, 2);
  assert.match(catalog.deleteProduct(product.id).error, /cannot be deleted/);
  assert.match(catalog.transitionReservation(id, { status: 'approved' }).error, /Cannot change/);

  const collected = catalog.transitionReservation(id, { status: 'collected' });
  assert.equal(collected.status, 'collected');
  assert.equal(catalog.getProduct(product.id).stockQuantity, 3);
  assert.equal(catalog.getProduct(product.id).reservedQuantity, 0);
  assert.deepEqual(catalog.getReservationAudit(id).map((entry) => entry.action), [
    'reservation_created',
    'payment_proof_submitted',
    'payment_verified',
    'reservation_approved',
    'reservation_collected',
  ]);

  const cancelledId = crypto.randomUUID();
  const cancellationStart = new Date();
  catalog.createReservation({
    id: cancelledId,
    reservationCode: `WB-${crypto.randomUUID().toUpperCase()}`,
    customerName: 'Cancellation Customer',
    email: 'cancel@example.com',
    phone: '+268 0000 0002',
    fulfilmentMethod: 'pickup',
    storeName: 'Mbabane',
    storeAddress: 'Test address',
    total: product.price,
    commitmentFee: product.price * 0.2,
    balanceDue: product.price * 0.8,
    createdAt: cancellationStart.toISOString(),
    holdExpiresAt: new Date(cancellationStart.getTime() + 60 * 60 * 1000).toISOString(),
  }, [{
    productId: product.id,
    title: product.title,
    authors: product.author,
    price: product.price,
    quantity: 1,
    isbn: product.isbn,
    grade: product.grade,
    curriculum: product.curriculum,
    examBoard: product.examBoard,
    edition: product.edition,
  }]);
  catalog.saveReservationProof(cancelledId, {
    filename: 'cancel-proof.pdf',
    paymentReference: 'BANK-CANCEL',
    paymentDate: new Date().toISOString().slice(0, 10),
  });
  catalog.reviewReservationPayment(cancelledId, { status: 'verified', reviewNote: '' });
  catalog.transitionReservation(cancelledId, { status: 'approved' });
  assert.equal(catalog.getProduct(product.id).reservedQuantity, 1);
  assert.equal(catalog.transitionReservation(cancelledId, { status: 'cancelled' }).status, 'cancelled');
  assert.equal(catalog.getProduct(product.id).stockQuantity, 3);
  assert.equal(catalog.getProduct(product.id).reservedQuantity, 0);
});

test('rejected proof can be replaced and approval requires verified payment and sufficient stock', () => {
  const product = catalog.listProducts({ q: 'Affordable Workbook' })[0];
  const id = crypto.randomUUID();
  const now = new Date();
  catalog.createReservation({
    id,
    reservationCode: `WB-${crypto.randomUUID().toUpperCase()}`,
    customerName: 'Second Customer',
    email: 'second@example.com',
    phone: '+268 0000 0001',
    fulfilmentMethod: 'delivery',
    deliveryAddress: 'Test address, Mbabane',
    storeName: '',
    storeAddress: '',
    total: product.price,
    commitmentFee: product.price * 0.2,
    balanceDue: product.price * 0.8,
    createdAt: now.toISOString(),
    holdExpiresAt: new Date(now.getTime() + 60 * 60 * 1000).toISOString(),
  }, [{
    productId: product.id,
    title: product.title,
    authors: product.author,
    price: product.price,
    quantity: 1,
    isbn: product.isbn,
    grade: product.grade,
    curriculum: product.curriculum,
    examBoard: product.examBoard,
    edition: product.edition,
  }]);

  assert.match(catalog.transitionReservation(id, { status: 'approved' }).error, /Verify the payment/);
  catalog.saveReservationProof(id, {
    filename: 'first-proof.pdf',
    paymentReference: 'BANK-456',
    paymentDate: new Date().toISOString().slice(0, 10),
  });
  const rejected = catalog.reviewReservationPayment(id, { status: 'rejected', reviewNote: 'Please upload a clearer receipt.' });
  assert.equal(rejected.paymentStatus, 'rejected');
  assert.equal(rejected.review_note, 'Please upload a clearer receipt.');
  assert.equal(catalog.saveReservationProof(id, {
    filename: 'replacement-proof.pdf',
    paymentReference: 'BANK-456',
    paymentDate: new Date().toISOString().slice(0, 10),
  }).paymentStatus, 'proof_submitted');
  catalog.reviewReservationPayment(id, { status: 'verified', reviewNote: '' });
  assert.match(catalog.transitionReservation(id, { status: 'approved' }).error, /Not enough available stock/);
  assert.equal(catalog.getProduct(product.id).reservedQuantity, 0);
  assert.equal(catalog.getReservation(id).status, 'pending');
});

test('expired reservations cannot accept a payment proof', () => {
  const id = crypto.randomUUID();
  const now = new Date();
  catalog.createReservation({
    id,
    reservationCode: `WB-${crypto.randomUUID().toUpperCase()}`,
    customerName: 'Expired Customer',
    email: 'expired@example.com',
    phone: '+268 0000 0000',
    storeName: 'Mbabane',
    storeAddress: 'Test address',
    total: 10,
    commitmentFee: 2,
    balanceDue: 8,
    createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
    holdExpiresAt: new Date(now.getTime() - 60 * 60 * 1000).toISOString(),
  }, [{
    productId: 1,
    title: 'Expired title',
    authors: 'Test Author',
    price: 10,
    quantity: 1,
    isbn: '',
    grade: '',
    curriculum: '',
    examBoard: '',
    edition: '',
  }]);

  assert.equal(catalog.listReservations().find((reservation) => reservation.id === id).status, 'expired');
  assert.equal(catalog.saveReservationProof(id, {
    filename: 'late-proof.pdf',
    paymentReference: 'LATE',
    paymentDate: new Date().toISOString().slice(0, 10),
  }), null);
});
