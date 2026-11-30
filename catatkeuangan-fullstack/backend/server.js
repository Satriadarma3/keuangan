/**
 * Backend CatatKeuangan — Express + PostgreSQL
 * Mengikuti spesifikasi ERD (users, wallets, categories, transactions,
 * budgets, recurring_transactions) dan kontrak API di README frontend
 * (JSON camelCase, port 8080, error berbentuk { message }).
 *
 *   npm install
 *   cp .env.example .env   (isi DATABASE_URL & JWT_SECRET)
 *   npm start
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cron = require('node-cron');
const { Pool, types } = require('pg');

types.setTypeParser(1700, (v) => parseFloat(v)); // NUMERIC -> number
types.setTypeParser(20, (v) => parseInt(v, 10)); // BIGINT  -> number

const PORT = process.env.PORT || 8080;
if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  console.error('JWT_SECRET wajib diisi di production');
  process.exit(1);
}
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-ganti-di-production';
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

/* ============================================================
 * 1. SKEMA DATABASE (idempotent, dijalankan saat server start)
 * ============================================================ */
const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Jakarta',
  currency VARCHAR(10) NOT NULL DEFAULT 'IDR',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(80) NOT NULL,
  wallet_type VARCHAR(30) NOT NULL,
  initial_balance NUMERIC(15,2) NOT NULL DEFAULT 0.00,
  current_balance NUMERIC(15,2) NOT NULL DEFAULT 0.00,
  is_archived BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE wallets DROP CONSTRAINT IF EXISTS wallets_wallet_type_check;
ALTER TABLE wallets ADD CONSTRAINT wallets_wallet_type_check
  CHECK (wallet_type IN ('cash','bank','ewallet','savings'));

CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(80) NOT NULL,
  type VARCHAR(10) NOT NULL CHECK (type IN ('income','expense')),
  icon VARCHAR(50),
  color_hex VARCHAR(7),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE RESTRICT,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  type VARCHAR(10) NOT NULL CHECK (type IN ('income','expense')),
  amount NUMERIC(15,2) NOT NULL CHECK (amount > 0),
  note TEXT,
  transaction_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  month SMALLINT NOT NULL CHECK (month BETWEEN 1 AND 12),
  year SMALLINT NOT NULL,
  limit_amount NUMERIC(15,2) NOT NULL CHECK (limit_amount > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, category_id, month, year)
);

