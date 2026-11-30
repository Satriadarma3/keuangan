-- ============================================================
-- Skema PostgreSQL: Aplikasi Pencatat Keuangan Pribadi
-- Sesuai dokumen Spesifikasi ERD (6 entitas)
-- Butuh PostgreSQL 13+ (gen_random_uuid() bawaan)
--
-- Cara pakai:
--   createdb keuangan
--   psql -d keuangan -f schema.sql
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- Fungsi pembantu: perbarui kolom updated_at otomatis
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ------------------------------------------------------------
-- 4.1 users
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(120) NOT NULL,
  email         VARCHAR(180) NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,
  timezone      VARCHAR(64)  NOT NULL DEFAULT 'Asia/Jakarta',
  currency      VARCHAR(10)  NOT NULL DEFAULT 'IDR',
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 4.2 wallets
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS wallets (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name            VARCHAR(80)   NOT NULL,
  wallet_type     VARCHAR(30)   NOT NULL CHECK (wallet_type IN ('cash', 'bank', 'ewallet', 'savings')),
  initial_balance NUMERIC(15,2) NOT NULL DEFAULT 0.00,
  current_balance NUMERIC(15,2) NOT NULL DEFAULT 0.00,
  is_archived     BOOLEAN       NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- Migrasi: database lama yang dibuat sebelum tipe 'savings' ditambahkan
ALTER TABLE wallets DROP CONSTRAINT IF EXISTS wallets_wallet_type_check;
ALTER TABLE wallets ADD CONSTRAINT wallets_wallet_type_check
  CHECK (wallet_type IN ('cash', 'bank', 'ewallet', 'savings'));

-- ------------------------------------------------------------
-- 4.3 categories
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name       VARCHAR(80) NOT NULL,
  type       VARCHAR(10) NOT NULL CHECK (type IN ('income', 'expense')),
  icon       VARCHAR(50),
  color_hex  VARCHAR(7)  CHECK (color_hex IS NULL OR color_hex ~ '^#[0-9A-Fa-f]{6}$'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 4.4 transactions
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS transactions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID          NOT NULL REFERENCES users(id)      ON DELETE CASCADE,
  wallet_id        UUID          NOT NULL REFERENCES wallets(id)    ON DELETE RESTRICT,
  category_id      UUID          NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  type             VARCHAR(10)   NOT NULL CHECK (type IN ('income', 'expense')),
  amount           NUMERIC(15,2) NOT NULL CHECK (amount > 0),
  note             TEXT,
  transaction_date TIMESTAMPTZ   NOT NULL DEFAULT now(),  -- waktu real-time saat input
  created_at       TIMESTAMPTZ   NOT NULL DEFAULT now(),  -- jejak audit
  updated_at       TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 4.5 budgets
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS budgets (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID          NOT NULL REFERENCES users(id)      ON DELETE CASCADE,
  category_id  UUID          NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  month        SMALLINT      NOT NULL CHECK (month BETWEEN 1 AND 12),
  year         SMALLINT      NOT NULL,
  limit_amount NUMERIC(15,2) NOT NULL CHECK (limit_amount > 0),
  created_at   TIMESTAMPTZ   NOT NULL DEFAULT now(),
  CONSTRAINT uq_budget_period UNIQUE (user_id, category_id, month, year)
);

-- ------------------------------------------------------------
-- 4.6 recurring_transactions
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS recurring_transactions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID          NOT NULL REFERENCES users(id)      ON DELETE CASCADE,
  wallet_id   UUID          NOT NULL REFERENCES wallets(id)    ON DELETE RESTRICT,
  category_id UUID          NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  type        VARCHAR(10)   NOT NULL CHECK (type IN ('income', 'expense')),
  amount      NUMERIC(15,2) NOT NULL CHECK (amount > 0),
  note        TEXT,
  frequency   VARCHAR(15)   NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly')),
  next_run_at TIMESTAMPTZ   NOT NULL,
  is_active   BOOLEAN       NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- Indeks (bagian 5 dokumen) + indeks pendukung
-- ------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_tx_user_date
  ON transactions (user_id, transaction_date DESC);

CREATE INDEX IF NOT EXISTS idx_tx_user_cat_date
  ON transactions (user_id, category_id, transaction_date);

CREATE INDEX IF NOT EXISTS idx_tx_wallet ON transactions (wallet_id);
CREATE INDEX IF NOT EXISTS idx_wallets_user ON wallets (user_id);
CREATE INDEX IF NOT EXISTS idx_categories_user ON categories (user_id, type);
CREATE INDEX IF NOT EXISTS idx_recurring_due
  ON recurring_transactions (next_run_at) WHERE is_active;

-- ------------------------------------------------------------
-- Trigger updated_at
-- ------------------------------------------------------------
DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_transactions_updated_at ON transactions;
CREATE TRIGGER trg_transactions_updated_at
  BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ------------------------------------------------------------
-- View bantu: ringkasan saldo per pengguna
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_user_balance AS
SELECT user_id,
       SUM(current_balance) AS total_balance,
       COUNT(*)             AS active_wallets
FROM wallets
WHERE is_archived = false
GROUP BY user_id;

-- ------------------------------------------------------------
-- Query audit: cek apakah saldo dompet sinkron dengan riwayat transaksi.
-- Hasil kosong = semua saldo konsisten.
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_wallet_balance_audit AS
SELECT w.id AS wallet_id,
       w.name,
       w.current_balance,
       w.initial_balance + COALESCE(SUM(
         CASE t.type WHEN 'income' THEN t.amount ELSE -t.amount END
       ), 0) AS expected_balance
FROM wallets w
LEFT JOIN transactions t ON t.wallet_id = w.id
GROUP BY w.id
HAVING w.current_balance <> w.initial_balance + COALESCE(SUM(
         CASE t.type WHEN 'income' THEN t.amount ELSE -t.amount END
       ), 0);

COMMIT;
