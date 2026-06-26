-- ============================================================
-- NotePay — Seed Data
-- Jalankan SEKALI di Supabase SQL Editor setelah schema sudah ada
-- ============================================================

-- ── Kategori pengeluaran default (7 kategori AI model) ──────
INSERT INTO categories (name, icon, color, is_default, display_order, user_id)
VALUES
  ('Makanan & Minuman',    'utensils',     '#f59e0b', true, 1, null),
  ('Kebersihan & Perawatan','sparkles',    '#3b82f6', true, 2, null),
  ('Rumah Tangga',         'home',         '#f97316', true, 3, null),
  ('Kesehatan & Farmasi',  'heart-pulse',  '#ec4899', true, 4, null),
  ('Elektronik & Pulsa',   'zap',          '#8b5cf6', true, 5, null),
  ('Pakaian & Aksesori',   'shirt',        '#6366f1', true, 6, null),
  ('Lain-lain',            'package',      '#94a3b8', true, 7, null)
ON CONFLICT DO NOTHING;

-- ── Kategori sumber pendapatan default ──────────────────────
INSERT INTO income_categories (name, is_default, display_order, user_id)
VALUES
  ('Gaji Utama',      true, 1, null),
  ('Freelance',       true, 2, null),
  ('Investasi',       true, 3, null),
  ('Bonus',           true, 4, null),
  ('Usaha Sampingan', true, 5, null),
  ('Lainnya',         true, 6, null)
ON CONFLICT DO NOTHING;