CREATE TABLE IF NOT EXISTS recurring_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE RESTRICT,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  type VARCHAR(10) NOT NULL CHECK (type IN ('income','expense')),
  amount NUMERIC(15,2) NOT NULL CHECK (amount > 0),
  note TEXT,
  frequency VARCHAR(15) NOT NULL CHECK (frequency IN ('daily','weekly','monthly')),
  next_run_at TIMESTAMPTZ NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tx_user_date ON transactions (user_id, transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_tx_user_cat_date ON transactions (user_id, category_id, transaction_date);
CREATE INDEX IF NOT EXISTS idx_recurring_due ON recurring_transactions (next_run_at) WHERE is_active;
`;

/* ============================================================
 * 2. HELPER
 * ============================================================ */
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const bad = (m) => new HttpError(400, m);
const notFound = (m = 'Data tidak ditemukan') => new HttpError(404, m);
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

async function withTx(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

const TYPES = ['income', 'expense'];
const WALLET_TYPES = ['cash', 'bank', 'ewallet', 'savings'];
const FREQS = ['daily', 'weekly', 'monthly'];
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const isPositive = (v) => v !== '' && v !== null && v !== undefined && !isNaN(Number(v)) && Number(v) > 0;
const isValidDate = (v) => !isNaN(new Date(v).getTime());
const delta = (type, amount) => (type === 'income' ? Number(amount) : -Number(amount));
const clamp = (n, lo, hi) => Math.min(Math.max(n, lo), hi);

function requireFields(body, fields) {
  for (const f of fields) {
    if (body[f] === undefined || body[f] === null || body[f] === '') throw bad(`Field "${f}" wajib diisi`);
  }
}

function validTimezone(tz) {
  try { new Intl.DateTimeFormat('en-CA', { timeZone: tz }); return true; } catch { return false; }
}

// Tanggal "YYYY-MM-DD" di zona waktu tertentu
function todayIn(tz, offsetDays = 0) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(new Date(Date.now() - offsetDays * 86400000));
}

function prevMonth(month) {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 2, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

function monthParam(req, key = 'month') {
  const m = req.query[key] || todayIn(req.user.timezone).slice(0, 7);
  if (!MONTH_RE.test(m)) throw bad('Format month harus YYYY-MM');
  return m;
}

// Fragmen SQL berbasis zona waktu pengguna. Semua query yang memakainya
// WAJIB menjadikan $1 sebagai id pengguna.
const TZ = `(SELECT u.timezone FROM users u WHERE u.id = $1)`;
const monthStartSql = (p) => `(((($${p}::text || '-01')::date)::timestamp) AT TIME ZONE ${TZ})`;
const monthEndSql = (p) => `(((($${p}::text || '-01')::date + interval '1 month')) AT TIME ZONE ${TZ})`;

/* ============================================================
 * 3. AUTENTIKASI
 * ============================================================ */
const signToken = (u) => jwt.sign({ id: u.id }, JWT_SECRET, { expiresIn: '7d' });
const userOut = (u) => ({ id: u.id, name: u.name, email: u.email, timezone: u.timezone, currency: u.currency });

async function auth(req, _res, next) {
  try {
    const h = req.headers.authorization || '';
    const token = h.startsWith('Bearer ') ? h.slice(7) : null;
    if (!token) throw new HttpError(401, 'Token tidak ditemukan');
    let payload;
    try { payload = jwt.verify(token, JWT_SECRET); }
    catch { throw new HttpError(401, 'Token tidak valid atau kedaluwarsa'); }
    const { rows } = await pool.query(
      'SELECT id, name, email, timezone, currency FROM users WHERE id = $1', [payload.id]);
    if (!rows[0]) throw new HttpError(401, 'Pengguna tidak ditemukan');
    req.user = rows[0];
    next();
  } catch (err) { next(err); }
}

/* ============================================================
 * 4. LOGIKA INTI: TRANSAKSI + SALDO DOMPET (atomik)
 * ============================================================ */
const TX_SELECT = `
  SELECT t.id, t.type, t.amount,
         t.category_id AS "categoryId", c.name AS "categoryName",
         t.wallet_id AS "walletId", w.name AS "walletName",
         to_char(t.transaction_date AT TIME ZONE ${TZ}, 'YYYY-MM-DD') AS date,
         t.transaction_date AS "transactionDate",
         COALESCE(t.note, '') AS note,
         t.created_at AS "createdAt"
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
  JOIN wallets w ON w.id = t.wallet_id`;

async function fetchTx(client, userId, id) {
  const { rows } = await client.query(`${TX_SELECT} WHERE t.user_id = $1 AND t.id = $2`, [userId, id]);
  return rows[0] || null;
}

async function lockWallets(client, userId, ids) {
  const unique = [...new Set(ids)].sort(); // urutan tetap -> tidak deadlock
  const { rows } = await client.query(
    'SELECT * FROM wallets WHERE user_id = $1 AND id = ANY($2::uuid[]) ORDER BY id FOR UPDATE',
    [userId, unique]);
  if (rows.length !== unique.length) throw notFound('Dompet tidak ditemukan');
  return Object.fromEntries(rows.map((w) => [w.id, w]));
}

async function resolveCategory(client, userId, { categoryId, categoryName }, type) {
  let rows;
  if (categoryId) {
    ({ rows } = await client.query('SELECT * FROM categories WHERE id = $1 AND user_id = $2', [categoryId, userId]));
  } else if (categoryName) {
    ({ rows } = await client.query(
      'SELECT * FROM categories WHERE user_id = $1 AND lower(name) = lower($2) AND type = $3 LIMIT 1',
      [userId, categoryName, type]));
  } else {
    throw bad('categoryId wajib diisi');
  }
  if (!rows[0]) throw notFound('Kategori tidak ditemukan');
  if (rows[0].type !== type) throw bad('Jenis transaksi tidak sesuai dengan jenis kategori');
  return rows[0];
}

// date: "YYYY-MM-DD" atau ISO timestamp. Kosong / hari ini => null (pakai now() agar jam real-time).
async function resolveTxDate(client, date, tz) {
  if (!date) return null;
  if (DATE_RE.test(date)) {
    if (date === todayIn(tz)) return null;
    const { rows } = await client.query(`SELECT ($1::date + time '12:00') AT TIME ZONE $2::text AS ts`, [date, tz]);
    return rows[0].ts;
  }
  if (!isValidDate(date)) throw bad('Format date tidak valid');
  return new Date(date);
}

const adjustBalance = (client, walletId, amount) =>
  client.query('UPDATE wallets SET current_balance = current_balance + $1 WHERE id = $2', [amount, walletId]);

async function createTransaction(client, user, d) {
  if (!TYPES.includes(d.type)) throw bad('type harus income atau expense');
  if (!isPositive(d.amount)) throw bad('amount harus lebih besar dari 0');
  if (!d.walletId) throw bad('walletId wajib diisi');

  const wallets = await lockWallets(client, user.id, [d.walletId]);
  if (wallets[d.walletId].is_archived) throw bad('Dompet sudah diarsipkan');
  const cat = await resolveCategory(client, user.id, d, d.type);
  const ts = await resolveTxDate(client, d.date, user.timezone);

  const { rows } = await client.query(
    `INSERT INTO transactions (user_id, wallet_id, category_id, type, amount, note, transaction_date)
     VALUES ($1,$2,$3,$4,$5,$6, COALESCE($7::timestamptz, now())) RETURNING id`,
    [user.id, d.walletId, cat.id, d.type, d.amount, d.note || null, ts]);
  await adjustBalance(client, d.walletId, delta(d.type, d.amount));
  return fetchTx(client, user.id, rows[0].id);
}

async function updateTransaction(client, user, id, body) {
  const old = (await client.query(
    'SELECT * FROM transactions WHERE id = $1 AND user_id = $2 FOR UPDATE', [id, user.id])).rows[0];
  if (!old) throw notFound('Transaksi tidak ditemukan');

  const next = {
    walletId: body.walletId ?? old.wallet_id,
    type: body.type ?? old.type,
    amount: body.amount ?? old.amount,
    note: body.note !== undefined ? body.note : old.note,
  };
  if (!TYPES.includes(next.type)) throw bad('type harus income atau expense');
  if (!isPositive(next.amount)) throw bad('amount harus lebih besar dari 0');

  await lockWallets(client, user.id, [old.wallet_id, next.walletId]);
  const catRef = body.categoryId ? { categoryId: body.categoryId }
    : body.categoryName ? { categoryName: body.categoryName }
    : { categoryId: old.category_id };
  const cat = await resolveCategory(client, user.id, catRef, next.type);

  let ts = old.transaction_date;
  if (body.date) {
    const oldLocal = (await client.query(
      `SELECT to_char($1::timestamptz AT TIME ZONE $2::text, 'YYYY-MM-DD') AS d`,
      [old.transaction_date, user.timezone])).rows[0].d;
    if (!(DATE_RE.test(body.date) && body.date === oldLocal)) {
      ts = (await resolveTxDate(client, body.date, user.timezone)) || new Date();
    }
  }

  // batalkan dampak lama, terapkan dampak baru
  await adjustBalance(client, old.wallet_id, -delta(old.type, old.amount));
  await adjustBalance(client, next.walletId, delta(next.type, next.amount));
  await client.query(
    `UPDATE transactions SET wallet_id=$1, category_id=$2, type=$3, amount=$4, note=$5,
       transaction_date=$6, updated_at=now() WHERE id=$7`,
    [next.walletId, cat.id, next.type, next.amount, next.note || null, ts, old.id]);
  return fetchTx(client, user.id, old.id);
}

/* ---------- data awal pengguna ---------- */
const DEFAULT_CATEGORIES = [
  ['Makanan', 'expense', 'utensils', '#F97316'],
  ['Transportasi', 'expense', 'bus', '#3B82F6'],
  ['Belanja', 'expense', 'bag', '#EC4899'],
  ['Tagihan', 'expense', 'receipt', '#EF4444'],
  ['Hiburan', 'expense', 'film', '#A855F7'],
  ['Tabungan', 'expense', 'piggy', '#0891B2'],
  ['Gaji', 'income', 'wallet', '#22C55E'],
  ['Bonus', 'income', 'gift', '#14B8A6'],
  ['Hadiah', 'income', 'gift', '#06B6D4'],
  ['Lainnya', 'income', 'dots', '#64748B'],
];

async function seedCategoriesAndBudgets(client, userId, month, amounts = {}) {
  const [y, m] = month.split('-').map(Number);
  for (const [name, type, icon, color] of DEFAULT_CATEGORIES) {
    const { rows } = await client.query(
      `INSERT INTO categories (user_id, name, type, icon, color_hex, created_at)
       VALUES ($1,$2,$3,$4,$5, clock_timestamp()) RETURNING id`,
      [userId, name, type, icon, color]);
    if (type === 'expense') {
      await client.query(
        `INSERT INTO budgets (user_id, category_id, month, year, limit_amount) VALUES ($1,$2,$3,$4,$5)`,
        [userId, rows[0].id, m, y, amounts[name] || 500000]);
    }
  }
}

/* ============================================================
 * 5. APLIKASI EXPRESS
 * ============================================================ */
const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true }));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

/* ---------- AUTH ---------- */
app.post('/api/auth/register', wrap(async (req, res) => {
  requireFields(req.body, ['name', 'email', 'password']);
  const { name, email, password, timezone, currency } = req.body;
  if (!/^\S+@\S+\.\S+$/.test(email)) throw bad('Format email tidak valid');
  if (String(password).length < 8) throw bad('Kata sandi minimal 8 karakter');
  if (timezone && !validTimezone(timezone)) throw bad('Zona waktu tidak valid');

  const hash = await bcrypt.hash(password, 10);
  try {
    const user = await withTx(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO users (name, email, password_hash, timezone, currency)
         VALUES ($1, lower($2), $3, COALESCE($4,'Asia/Jakarta'), COALESCE($5,'IDR')) RETURNING *`,
        [name, email, hash, timezone || null, currency || null]);
      const u = rows[0];
      await seedCategoriesAndBudgets(client, u.id, todayIn(u.timezone).slice(0, 7));
      await client.query(
        `INSERT INTO wallets (user_id, name, wallet_type) VALUES ($1,'Dompet Tunai','cash')`, [u.id]);
      return u;
    });
    res.status(201).json({ token: signToken(user), user: userOut(user) });
  } catch (err) {
    if (err.code === '23505') throw new HttpError(409, 'Email sudah terdaftar');
    throw err;
  }
}));

