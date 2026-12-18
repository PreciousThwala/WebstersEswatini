import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const dataDirectory = process.env.WEBSTERS_DATA_DIR || path.join(directory, 'data');
export const uploadsDirectory = path.join(directory, 'uploads');
fs.mkdirSync(dataDirectory, { recursive: true });
fs.mkdirSync(uploadsDirectory, { recursive: true });

const db = new DatabaseSync(path.join(dataDirectory, 'websters.sqlite'));
db.exec(`
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    parent_id INTEGER REFERENCES categories(id) ON DELETE RESTRICT,
    slug TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    is_system INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(parent_id, slug)
  );
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    price REAL NOT NULL,
    category TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#174b3a',
    accent TEXT,
    badge TEXT,
    description TEXT NOT NULL DEFAULT '',
    isbn TEXT NOT NULL DEFAULT '',
    grade TEXT NOT NULL DEFAULT '',
    curriculum TEXT NOT NULL DEFAULT '',
    exam_board TEXT NOT NULL DEFAULT '',
    edition TEXT NOT NULL DEFAULT '',
    availability TEXT NOT NULL DEFAULT 'check',
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    reserved_quantity INTEGER NOT NULL DEFAULT 0,
    taxonomy_category_id INTEGER REFERENCES categories(id),
    cover_url TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS authors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    name_key TEXT NOT NULL UNIQUE
  );
  CREATE TABLE IF NOT EXISTS product_authors (
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    author_id INTEGER NOT NULL REFERENCES authors(id) ON DELETE CASCADE,
    PRIMARY KEY (product_id, author_id)
  );
  CREATE TABLE IF NOT EXISTS reservations (
    id TEXT PRIMARY KEY,
    reservation_code TEXT NOT NULL UNIQUE,
    customer_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    fulfilment_method TEXT NOT NULL DEFAULT 'pickup',
    delivery_address TEXT NOT NULL DEFAULT '',
    store_name TEXT NOT NULL,
    store_address TEXT NOT NULL,
    total REAL NOT NULL,
    commitment_fee REAL NOT NULL,
    balance_due REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    payment_status TEXT NOT NULL DEFAULT 'awaiting_payment',
    proof_status TEXT NOT NULL DEFAULT 'not_uploaded',
    payment_reference TEXT NOT NULL DEFAULT '',
    payment_date TEXT NOT NULL DEFAULT '',
    proof_filename TEXT,
    review_note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    hold_expires_at TEXT NOT NULL,
    reviewed_at TEXT
  );
  CREATE TABLE IF NOT EXISTS reservation_audit (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reservation_id TEXT NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    reservation_status TEXT NOT NULL,
    payment_status TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS reservation_items (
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
  CREATE INDEX IF NOT EXISTS reservations_created_at_idx ON reservations(created_at);
  CREATE INDEX IF NOT EXISTS reservation_items_reservation_id_idx ON reservation_items(reservation_id);
`);
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS categories_parent_slug_unique ON categories(COALESCE(parent_id, 0), slug)');

const productColumns = new Set(db.prepare('PRAGMA table_info(products)').all().map((column) => column.name));
for (const [name, definition] of [
  ['grade', "TEXT NOT NULL DEFAULT ''"],
  ['curriculum', "TEXT NOT NULL DEFAULT ''"],
  ['exam_board', "TEXT NOT NULL DEFAULT ''"],
  ['edition', "TEXT NOT NULL DEFAULT ''"],
  ['availability', "TEXT NOT NULL DEFAULT 'check'"],
  ['stock_quantity', 'INTEGER NOT NULL DEFAULT 0'],
  ['reserved_quantity', 'INTEGER NOT NULL DEFAULT 0'],
  ['taxonomy_category_id', 'INTEGER REFERENCES categories(id)'],
  ['publisher', "TEXT NOT NULL DEFAULT ''"],
  ['is_featured', 'INTEGER NOT NULL DEFAULT 0'],
]) {
  if (!productColumns.has(name)) db.exec(`ALTER TABLE products ADD COLUMN ${name} ${definition}`);
}

const reservationColumns = new Set(db.prepare('PRAGMA table_info(reservations)').all().map((column) => column.name));
for (const [name, definition] of [
  ['fulfilment_method', "TEXT NOT NULL DEFAULT 'pickup'"],
  ['delivery_address', "TEXT NOT NULL DEFAULT ''"],
  ['payment_status', "TEXT NOT NULL DEFAULT 'awaiting_payment'"],
]) {
  if (!reservationColumns.has(name)) db.exec(`ALTER TABLE reservations ADD COLUMN ${name} ${definition}`);
}

