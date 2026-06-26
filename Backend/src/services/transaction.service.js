const { supabaseAdmin } = require('../config/supabase');

// Schema: transactions(id, user_id, category_id, receipt_id, store, amount, transaction_date, notes)
// categories(id, user_id, name, icon, color, is_default)

/**
 * Cari category_id dari nama kategori.
 * Prioritas: kategori default (is_default=true) → kategori milik user
 */
const _findCategoryId = async (userId, categoryName) => {
  if (!categoryName) return null;
  const { data } = await supabaseAdmin
    .from('categories')
    .select('id')
    .eq('name', categoryName)
    .or(`user_id.is.null,user_id.eq.${userId}`)
    .order('is_default', { ascending: false })
    .limit(1)
    .single();
  return data?.id ?? null;
};

/**
 * Map baris DB + join → shape frontend
 */
const _toFE = (row, items = []) => {
  const kategori = row.categories?.name ?? 'Lain-lain';
  return {
    id:               row.id,
    receipt_id:       row.receipt_id,
    nama_toko:        row.store,
    tanggal:          row.transaction_date,
    total:            Number(row.amount),
    kategori,
    kategori_summary: { [kategori]: 1 },
    items,
    notes:            row.notes,
    status:           'confirmed',
    created_at:       row.created_at,
    updated_at:       row.updated_at,
  };
};

const SELECT_COLS = `
  id, receipt_id, store, amount, transaction_date, notes, created_at, updated_at,
  categories(name, icon, color)
`;

/**
 * Ambil items dari ocr_results berdasarkan receipt_id.
 * Terpisah dari query utama untuk menghindari masalah FK nested join.
 */
const _fetchItems = async (receiptId) => {
  if (!receiptId) return [];
  const { data } = await supabaseAdmin
    .from('ocr_results')
    .select('items')
    .eq('receipt_id', receiptId)
    .single();
  return data?.items ?? [];
};

const list = async (userId, { bulan, tahun, category, page = 1, limit = 20 } = {}) => {
  const from = (page - 1) * limit;
  const to   = from + limit - 1;

  let query = supabaseAdmin
    .from('transactions')
    .select(SELECT_COLS, { count: 'exact' })
    .eq('user_id', userId)
    .order('transaction_date', { ascending: false })
    .range(from, to);

  if (bulan && tahun) {
    const start   = `${tahun}-${String(bulan).padStart(2, '0')}-01`;
    const lastDay = new Date(tahun, bulan, 0).getDate();
    const end     = `${tahun}-${String(bulan).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    query = query.gte('transaction_date', start).lte('transaction_date', end);
  } else if (tahun) {
    query = query.gte('transaction_date', `${tahun}-01-01`).lte('transaction_date', `${tahun}-12-31`);
  }

  const { data, error, count } = await query;
  if (error) {
    const err = new Error('Gagal mengambil daftar transaksi');
    err.statusCode = 500;
    throw err;
  }

  let rows = (data || []).map(_toFE);
  if (category && category !== 'Semua') {
    rows = rows.filter((t) => t.kategori === category);
  }

  return {
    transactions: rows,
    meta: { total: count, page, limit, total_pages: Math.ceil(count / limit) },
  };
};

const create = async (userId, body) => {
  const { nama_toko, tanggal, total, kategori, kategori_summary, notes, receipt_id } = body;

  // Tentukan category_id
  const catName    = kategori ?? Object.keys(kategori_summary ?? {})[0] ?? null;
  const categoryId = catName ? await _findCategoryId(userId, catName) : null;

  const { data, error } = await supabaseAdmin
    .from('transactions')
    .insert({
      user_id:          userId,
      category_id:      categoryId,
      receipt_id:       receipt_id  || null,
      store:            nama_toko   || null,
      amount:           Math.round(total),
      transaction_date: tanggal,
      notes:            notes       || null,
    })
    .select(SELECT_COLS)
    .single();

  if (error) {
    const err = new Error('Gagal membuat transaksi');
    err.statusCode = 500;
    throw err;
  }

  return _toFE(data);
};

const get = async (userId, id) => {
  const { data, error } = await supabaseAdmin
    .from('transactions')
    .select(SELECT_COLS)
    .eq('id', id)
    .eq('user_id', userId)
    .single();

  if (error || !data) {
    const err = new Error('Transaksi tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }

  const items = await _fetchItems(data.receipt_id);
  return _toFE(data, items);
};

const update = async (userId, id, body) => {
  await get(userId, id);

  const updates = { updated_at: new Date().toISOString() };
  if (body.nama_toko !== undefined) updates.store            = body.nama_toko;
  if (body.tanggal   !== undefined) updates.transaction_date = body.tanggal;
  if (body.total     !== undefined) updates.amount           = Math.round(body.total);
  if (body.notes     !== undefined) updates.notes            = body.notes;
  if (body.kategori) {
    updates.category_id = await _findCategoryId(userId, body.kategori);
  }

  const { data, error } = await supabaseAdmin
    .from('transactions')
    .update(updates)
    .eq('id', id)
    .eq('user_id', userId)
    .select(SELECT_COLS)
    .single();

  if (error) {
    const err = new Error('Gagal mengupdate transaksi');
    err.statusCode = 500;
    throw err;
  }

  return _toFE(data);
};

const remove = async (userId, id) => {
  await get(userId, id);
  const { error } = await supabaseAdmin
    .from('transactions')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) {
    const err = new Error('Gagal menghapus transaksi');
    err.statusCode = 500;
    throw err;
  }
  return true;
};

module.exports = { list, create, get, update, remove };