app.post('/api/auth/login', wrap(async (req, res) => {
  requireFields(req.body, ['email', 'password']);
  const { rows } = await pool.query('SELECT * FROM users WHERE email = lower($1)', [req.body.email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(String(req.body.password), user.password_hash))) {
    throw new HttpError(401, 'Email atau kata sandi salah');
  }
  res.json({ token: signToken(user), user: userOut(user) });
}));

app.get('/api/auth/me', auth, (req, res) => res.json(userOut(req.user)));

/* ---------- WALLETS ---------- */
const walletOut = (w) => ({ id: w.id, name: w.name, type: w.wallet_type, balance: w.current_balance, archived: w.is_archived });

app.get('/api/wallets', auth, wrap(async (req, res) => {
  const all = req.query.includeArchived === 'true';
  const { rows } = await pool.query(
    `SELECT * FROM wallets WHERE user_id = $1 ${all ? '' : 'AND is_archived = false'} ORDER BY created_at, name`,
    [req.user.id]);
  res.json(rows.map(walletOut));
}));

app.get('/api/wallets/:id', auth, wrap(async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM wallets WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
  if (!rows[0]) throw notFound('Dompet tidak ditemukan');
  res.json(walletOut(rows[0]));
}));

app.post('/api/wallets', auth, wrap(async (req, res) => {
  requireFields(req.body, ['name', 'type']);
  const { name, type, initialBalance = 0 } = req.body;
  if (!WALLET_TYPES.includes(type)) throw bad(`type harus salah satu dari: ${WALLET_TYPES.join(', ')}`);
  if (isNaN(Number(initialBalance))) throw bad('initialBalance harus berupa angka');
  const { rows } = await pool.query(
    `INSERT INTO wallets (user_id, name, wallet_type, initial_balance, current_balance)
     VALUES ($1,$2,$3,$4,$4) RETURNING *`, [req.user.id, name, type, initialBalance]);
  res.status(201).json(walletOut(rows[0]));
}));