db.exec(`
  UPDATE reservations
  SET status = CASE status
    WHEN 'awaiting_proof' THEN 'pending'
    WHEN 'awaiting_verification' THEN 'pending'
    WHEN 'proof_rejected' THEN 'pending'
    WHEN 'confirmed' THEN 'approved'
    ELSE status
  END;
  UPDATE reservations
  SET payment_status = CASE proof_status
    WHEN 'pending_review' THEN 'proof_submitted'
    WHEN 'verified' THEN 'verified'
    WHEN 'rejected' THEN 'rejected'
    ELSE 'awaiting_payment'
  END
  WHERE payment_status = 'awaiting_payment';
  UPDATE products
  SET reserved_quantity = COALESCE((
    SELECT SUM(ri.quantity)
    FROM reservation_items ri
    JOIN reservations r ON r.id = ri.reservation_id
    WHERE ri.product_id = products.id AND r.status = 'approved'
  ), 0);
  UPDATE products SET stock_quantity = reserved_quantity
  WHERE stock_quantity < reserved_quantity;
  INSERT INTO reservation_audit (reservation_id, actor, action, reservation_status, payment_status, note, created_at)
  SELECT r.id, 'system', 'legacy_migration', r.status, r.payment_status, 'Reservation migrated to separate reservation and payment statuses.', r.created_at
  FROM reservations r
  WHERE NOT EXISTS (
    SELECT 1 FROM reservation_audit a
    WHERE a.reservation_id = r.id AND a.action = 'legacy_migration'
  );
  CREATE INDEX IF NOT EXISTS reservation_audit_reservation_idx ON reservation_audit(reservation_id, id);
`);

function makeCategory(name, children = []) {
  return { slug: name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), name, children };
}

const initialTaxonomy = [
  makeCategory('Books', [
    makeCategory('Fiction', [
      makeCategory('Literary Fiction'),
      makeCategory('Fantasy', [
        makeCategory('High Fantasy'),
        makeCategory('Dark Fantasy'),
        makeCategory('Urban Fantasy'),
        makeCategory('Epic Fantasy'),
      ]),
      makeCategory('Science Fiction'),
      makeCategory('Mystery'),
      makeCategory('Thriller'),
      makeCategory('Horror'),
      makeCategory('Romance'),
      makeCategory('Historical Fiction'),
      makeCategory('Adventure'),
      makeCategory('Crime Fiction'),
      makeCategory('Contemporary Fiction'),
      makeCategory('Comedy'),
      makeCategory('Drama'),
      makeCategory('Young Adult'),
      makeCategory("Children's Fiction"),
    ]),
    makeCategory('Non-Fiction', [
      makeCategory('Biography'),
      makeCategory('Autobiography'),
      makeCategory('Memoirs'),
      makeCategory('History'),
      makeCategory('Philosophy'),
      makeCategory('Psychology'),
      makeCategory('Religion'),
      makeCategory('Politics'),
      makeCategory('Business'),
      makeCategory('Economics'),
      makeCategory('Personal Development'),
      makeCategory('Self-Help'),
      makeCategory('Science'),
      makeCategory('Technology'),
      makeCategory('Health'),
      makeCategory('Travel'),
      makeCategory('Art'),
      makeCategory('Cooking'),
      makeCategory('True Crime'),
      makeCategory('Sociology'),
    ]),
    makeCategory('Educational', [
      makeCategory('Mathematics'),
      makeCategory('Computer Science'),
      makeCategory('Engineering'),
      makeCategory('Biology'),
      makeCategory('Chemistry'),
      makeCategory('Physics'),
      makeCategory('Social Sciences'),
      makeCategory('Languages'),
      makeCategory('Literature'),
      makeCategory('Accounting'),
      makeCategory('Finance'),
      makeCategory('Business Studies'),
      makeCategory('Economics'),
      makeCategory('Law'),
      makeCategory('Medicine'),
      makeCategory('Agriculture'),
      makeCategory('Geography'),
      makeCategory('History'),
      makeCategory('Education'),
      makeCategory('Study Guides'),
      makeCategory('Examination Preparation'),
      makeCategory('Reference Materials'),
    ]),
    makeCategory('Christian Literature', [
      makeCategory('Bibles'),
      makeCategory('Devotionals & Prayer'),
      makeCategory('Christian Living & Leadership'),
    ]),
    makeCategory('Unclassified Books'),
  ]),
  makeCategory('Stationery', [
    makeCategory('Notebooks and Journals'),
    makeCategory('Writing Instruments'),
    makeCategory('Office Supplies'),
    makeCategory('Art Supplies'),
    makeCategory('School Supplies'),
    makeCategory('Paper Products'),
    makeCategory('Files and Folders'),
    makeCategory('Mathematical Instruments'),
    makeCategory('Desk Accessories'),
    makeCategory('Other Stationery'),
    makeCategory('Gift Vouchers'),
  ]),
  makeCategory('Science Equipment', [
    makeCategory('Laboratory Glassware'),
    makeCategory('Biology & Dissection Kits'),
    makeCategory('Physics & Optics Apparatus'),
    makeCategory('Chemistry & Lab Consumables'),
    makeCategory('Microscopes & Measuring Instruments'),
  ]),
  makeCategory('Educational Aids', [
    makeCategory('Early Childhood Learning'),
    makeCategory('Charts, Maps & Models'),
    makeCategory('STEM & Robotics Kits'),
    makeCategory('Games & Educational Puzzles'),
    makeCategory('Classroom Teaching Resources'),
  ]),
];

