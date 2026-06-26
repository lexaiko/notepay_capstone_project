-- ============================================================
-- NotePay — Supabase Schema
-- Jalankan di Supabase SQL Editor (Settings → SQL Editor)
-- ============================================================

-- Tabel users (sudah ada dari auth flow Ilham, ini untuk referensi)
-- CREATE TABLE users (
--   id           uuid DEFAULT gen_random_uuid() PRIMARY KEY,
--   name         text NOT NULL,
--   email        text UNIQUE NOT NULL,
--   password_hash text NOT NULL,
--   avatar_url   text,
--   created_at   timestamptz DEFAULT now(),
--   updated_at   timestamptz DEFAULT now()
-- );

-- Tabel refresh_tokens (sudah ada)
-- CREATE TABLE refresh_tokens (
--   id          uuid DEFAULT gen_random_uuid() PRIMARY KEY,
--   user_id     uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
--   token       text NOT NULL,
--   device_name text,
--   expires_at  timestamptz NOT NULL,
--   created_at  timestamptz DEFAULT now()
-- );

-- ============================================================
-- Tabel receipts — foto struk yang diupload user
-- ============================================================
CREATE TABLE IF NOT EXISTS receipts (
  id         uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  image_url  text NOT NULL,
  file_path  text NOT NULL,
  status     text DEFAULT 'pending' CHECK (status IN ('pending', 'processed', 'error')),
  ocr_result jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_receipts_user_id ON receipts(user_id);

-- ============================================================
-- Tabel transactions — transaksi hasil scan atau manual
-- ============================================================
CREATE TABLE IF NOT EXISTS transactions (
  id               uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id          uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  receipt_id       uuid REFERENCES receipts(id) ON DELETE SET NULL,
  nama_toko        text,
  tanggal          date NOT NULL,
  total            numeric(15,2) NOT NULL DEFAULT 0,
  items            jsonb DEFAULT '[]',            -- [{text, category, confidence}]
  kategori_summary jsonb DEFAULT '{}',            -- {kategori: jumlah_item}
  notes            text,
  created_at       timestamptz DEFAULT now(),
  updated_at       timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_tanggal  ON transactions(tanggal);

-- ============================================================
-- Tabel incomes — sumber pendapatan user
-- ============================================================
CREATE TABLE IF NOT EXISTS incomes (
  id          uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  sumber      text NOT NULL,                      -- nama sumber (PT xxx, Freelance, dsb)
  kategori    text NOT NULL DEFAULT 'Lainnya',    -- Gaji Utama, Freelance, Investasi, dsb
  amount      numeric(15,2) NOT NULL,             -- disimpan sebagai amount di DB
  bulan       int NOT NULL CHECK (bulan BETWEEN 1 AND 12),
  tahun       int NOT NULL,
  tanggal     date,                               -- tanggal lengkap (opsional, untuk UI)
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_incomes_user_id   ON incomes(user_id);
CREATE INDEX IF NOT EXISTS idx_incomes_bulan_tahun ON incomes(user_id, bulan, tahun);

-- ============================================================
-- Tabel budgets — budget per kategori per bulan
-- ============================================================
CREATE TABLE IF NOT EXISTS budgets (
  id         uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  category   text NOT NULL,
  amount     numeric(15,2) NOT NULL,
  bulan      int NOT NULL CHECK (bulan BETWEEN 1 AND 12),
  tahun      int NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, category, bulan, tahun)
);

CREATE INDEX IF NOT EXISTS idx_budgets_user_id     ON budgets(user_id);
CREATE INDEX IF NOT EXISTS idx_budgets_bulan_tahun ON budgets(user_id, bulan, tahun);