app.patch('/api/wallets/:id', auth, wrap(async (req, res) => {
  const { name, type, archived } = req.body;
  if (type && !WALLET_TYPES.includes(type)) throw bad('type dompet tidak valid');
  const { rows } = await pool.query(
    `UPDATE wallets SET name = COALESCE($1,name), wallet_type = COALESCE($2,wallet_type),
       is_archived = COALESCE($3,is_archived) WHERE id = $4 AND user_id = $5 RETURNING *`,
    [name || null, type || null, typeof archived === 'boolean' ? archived : null, req.params.id, req.user.id]);
  if (!rows[0]) throw notFound('Dompet tidak ditemukan');
  res.json(walletOut(rows[0]));
}));

app.delete('/api/wallets/:id', auth, wrap(async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM wallets WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    if (!rowCount) throw notFound('Dompet tidak ditemukan');
    res.status(204).end();
  } catch (err) {
    if (err.code === '23503') throw new HttpError(409, 'Dompet sudah punya riwayat transaksi. Arsipkan saja (archived: true).');
    throw err;
  }
}));

/* ---------- CATEGORIES ---------- */
const categoryOut = (c) => ({ id: c.id, name: c.name, type: c.type, icon: c.icon, colorHex: c.color_hex });

app.get('/api/categories', auth, wrap(async (req, res) => {
  const { type } = req.query;
  if (type && !TYPES.includes(type)) throw bad('type harus income atau expense');
  const { rows } = await pool.query(
    `SELECT * FROM categories WHERE user_id = $1 ${type ? 'AND type = $2' : ''} ORDER BY created_at, name`,
    type ? [req.user.id, type] : [req.user.id]);
  res.json(rows.map(categoryOut));
}));

app.post('/api/categories', auth, wrap(async (req, res) => {
  requireFields(req.body, ['name', 'type']);
  const { name, type, icon, colorHex } = req.body;
  if (!TYPES.includes(type)) throw bad('type harus income atau expense');
  if (colorHex && !/^#[0-9a-fA-F]{6}$/.test(colorHex)) throw bad('colorHex harus berformat #RRGGBB');
  const { rows } = await pool.query(
    `INSERT INTO categories (user_id, name, type, icon, color_hex, created_at)
     VALUES ($1,$2,$3,$4,$5, clock_timestamp()) RETURNING *`,
    [req.user.id, name, type, icon || null, colorHex || null]);
  res.status(201).json(categoryOut(rows[0]));
}));

app.delete('/api/categories/:id', auth, wrap(async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM categories WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    if (!rowCount) throw notFound('Kategori tidak ditemukan');
    res.status(204).end();
  } catch (err) {
    if (err.code === '23503') throw new HttpError(409, 'Kategori sudah dipakai transaksi dan tidak bisa dihapus');
    throw err;
  }
}));