const selectProducts = `
  SELECT p.*, GROUP_CONCAT(a.name, char(31)) AS author_names
  FROM products p
  LEFT JOIN product_authors pa ON pa.product_id = p.id
  LEFT JOIN authors a ON a.id = pa.author_id
`;

function mapCategory(row) {
  return {
    id: row.id,
    parentId: row.parent_id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    sortOrder: row.sort_order,
    isActive: Boolean(row.is_active),
    isSystem: Boolean(row.is_system),
    productCount: row.product_count === undefined ? undefined : row.product_count,
    childCount: row.child_count === undefined ? undefined : row.child_count,
  };
}

export function getCategoryPath(id) {
  if (!id) return [];
  return db.prepare(`
    WITH RECURSIVE ancestors(id, parent_id, slug, name, description, sort_order, is_active, depth) AS (
      SELECT id, parent_id, slug, name, description, sort_order, is_active, 0
      FROM categories
      WHERE id = ?
      UNION ALL
      SELECT parent.id, parent.parent_id, parent.slug, parent.name, parent.description, parent.sort_order, parent.is_active, ancestors.depth + 1
      FROM categories parent
      JOIN ancestors ON ancestors.parent_id = parent.id
    )
    SELECT * FROM ancestors ORDER BY depth DESC
  `).all(id).map((row) => mapCategory(row));
}

export function getCategoryDescendantIds(id, { activeOnly = false } = {}) {
  if (!Number.isInteger(Number(id)) || Number(id) <= 0) return [];
  const rows = activeOnly
    ? db.prepare(`
      WITH RECURSIVE descendants(id, is_active) AS (
        SELECT id, is_active FROM categories WHERE id = ? AND is_active = 1
        UNION ALL
        SELECT child.id, child.is_active
        FROM categories child
        JOIN descendants parent ON child.parent_id = parent.id
        WHERE child.is_active = 1
      )
      SELECT id FROM descendants
    `).all(Number(id))
    : db.prepare(`
      WITH RECURSIVE descendants(id) AS (
        SELECT id FROM categories WHERE id = ?
        UNION ALL
        SELECT child.id FROM categories child JOIN descendants parent ON child.parent_id = parent.id
      )
      SELECT id FROM descendants
    `).all(Number(id));
  return rows.map((row) => row.id);
}

export function listCategories({ includeInactive = false } = {}) {
  const rows = db.prepare(`
    SELECT c.*,
      (SELECT COUNT(*) FROM products p WHERE p.taxonomy_category_id = c.id) AS product_count,
      (SELECT COUNT(*) FROM categories child WHERE child.parent_id = c.id) AS child_count
    FROM categories c
    ORDER BY c.parent_id IS NOT NULL, c.parent_id, c.sort_order, c.name COLLATE NOCASE
  `).all();
  return rows.map(mapCategory).filter((category) => includeInactive || getCategoryPath(category.id).every((ancestor) => ancestor.isActive));
}

export function getCategory(id) {
  const row = db.prepare(`
    SELECT c.*,
      (SELECT COUNT(*) FROM products p WHERE p.taxonomy_category_id = c.id) AS product_count,
      (SELECT COUNT(*) FROM categories child WHERE child.parent_id = c.id) AS child_count
    FROM categories c
    WHERE c.id = ?
  `).get(id);
  return row ? mapCategory(row) : null;
}

export function createCategory({ parentId, slug, name, description, sortOrder }) {
  const now = new Date().toISOString();
  const result = db.prepare(`
    INSERT INTO categories (parent_id, slug, name, description, sort_order, is_active, is_system, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 1, 0, ?, ?)
  `).run(parentId, slug, name, description, sortOrder, now, now);
  return getCategory(Number(result.lastInsertRowid));
}