/* ---------- TRANSACTIONS ---------- */
app.get('/api/transactions', auth, wrap(async (req, res) => {
  const { month, type, categoryId, walletId, search } = req.query;
  const pageSize = clamp(parseInt(req.query.pageSize || req.query.limit, 10) || 20, 1, 100);
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

  const params = [req.user.id];
  const where = ['t.user_id = $1'];
  const add = (cond, val) => { params.push(val); where.push(cond.replace('?', `$${params.length}`)); };

  if (month) {
    if (!MONTH_RE.test(month)) throw bad('Format month harus YYYY-MM');
    params.push(month);
    const p = params.length;
    where.push(`t.transaction_date >= ${monthStartSql(p)} AND t.transaction_date < ${monthEndSql(p)}`);
  }
  if (type) { if (!TYPES.includes(type)) throw bad('type tidak valid'); add('t.type = ?', type); }
  if (categoryId) add('t.category_id = ?', categoryId);
  if (walletId) add('t.wallet_id = ?', walletId);
  if (search) add(`t.note ILIKE ? ESCAPE '\\'`, `%${String(search).replace(/[\\%_]/g, '\\$&')}%`);
  const whereSql = where.join(' AND ');

  const agg = (await pool.query(
    `SELECT count(*)::int AS total,
            COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'income'), 0)  AS "totalIncome",
            COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'expense'), 0) AS "totalExpense"
     FROM transactions t WHERE ${whereSql}`, params)).rows[0];

  const { rows } = await pool.query(
    `${TX_SELECT} WHERE ${whereSql}
     ORDER BY t.transaction_date DESC, t.created_at DESC
     LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`, params);

  res.json({ items: rows, total: agg.total, page, pageSize,
             totalIncome: agg.totalIncome, totalExpense: agg.totalExpense });
}));

app.get('/api/transactions/:id', auth, wrap(async (req, res) => {
  const tx = await fetchTx(pool, req.user.id, req.params.id);
  if (!tx) throw notFound('Transaksi tidak ditemukan');
  res.json(tx);
}));

app.post('/api/transactions', auth, wrap(async (req, res) => {
  const tx = await withTx((client) => createTransaction(client, req.user, req.body));
  res.status(201).json(tx);
}));

app.put('/api/transactions/:id', auth, wrap(async (req, res) => {
  res.json(await withTx((client) => updateTransaction(client, req.user, req.params.id, req.body)));
}));

app.delete('/api/transactions/:id', auth, wrap(async (req, res) => {
  await withTx(async (client) => {
    const old = (await client.query(
      'SELECT * FROM transactions WHERE id = $1 AND user_id = $2 FOR UPDATE', [req.params.id, req.user.id])).rows[0];
    if (!old) throw notFound('Transaksi tidak ditemukan');
    await lockWallets(client, req.user.id, [old.wallet_id]);
    await adjustBalance(client, old.wallet_id, -delta(old.type, old.amount));
    await client.query('DELETE FROM transactions WHERE id = $1', [old.id]);
  });
  res.status(204).end();
}));

/* ---------- BUDGETS ---------- */
// Bulan baru yang belum punya anggaran otomatis menyalin anggaran bulan terakhir yang ada.
async function carryOverBudgets(userId, month) {
  const [y, m] = month.split('-').map(Number);
  const has = await pool.query(
    'SELECT 1 FROM budgets WHERE user_id = $1 AND year = $2::int AND month = $3::int LIMIT 1', [userId, y, m]);
  if (has.rows.length) return;
  await pool.query(
    `INSERT INTO budgets (user_id, category_id, month, year, limit_amount)
     SELECT user_id, category_id, $3::int, $2::int, limit_amount FROM budgets
     WHERE user_id = $1 AND (year * 12 + month) = (
       SELECT MAX(year * 12 + month) FROM budgets WHERE user_id = $1 AND (year * 12 + month) < ($2::int * 12 + $3::int))
     ON CONFLICT DO NOTHING`, [userId, y, m]);
}

async function listBudgets(userId, month, onlyId) {
  const params = [userId, month];
  if (onlyId) params.push(onlyId);
  const { rows } = await pool.query(
    `SELECT b.id, b.category_id AS "categoryId", c.name AS "categoryName",
            to_char(make_date(b.year::int, b.month::int, 1), 'YYYY-MM') AS month,
            b.limit_amount AS amount,
            COALESCE((SELECT SUM(t.amount) FROM transactions t
                      WHERE t.user_id = b.user_id AND t.category_id = b.category_id AND t.type = 'expense'
                        AND t.transaction_date >= ${monthStartSql(2)}
                        AND t.transaction_date <  ${monthEndSql(2)}), 0) AS spent
     FROM budgets b JOIN categories c ON c.id = b.category_id
     WHERE b.user_id = $1
       AND to_char(make_date(b.year::int, b.month::int, 1), 'YYYY-MM') = $2::text
       ${onlyId ? 'AND b.id = $3' : ''}
     ORDER BY (c.name = 'Tabungan'), c.created_at, c.name`, params);
  return rows;
}

app.get('/api/budgets', auth, wrap(async (req, res) => {
  const month = monthParam(req);
  await carryOverBudgets(req.user.id, month);
  res.json(await listBudgets(req.user.id, month));
}));

app.put('/api/budgets/:id', auth, wrap(async (req, res) => {
  if (!isPositive(req.body.amount)) throw bad('amount harus lebih besar dari 0');
  const { rows } = await pool.query(
    `UPDATE budgets SET limit_amount = $1 WHERE id = $2 AND user_id = $3 RETURNING year, month`,
    [req.body.amount, req.params.id, req.user.id]);
  if (!rows[0]) throw notFound('Anggaran tidak ditemukan');
  const month = `${rows[0].year}-${String(rows[0].month).padStart(2, '0')}`;
  res.json((await listBudgets(req.user.id, month, req.params.id))[0]);
}));

// Tambahan di luar kontrak: buat/ubah anggaran per kategori + bulan (upsert)
app.post('/api/budgets', auth, wrap(async (req, res) => {
  requireFields(req.body, ['categoryId', 'month', 'amount']);
  const { categoryId, month, amount } = req.body;
  if (!MONTH_RE.test(month)) throw bad('Format month harus YYYY-MM');
  if (!isPositive(amount)) throw bad('amount harus lebih besar dari 0');
  const cat = await resolveCategory(pool, req.user.id, { categoryId }, 'expense');
  const [y, m] = month.split('-').map(Number);
  const { rows } = await pool.query(
    `INSERT INTO budgets (user_id, category_id, month, year, limit_amount) VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (user_id, category_id, month, year) DO UPDATE SET limit_amount = EXCLUDED.limit_amount
     RETURNING id`, [req.user.id, cat.id, m, y, amount]);
  res.status(201).json((await listBudgets(req.user.id, month, rows[0].id))[0]);
}));

app.get('/api/income-sources', auth, wrap(async (req, res) => {
  const month = monthParam(req);
  const { rows } = await pool.query(
    `SELECT t.id, COALESCE(NULLIF(t.note, ''), c.name) AS label,
            to_char(t.transaction_date AT TIME ZONE ${TZ}, 'YYYY-MM-DD') AS date,
            w.name AS "walletName", t.amount
     FROM transactions t
     JOIN categories c ON c.id = t.category_id
     JOIN wallets w ON w.id = t.wallet_id
     WHERE t.user_id = $1 AND t.type = 'income'
       AND t.transaction_date >= ${monthStartSql(2)} AND t.transaction_date < ${monthEndSql(2)}
     ORDER BY t.transaction_date DESC`, [req.user.id, month]);
  res.json(rows);
}));

/* ---------- SUMMARY ---------- */
async function monthTotals(userId, month) {
  const { rows } = await pool.query(
    `SELECT COALESCE(SUM(amount) FILTER (WHERE type = 'income'), 0)  AS income,
            COALESCE(SUM(amount) FILTER (WHERE type = 'expense'), 0) AS expense
     FROM transactions t
     WHERE t.user_id = $1 AND t.transaction_date >= ${monthStartSql(2)} AND t.transaction_date < ${monthEndSql(2)}`,
    [userId, month]);
  return rows[0];
}

async function monthlyHistory(userId, endMonth, months) {
  const { rows } = await pool.query(
    `WITH ms AS (
       SELECT to_char(d, 'YYYY-MM') AS month,
              (d AT TIME ZONE ${TZ}) AS s,
              ((d + interval '1 month') AT TIME ZONE ${TZ}) AS e
       FROM generate_series(
         ((($2::text || '-01')::date)::timestamp - (($3::int - 1) * interval '1 month')),
         (($2::text || '-01')::date)::timestamp,
         interval '1 month') AS d)
     SELECT ms.month,
            COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'income'), 0)  AS income,
            COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'expense'), 0) AS expense
     FROM ms LEFT JOIN transactions t
       ON t.user_id = $1 AND t.transaction_date >= ms.s AND t.transaction_date < ms.e
     GROUP BY ms.month ORDER BY ms.month`, [userId, endMonth, months]);
  return rows.map((r) => ({ month: r.month, income: r.income, expense: r.expense, remaining: r.income - r.expense }));
}

const changePct = (cur, prev) => (prev > 0 ? Math.round(((cur - prev) / prev) * 100) : null);