export function updateCategory(id, { parentId, slug, name, description, sortOrder, isActive }) {
  const now = new Date().toISOString();
  db.exec('BEGIN');
  try {
    const result = db.prepare(`
      UPDATE categories
      SET parent_id = ?, slug = ?, name = ?, description = ?, sort_order = ?, is_active = ?, updated_at = ?
      WHERE id = ?
    `).run(parentId, slug, name, description, sortOrder, isActive ? 1 : 0, now, id);
    if (!Number(result.changes)) {
      db.exec('COMMIT');
      return null;
    }
    const path = getCategoryPath(id);
    if (path.length) {
      const legacySection = path[0].slug === 'stationery' ? 'stationery' : 'books';
      const descendants = getCategoryDescendantIds(id);
      db.prepare(`UPDATE products SET category = ?, updated_at = ? WHERE taxonomy_category_id IN (${descendants.map(() => '?').join(', ')})`)
        .run(legacySection, now, ...descendants);
    }
    db.exec('COMMIT');
    return getCategory(id);
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function initializeTaxonomy() {
  const insertCategory = db.prepare(`
    INSERT OR IGNORE INTO categories (parent_id, slug, name, description, sort_order, is_active, is_system, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 1, 1, ?, ?)
  `);
  const findCategory = db.prepare('SELECT id FROM categories WHERE parent_id IS ? AND slug = ?');
  const now = new Date().toISOString();
  function seed(nodes, parentId = null) {
    nodes.forEach((node, index) => {
      insertCategory.run(parentId, node.slug, node.name, '', index, now, now);
      const current = findCategory.get(parentId, node.slug);
      seed(node.children, current.id);
    });
  }
  seed(initialTaxonomy);

  const booksRoot = findCategory.get(null, 'books').id;
  const stationeryRoot = findCategory.get(null, 'stationery').id;
  const unclassifiedBooks = findCategory.get(booksRoot, 'unclassified-books').id;
  const otherStationery = findCategory.get(stationeryRoot, 'other-stationery').id;
  const giftVouchers = findCategory.get(stationeryRoot, 'gift-vouchers').id;
  db.prepare(`
    UPDATE products SET taxonomy_category_id = ?
    WHERE taxonomy_category_id IS NULL AND category NOT IN ('stationery', 'gifts')
  `).run(unclassifiedBooks);
  db.prepare(`
    UPDATE products SET taxonomy_category_id = ?
    WHERE taxonomy_category_id IS NULL AND category = 'stationery'
  `).run(otherStationery);
  db.prepare(`
    UPDATE products SET taxonomy_category_id = ?
    WHERE taxonomy_category_id IS NULL AND category = 'gifts'
  `).run(giftVouchers);
}

function mapProduct(row) {
  const authors = row.author_names ? row.author_names.split('\u001f') : [];
  const categoryPath = getCategoryPath(row.taxonomy_category_id);
  return {
    id: row.id,
    title: row.title,
    authors,
    author: authors.join(', '),
    price: row.price,
    category: row.category,
    categoryId: row.taxonomy_category_id,
    categoryName: categoryPath.length ? categoryPath[categoryPath.length - 1].name : '',
    categoryPath,
    mainCategoryId: categoryPath.length ? categoryPath[0].id : null,
    mainCategoryName: categoryPath.length ? categoryPath[0].name : '',
    mainCategorySlug: categoryPath.length ? categoryPath[0].slug : '',
    color: row.color,
    accent: row.accent,
    badge: row.badge,
    description: row.description,
    isbn: row.isbn,
    grade: row.grade,
    curriculum: row.curriculum,
    examBoard: row.exam_board,
    edition: row.edition,
    publisher: row.publisher || '',
    isFeatured: Boolean(row.is_featured),
    availability: row.availability,
    stockQuantity: row.stock_quantity,
    reservedQuantity: row.reserved_quantity,
    coverUrl: row.cover_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function attachAuthors(productId, authorNames) {
  const insertAuthor = db.prepare('INSERT INTO authors (name, name_key) VALUES (?, ?) ON CONFLICT(name_key) DO NOTHING');
  const findAuthor = db.prepare('SELECT id FROM authors WHERE name_key = ?');
  const linkAuthor = db.prepare('INSERT INTO product_authors (product_id, author_id) VALUES (?, ?)');
  for (const name of authorNames) {
    const key = name.toLocaleLowerCase();
    insertAuthor.run(name, key);
    linkAuthor.run(productId, findAuthor.get(key).id);
  }
}

export function initializeCatalog(seedProducts) {
  if (db.prepare('SELECT COUNT(*) AS count FROM products').get().count !== 0) return;
  const insert = db.prepare(`
    INSERT INTO products (title, price, category, taxonomy_category_id, color, accent, badge, description, isbn, grade, curriculum, exam_board, edition, availability, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, '', ?, ?, ?, ?, ?, ?, ?)
  `);
  const now = new Date().toISOString();
  db.exec('BEGIN');
  try {
    for (const product of seedProducts) {
      const result = insert.run(
        product.title,
        product.price,
        product.category,
        getDefaultCategoryId(product.category === 'stationery' || product.category === 'gifts' ? 'stationery' : 'books'),
        product.color || '#174b3a',
        product.accent || null,
        product.badge || null,
        product.description || '',
        product.grade || '',
        product.curriculum || '',
        product.examBoard || '',
        product.edition || '',
        product.availability || 'check',
        now,
        now,
      );
      attachAuthors(Number(result.lastInsertRowid), [product.author || 'Websters']);
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

function getDefaultCategoryId(section) {
  const root = db.prepare('SELECT id FROM categories WHERE parent_id IS NULL AND slug = ?').get(section);
  if (!root) throw new Error(`The ${section} category has not been initialized.`);
  const slug = section === 'stationery' ? 'other-stationery' : 'unclassified-books';
  const fallback = db.prepare('SELECT id FROM categories WHERE parent_id = ? AND slug = ?').get(root.id, slug);
  if (!fallback) throw new Error(`The default ${section} subcategory has not been initialized.`);
  return fallback.id;
}

export function listProducts({ category, categoryId, q, sort, grade, curriculum, availability, featured, includeInactive = false } = {}) {
  const conditions = [];
  const params = [];
  if (!includeInactive) {
    const activeCategoryIds = db.prepare(`
      WITH RECURSIVE visible(id, parent_id) AS (
        SELECT id, parent_id FROM categories WHERE parent_id IS NULL AND is_active = 1
        UNION ALL
        SELECT child.id, child.parent_id
        FROM categories child JOIN visible parent ON child.parent_id = parent.id
        WHERE child.is_active = 1
      )
      SELECT id FROM visible
    `).all().map((row) => row.id);
    if (activeCategoryIds.length) {
      conditions.push(`p.taxonomy_category_id IN (${activeCategoryIds.map(() => '?').join(', ')})`);
      params.push(...activeCategoryIds);
    } else {
      conditions.push('1 = 0');
    }
  }
  if (categoryId !== undefined && categoryId !== null && categoryId !== '' && Number(categoryId) !== 0) {
    const categoryIds = getCategoryDescendantIds(Number(categoryId), { activeOnly: true });
    if (categoryIds.length) {
      conditions.push(`p.taxonomy_category_id IN (${categoryIds.map(() => '?').join(', ')})`);
      params.push(...categoryIds);
    } else {
      conditions.push('1 = 0');
    }
  }
  if (category && category !== 'all') {
    conditions.push('p.category = ?');
    params.push(category);
  }
  if (q) {
    conditions.push(`(p.title LIKE ? OR p.isbn LIKE ? OR p.grade LIKE ? OR p.curriculum LIKE ? OR p.exam_board LIKE ? OR p.publisher LIKE ? OR EXISTS (
      SELECT 1 FROM product_authors search_pa
      JOIN authors search_a ON search_a.id = search_pa.author_id
      WHERE search_pa.product_id = p.id AND search_a.name LIKE ?
    ) OR EXISTS (
      WITH RECURSIVE category_ancestors(id, parent_id, name) AS (
        SELECT id, parent_id, name FROM categories WHERE id = p.taxonomy_category_id
        UNION ALL
        SELECT parent.id, parent.parent_id, parent.name
        FROM categories parent JOIN category_ancestors child ON child.parent_id = parent.id
      )
      SELECT 1 FROM category_ancestors WHERE name LIKE ?
    ))`);
    params.push(...Array(8).fill(`%${q}%`));
  }
  if (featured === true || featured === 'true' || featured === '1') {
    conditions.push('p.is_featured = 1');
  }
  if (grade) {
    conditions.push('p.grade LIKE ?');
    params.push(`%${grade}%`);
  }
  if (curriculum) {
    conditions.push('p.curriculum LIKE ?');
    params.push(`%${curriculum}%`);
  }
  if (availability && ['available', 'check', 'unavailable'].includes(availability)) {
    conditions.push('p.availability = ?');
    params.push(availability);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const sortBy = {
    newest: 'p.id DESC',
    title: 'p.title COLLATE NOCASE ASC',
    price_low: 'p.price ASC, p.title COLLATE NOCASE ASC',
    price_high: 'p.price DESC, p.title COLLATE NOCASE ASC',
  }[sort] || 'p.id DESC';
  return db.prepare(`${selectProducts} ${where} GROUP BY p.id ORDER BY ${sortBy}`).all(...params).map(mapProduct);
}

export function getProduct(id) {
  const row = db.prepare(`${selectProducts} WHERE p.id = ? GROUP BY p.id`).get(id);
  return row ? mapProduct(row) : null;
}

export function getAdminSummary() {
  const books = db.prepare("SELECT COUNT(*) AS count FROM products WHERE category NOT IN ('stationery', 'gifts')").get().count;
  const authors = db.prepare(`
    SELECT a.id, a.name, COUNT(DISTINCT p.id) AS bookCount
    FROM authors a
    JOIN product_authors pa ON pa.author_id = a.id
    JOIN products p ON p.id = pa.product_id
    WHERE p.category NOT IN ('stationery', 'gifts')
    GROUP BY a.id
    ORDER BY bookCount DESC, a.name COLLATE NOCASE
  `).all();
  return { bookCount: books, authorCount: authors.length, authors };
}

function persistProduct({ id, title, price, category, categoryId, authors, description, isbn, grade, curriculum, examBoard, edition, publisher, isFeatured, availability, stockQuantity, coverUrl, color, accent, badge }) {
  const now = new Date().toISOString();
  const taxonomyCategoryId = Number.isInteger(Number(categoryId)) && Number(categoryId) > 0
    ? Number(categoryId)
    : getDefaultCategoryId(category === 'stationery' ? 'stationery' : 'books');
  const stock = Number.isInteger(Number(stockQuantity)) && Number(stockQuantity) >= 0 ? Number(stockQuantity) : 0;
  const featuredFlag = isFeatured ? 1 : 0;
  db.exec('BEGIN');
  try {
    let productId = id;
    if (id) {
      const current = db.prepare('SELECT reserved_quantity FROM products WHERE id = ?').get(id);
      if (!current) throw new Error('Product not found.');
      if (stock < current.reserved_quantity) throw new Error('Stock cannot be lower than the quantity already reserved.');
      db.prepare(`
        UPDATE products
        SET title = ?, price = ?, category = ?, taxonomy_category_id = ?, description = ?, isbn = ?, grade = ?, curriculum = ?, exam_board = ?, edition = ?, publisher = ?, is_featured = ?, availability = ?, stock_quantity = ?, cover_url = ?, color = ?, accent = ?, badge = ?, updated_at = ?
        WHERE id = ?
      `).run(title, price, category, taxonomyCategoryId, description || '', isbn || '', grade || '', curriculum || '', examBoard || '', edition || '', publisher || '', featuredFlag, availability || 'check', stock, coverUrl, color || '#174b3a', accent, badge, now, id);
    } else {
      const result = db.prepare(`
        INSERT INTO products (title, price, category, taxonomy_category_id, description, isbn, grade, curriculum, exam_board, edition, publisher, is_featured, availability, stock_quantity, cover_url, color, accent, badge, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(title, price, category, taxonomyCategoryId, description || '', isbn || '', grade || '', curriculum || '', examBoard || '', edition || '', publisher || '', featuredFlag, availability || 'check', stock, coverUrl, color || '#174b3a', accent, badge, now, now);
      productId = Number(result.lastInsertRowid);
    }
    db.prepare('DELETE FROM product_authors WHERE product_id = ?').run(productId);
    attachAuthors(productId, authors);
    db.exec('DELETE FROM authors WHERE NOT EXISTS (SELECT 1 FROM product_authors WHERE product_authors.author_id = authors.id)');
    db.exec('COMMIT');
    return getProduct(productId);
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function createProduct(product) {
  return persistProduct(product);
}

export function updateProduct(id, product) {
  return persistProduct({ ...product, id });
}

export function deleteProduct(id) {
  const product = getProduct(id);
  if (!product) return null;
  if (product.reservedQuantity > 0) return { error: 'This product has inventory assigned to an approved reservation and cannot be deleted yet.' };
  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM products WHERE id = ?').run(id);
    db.exec('DELETE FROM authors WHERE NOT EXISTS (SELECT 1 FROM product_authors WHERE product_authors.author_id = authors.id)');
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  return product;
}

function mapReservation(row) {
  const items = db.prepare(`
    SELECT product_id AS productId, title, authors, price, quantity, isbn, grade, curriculum, exam_board AS examBoard, edition
    FROM reservation_items
    WHERE reservation_id = ?
    ORDER BY id
  `).all(row.id);
  return {
    ...row,
    fulfilmentMethod: row.fulfilment_method,
    deliveryAddress: row.delivery_address,
    paymentStatus: row.payment_status,
    items,
    hasProof: Boolean(row.proof_filename),
    proof_filename: undefined,
  };
}

export function createReservation(reservation, items) {
  db.exec('BEGIN');
  try {
    db.prepare(`
      INSERT INTO reservations (
        id, reservation_code, customer_name, email, phone, fulfilment_method, delivery_address, store_name, store_address,
        total, commitment_fee, balance_due, status, payment_status, proof_status,
        payment_reference, payment_date, proof_filename, review_note, created_at, hold_expires_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, '', ?, ?)
    `).run(
      reservation.id,
      reservation.reservationCode,
      reservation.customerName,
      reservation.email,
      reservation.phone,
      reservation.fulfilmentMethod || 'pickup',
      reservation.deliveryAddress || '',
      reservation.storeName,
      reservation.storeAddress,
      reservation.total,
      reservation.commitmentFee,
      reservation.balanceDue,
      reservation.paymentStatus || 'awaiting_payment',
      reservation.paymentStatus === 'proof_submitted' ? 'pending_review' : 'not_uploaded',
      reservation.paymentReference || '',
      reservation.paymentDate || '',
      reservation.proofFilename || null,
      reservation.createdAt,
      reservation.holdExpiresAt,
    );
    const insertItem = db.prepare(`
      INSERT INTO reservation_items (
        reservation_id, product_id, title, authors, price, quantity, isbn, grade, curriculum, exam_board, edition
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const item of items) {
      insertItem.run(
        reservation.id,
        item.productId,
        item.title,
        item.authors,
        item.price,
        item.quantity,
        item.isbn,
        item.grade,
        item.curriculum,
        item.examBoard,
        item.edition,
      );
    }
    recordReservationAudit(
      reservation.id,
      'customer',
      'reservation_created',
      'pending',
      reservation.paymentStatus || 'awaiting_payment',
      '',
      reservation.createdAt,
    );
    if (reservation.paymentStatus === 'proof_submitted') {
      recordReservationAudit(reservation.id, 'customer', 'payment_proof_submitted', 'pending', 'proof_submitted', '', reservation.createdAt);
    }
    db.exec('COMMIT');
    return getReservation(reservation.id);
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function getReservation(id) {
  const row = db.prepare('SELECT * FROM reservations WHERE id = ?').get(id);
  return row ? mapReservation(row) : null;
}

export function getCustomerReservation(reservationCode, email) {
  expireReservations();
  const row = db.prepare(`
    SELECT * FROM reservations
    WHERE reservation_code = ? AND LOWER(email) = LOWER(?)
  `).get(String(reservationCode || '').trim().toUpperCase(), String(email || '').trim());
  if (!row) return null;
  const reservation = mapReservation(row);
  return {
    id: reservation.id,
    reservationCode: reservation.reservation_code,
    customerName: reservation.customer_name,
    email: reservation.email,
    phone: reservation.phone,
    fulfilmentMethod: reservation.fulfilmentMethod,
    deliveryAddress: reservation.deliveryAddress,
    storeName: reservation.store_name,
    storeAddress: reservation.store_address,
    total: reservation.total,
    commitmentFee: reservation.commitment_fee,
    balanceDue: reservation.balance_due,
    status: reservation.status,
    paymentStatus: reservation.paymentStatus,
    paymentReference: reservation.payment_reference,
    paymentDate: reservation.payment_date,
    paymentReviewNote: reservation.paymentStatus === 'rejected' ? reservation.review_note : '',
    hasProof: reservation.hasProof,
    createdAt: reservation.created_at,
    holdExpiresAt: reservation.hold_expires_at,
    items: reservation.items,
  };
}

export function listReservations() {
  expireReservations();
  return db.prepare('SELECT * FROM reservations ORDER BY created_at DESC').all().map(mapReservation);
}

export function expireReservations() {
  const now = new Date().toISOString();
  db.exec('BEGIN');
  try {
    const expired = db.prepare(`
      SELECT * FROM reservations
      WHERE status = 'pending' AND hold_expires_at <= ?
    `).all(now);
    for (const reservation of expired) {
      db.prepare("UPDATE reservations SET status = 'expired' WHERE id = ? AND status = 'pending'").run(reservation.id);
      recordReservationAudit(reservation.id, 'system', 'reservation_expired', 'expired', reservation.payment_status, 'Reservation expired after its hold period.', now);
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function getReservationProofFilename(id) {
  return db.prepare('SELECT proof_filename FROM reservations WHERE id = ?').get(id)?.proof_filename || null;
}

export function saveReservationProof(id, { filename, paymentReference, paymentDate }) {
  expireReservations();
  const now = new Date().toISOString();
  db.exec('BEGIN');
  try {
    const result = db.prepare(`
      UPDATE reservations
      SET proof_filename = ?, payment_reference = ?, payment_date = ?,
          payment_status = 'proof_submitted', proof_status = 'pending_review', review_note = '', reviewed_at = NULL
      WHERE id = ? AND status = 'pending'
        AND payment_status IN ('awaiting_payment', 'rejected') AND hold_expires_at > ?
    `).run(filename, paymentReference, paymentDate, id, now);
    if (!Number(result.changes)) {
      db.exec('ROLLBACK');
      return null;
    }
    recordReservationAudit(id, 'customer', 'payment_proof_submitted', 'pending', 'proof_submitted', '', now);
    db.exec('COMMIT');
    return getReservation(id);
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

function recordReservationAudit(id, actor, action, reservationStatus, paymentStatus, note, createdAt = new Date().toISOString()) {
  db.prepare(`
    INSERT INTO reservation_audit (reservation_id, actor, action, reservation_status, payment_status, note, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, actor, action, reservationStatus, paymentStatus, note, createdAt);
}

export function getReservationAudit(id) {
  return db.prepare(`
    SELECT actor, action, reservation_status AS reservationStatus, payment_status AS paymentStatus, note, created_at AS createdAt
    FROM reservation_audit
    WHERE reservation_id = ?
    ORDER BY id
  `).all(id);
}

export function reviewReservationPayment(id, { status, reviewNote }) {
  if (!['verified', 'rejected'].includes(status)) return { error: 'Payment status must be verified or rejected.' };
  expireReservations();
  const now = new Date().toISOString();
  if (status === 'rejected' && !String(reviewNote || '').trim()) return { error: 'Add a reason before rejecting payment proof.' };
  db.exec('BEGIN');
  try {
    const reservation = db.prepare('SELECT * FROM reservations WHERE id = ?').get(id);
    if (!reservation) {
      db.exec('ROLLBACK');
      return null;
    }
    if (reservation.status !== 'pending' || reservation.payment_status !== 'proof_submitted' || reservation.hold_expires_at <= now) {
      db.exec('ROLLBACK');
      return { error: 'Payment proof can no longer be reviewed in the current reservation state.' };
    }
    db.prepare(`
      UPDATE reservations
      SET payment_status = ?, proof_status = ?, review_note = ?, reviewed_at = ?
      WHERE id = ?
    `).run(status, status, String(reviewNote || '').trim(), now, id);
    recordReservationAudit(
      id,
      'staff',
      status === 'verified' ? 'payment_verified' : 'payment_rejected',
      reservation.status,
      status,
      String(reviewNote || '').trim(),
      now,
    );
    db.exec('COMMIT');
    return getReservation(id);
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

const reservationTransitions = {
  pending: new Set(['approved', 'declined', 'cancelled', 'expired']),
  approved: new Set(['cancelled', 'expired', 'collected', 'delivered']),
};

export function transitionReservation(id, { status, note = '', actor = 'staff' }) {
  expireReservations();
  const now = new Date().toISOString();
  db.exec('BEGIN');
  try {
    const reservation = db.prepare('SELECT * FROM reservations WHERE id = ?').get(id);
    if (!reservation) {
      db.exec('ROLLBACK');
      return null;
    }
    if (!reservationTransitions[reservation.status]?.has(status)) {
      db.exec('ROLLBACK');
      return { error: `Cannot change a ${reservation.status} reservation to ${status}.` };
    }
    if (status === 'approved' && reservation.payment_status !== 'verified') {
      db.exec('ROLLBACK');
      return { error: 'Verify the payment before approving this reservation.' };
    }
    if (status === 'approved') {
      const quantities = db.prepare(`
        SELECT ri.product_id, p.title, SUM(ri.quantity) AS quantity
        FROM reservation_items ri
        LEFT JOIN products p ON p.id = ri.product_id
        WHERE ri.reservation_id = ?
        GROUP BY ri.product_id, p.title
      `).all(id);
      for (const item of quantities) {
        const product = db.prepare('SELECT stock_quantity, reserved_quantity, availability FROM products WHERE id = ?').get(item.product_id);
        if (!product || product.availability === 'unavailable' || product.stock_quantity - product.reserved_quantity < item.quantity) {
          db.exec('ROLLBACK');
          return { error: `Not enough available stock for ${item.title || `product ${item.product_id}`}.` };
        }
      }
      for (const item of quantities) {
        db.prepare('UPDATE products SET reserved_quantity = reserved_quantity + ? WHERE id = ?')
          .run(item.quantity, item.product_id);
      }
    }
    if (['cancelled', 'expired', 'collected', 'delivered'].includes(status) && reservation.status === 'approved') {
      if (status === 'collected' && reservation.fulfilment_method !== 'pickup') {
        db.exec('ROLLBACK');
        return { error: 'Only in-store pickup reservations can be marked collected.' };
      }
      if (status === 'delivered' && reservation.fulfilment_method !== 'delivery') {
        db.exec('ROLLBACK');
        return { error: 'Only delivery reservations can be marked delivered.' };
      }
      const items = db.prepare(`
        SELECT product_id, SUM(quantity) AS quantity
        FROM reservation_items
        WHERE reservation_id = ?
        GROUP BY product_id
      `).all(id);
      for (const item of items) {
        if (status === 'collected' || status === 'delivered') {
          const result = db.prepare(`
            UPDATE products
            SET reserved_quantity = reserved_quantity - ?, stock_quantity = stock_quantity - ?
            WHERE id = ? AND reserved_quantity >= ? AND stock_quantity >= ?
          `).run(item.quantity, item.quantity, item.product_id, item.quantity, item.quantity);
          if (!Number(result.changes)) {
            db.exec('ROLLBACK');
            return { error: 'Reserved stock could not be reconciled. Check the product inventory before changing this reservation.' };
          }
        } else {
          const result = db.prepare('UPDATE products SET reserved_quantity = reserved_quantity - ? WHERE id = ? AND reserved_quantity >= ?')
            .run(item.quantity, item.product_id, item.quantity);
          if (!Number(result.changes)) {
            db.exec('ROLLBACK');
            return { error: 'Reserved stock could not be reconciled. Check the product inventory before changing this reservation.' };
          }
        }
      }
    }
    db.prepare('UPDATE reservations SET status = ? WHERE id = ?').run(status, id);
    recordReservationAudit(id, actor, `reservation_${status}`, status, reservation.payment_status, String(note || '').trim(), now);
    db.exec('COMMIT');
    return getReservation(id);
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function closeCatalog() {
  db.close();
}