app.get('/api/summary', auth, wrap(async (req, res) => {
  const month = monthParam(req);
  const [cur, prev, cashflow6m, wallets] = await Promise.all([
    monthTotals(req.user.id, month),
    monthTotals(req.user.id, prevMonth(month)),
    monthlyHistory(req.user.id, month, 6),
    pool.query('SELECT COALESCE(SUM(current_balance),0) AS total FROM wallets WHERE user_id = $1 AND is_archived = false', [req.user.id]),
  ]);
  res.json({
    income: cur.income,
    expense: cur.expense,
    balance: cur.income - cur.expense,
    incomeChangePct: changePct(cur.income, prev.income),
    expenseChangePct: changePct(cur.expense, prev.expense),
    cashflow6m,
    walletsTotal: wallets.rows[0].total,
  });
}));

app.get('/api/summary/history', auth, wrap(async (req, res) => {
  const months = clamp(parseInt(req.query.months, 10) || 6, 1, 24);
  const end = monthParam(req, 'endMonth');
  res.json(await monthlyHistory(req.user.id, end, months));
}));

/* ---------- RECURRING (tambahan sesuai ERD) ---------- */
const recurringOut = (r) => ({
  id: r.id, walletId: r.wallet_id, categoryId: r.category_id, type: r.type, amount: r.amount,
  note: r.note || '', frequency: r.frequency, nextRunAt: r.next_run_at, active: r.is_active,
});

app.get('/api/recurring', auth, wrap(async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM recurring_transactions WHERE user_id = $1 ORDER BY next_run_at', [req.user.id]);
  res.json(rows.map(recurringOut));
}));

app.post('/api/recurring', auth, wrap(async (req, res) => {
  requireFields(req.body, ['walletId', 'categoryId', 'type', 'amount', 'frequency', 'nextRunAt']);
  const { walletId, categoryId, type, amount, note, frequency, nextRunAt } = req.body;
  if (!TYPES.includes(type)) throw bad('type harus income atau expense');
  if (!FREQS.includes(frequency)) throw bad('frequency harus daily, weekly, atau monthly');
  if (!isPositive(amount)) throw bad('amount harus lebih besar dari 0');
  if (!isValidDate(nextRunAt)) throw bad('nextRunAt tidak valid');
  await lockWallets(pool, req.user.id, [walletId]);
  await resolveCategory(pool, req.user.id, { categoryId }, type);
  const { rows } = await pool.query(
    `INSERT INTO recurring_transactions (user_id, wallet_id, category_id, type, amount, note, frequency, next_run_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [req.user.id, walletId, categoryId, type, amount, note || null, frequency, nextRunAt]);
  res.status(201).json(recurringOut(rows[0]));
}));

app.patch('/api/recurring/:id', auth, wrap(async (req, res) => {
  const { amount, note, frequency, nextRunAt, active } = req.body;
  if (amount !== undefined && !isPositive(amount)) throw bad('amount harus lebih besar dari 0');
  if (frequency && !FREQS.includes(frequency)) throw bad('frequency tidak valid');
  const { rows } = await pool.query(
    `UPDATE recurring_transactions SET amount = COALESCE($1,amount), note = COALESCE($2,note),
       frequency = COALESCE($3,frequency), next_run_at = COALESCE($4,next_run_at), is_active = COALESCE($5,is_active)
     WHERE id = $6 AND user_id = $7 RETURNING *`,
    [amount ?? null, note ?? null, frequency || null, nextRunAt || null,
     typeof active === 'boolean' ? active : null, req.params.id, req.user.id]);
  if (!rows[0]) throw notFound('Jadwal tidak ditemukan');
  res.json(recurringOut(rows[0]));
}));

app.delete('/api/recurring/:id', auth, wrap(async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM recurring_transactions WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
  if (!rowCount) throw notFound('Jadwal tidak ditemukan');
  res.status(204).end();
}));

const INTERVAL = { daily: '1 day', weekly: '1 week', monthly: '1 month' };

async function processRecurring() {
  const client = await pool.connect();
  let created = 0;
  try {
    const { rows: due } = await client.query(
      'SELECT id FROM recurring_transactions WHERE is_active AND next_run_at <= now() LIMIT 200');
    for (const { id } of due) {
      try {
        await client.query('BEGIN');
        const r = (await client.query(
          `SELECT * FROM recurring_transactions WHERE id = $1 AND is_active AND next_run_at <= now()
           FOR UPDATE SKIP LOCKED`, [id])).rows[0];
        if (!r) { await client.query('ROLLBACK'); continue; }
        let next = r.next_run_at, guard = 0;
        while (new Date(next) <= new Date() && guard++ < 31) {
          await createTransaction(client, { id: r.user_id, timezone: 'UTC' }, {
            walletId: r.wallet_id, categoryId: r.category_id, type: r.type, amount: r.amount,
            note: r.note, date: new Date(next).toISOString(),
          });
          created++;
          next = (await client.query('SELECT $1::timestamptz + $2::interval AS n', [next, INTERVAL[r.frequency]])).rows[0].n;
        }
        await client.query('UPDATE recurring_transactions SET next_run_at = $1 WHERE id = $2', [next, r.id]);
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        console.error(`[recurring] gagal memproses ${id}:`, err.message);
      }
    }
  } finally {
    client.release();
  }
  return created;
}

app.post('/api/recurring/run', auth, wrap(async (_req, res) => res.json({ created: await processRecurring() })));

/* ============================================================
 * 6. DATA DEMO (aktif jika SEED_DEMO=true)
 *    Login: demo@catatkeuangan.id / demo12345
 * ============================================================ */
async function seedDemo() {
  const email = 'demo@catatkeuangan.id';
  if ((await pool.query('SELECT 1 FROM users WHERE email = $1', [email])).rows.length) return;
  const hash = await bcrypt.hash('demo12345', 10);

  await withTx(async (client) => {
    const u = (await client.query(
      `INSERT INTO users (name, email, password_hash) VALUES ('Satria', $1, $2) RETURNING *`, [email, hash])).rows[0];
    const today = todayIn(u.timezone);
    await seedCategoriesAndBudgets(client, u.id, today.slice(0, 7), {
      Makanan: 2000000, Transportasi: 900000, Belanja: 1500000, Hiburan: 500000, Tagihan: 2300000, Tabungan: 2300000,
    });

    const wallets = {};
    for (const [name, type, bal] of [['BCA Utama', 'bank', 12000000], ['GoPay', 'ewallet', 800000],
                                     ['Tunai', 'cash', 1500000], ['Tabungan Darurat', 'savings', 4300000]]) {
      wallets[name] = (await client.query(
        `INSERT INTO wallets (user_id, name, wallet_type, initial_balance, current_balance)
         VALUES ($1,$2,$3,$4,$4) RETURNING id`, [u.id, name, type, bal])).rows[0].id;
    }

    const add = (type, amount, categoryName, wallet, date, note) =>
      createTransaction(client, u, { type, amount, categoryName, walletId: wallets[wallet], date, note });

    // bulan ini
    await add('expense', 42000, 'Makanan', 'GoPay', todayIn(u.timezone, 0), 'Makan siang');
    await add('expense', 26000, 'Makanan', 'GoPay', todayIn(u.timezone, 0), 'Kopi pagi');
    await add('expense', 200000, 'Tagihan', 'BCA Utama', todayIn(u.timezone, 1), 'Token listrik');
    await add('expense', 28000, 'Transportasi', 'GoPay', todayIn(u.timezone, 1), 'Ojek online');
    await add('expense', 59000, 'Hiburan', 'BCA Utama', todayIn(u.timezone, 2), 'Langganan musik');
    await add('expense', 385000, 'Belanja', 'Tunai', todayIn(u.timezone, 3), 'Belanja bulanan');
    await add('expense', 150000, 'Transportasi', 'Tunai', todayIn(u.timezone, 4), 'Bensin');
    await add('income', 7500000, 'Gaji', 'BCA Utama', todayIn(u.timezone, 5), 'Gaji bulan ini');

    // 5 bulan sebelumnya (untuk riwayat sisa uang)
    const [y, m] = today.slice(0, 7).split('-').map(Number);
    for (let i = 1; i <= 5; i++) {
      const d = new Date(Date.UTC(y, m - 1 - i, 15));
      const date = d.toISOString().slice(0, 10);
      await add('income', 8000000 + i * 100000, 'Gaji', 'BCA Utama', date, 'Gaji');
      await add('expense', 1800000, 'Makanan', 'BCA Utama', date, 'Makan sebulan');
      await add('expense', 2000000, 'Tagihan', 'BCA Utama', date, 'Tagihan bulanan');
      await add('expense', 700000, 'Transportasi', 'Tunai', date, 'Transportasi');
      await add('expense', 900000, 'Belanja', 'Tunai', date, 'Belanja');
    }
  });
  console.log('Data demo dibuat -> demo@catatkeuangan.id / demo12345');
}

/* ============================================================
 * 7. ERROR HANDLER & START
 * ============================================================ */
app.use((_req, _res, next) => next(notFound('Endpoint tidak ditemukan')));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (['22P02', '22007', '22008', '22003', '23514'].includes(err.code)) err = bad('Data yang dikirim tidak valid');
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Terjadi kesalahan pada server' : err.message });
});

(async () => {
  try {
    await pool.query(SCHEMA_SQL);
    console.log('Skema database siap.');
    if (process.env.SEED_DEMO === 'true') await seedDemo();
    cron.schedule('* * * * *', () => processRecurring().catch((e) => console.error('[cron]', e.message)));
    app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
  } catch (err) {
    console.error('Gagal start server:', err.message);
    process.exit(1);
  }
})();
