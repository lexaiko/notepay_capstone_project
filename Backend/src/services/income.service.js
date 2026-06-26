const { supabaseAdmin } = require('../config/supabase');

// Schema: incomes(id, user_id, income_category_id, amount, income_date, notes)
// income_categories(id, user_id, name, is_default, display_order)

const _findIncomeCategoryId = async (userId, categoryName) => {
  if (!categoryName) return null;
  const { data } = await supabaseAdmin
    .from('income_categories')
    .select('id')
    .eq('name', categoryName)
    .or(`user_id.is.null,user_id.eq.${userId}`)
    .order('is_default', { ascending: false })
    .limit(1)
    .single();
  return data?.id ?? null;
};

/**
 * Map baris DB → shape frontend
 *   - jumlah    = amount
 *   - sumber    = notes (karena tidak ada kolom sumber di DB)
 *   - kategori  = income_categories.name
 *   - tanggal   = income_date
 *   - bulan/tahun = derived dari income_date
 */
const _toFE = (row) => {
  const d = new Date(row.income_date);
  return {
    id:         row.id,
    sumber:     row.source ?? row.notes ?? '',
    kategori:   row.income_categories?.name ?? 'Lainnya',
    jumlah:     Number(row.amount),
    tanggal:    row.income_date,
    bulan:      d.getMonth() + 1,
    tahun:      d.getFullYear(),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
};

const SELECT_COLS = 'id, amount, income_date, source, notes, created_at, updated_at, income_categories(name)';

const list = async (userId, { bulan, tahun } = {}) => {
  let query = supabaseAdmin
    .from('incomes')
    .select(SELECT_COLS)
    .eq('user_id', userId)
    .order('income_date', { ascending: false });

  if (bulan && tahun) {
    const start  = `${tahun}-${String(bulan).padStart(2, '0')}-01`;
    const lastDay = new Date(tahun, bulan, 0).getDate(); // getDate() aman, tidak ada konversi UTC
    const end    = `${tahun}-${String(bulan).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    query = query.gte('income_date', start).lte('income_date', end);
  } else if (tahun) {
    query = query.gte('income_date', `${tahun}-01-01`).lte('income_date', `${tahun}-12-31`);
  }

  const { data, error } = await query;
  if (error) {
    const err = new Error('Gagal mengambil daftar pendapatan');
    err.statusCode = 500;
    throw err;
  }
  return (data || []).map(_toFE);
};

const create = async (userId, body) => {
  const { sumber, kategori, jumlah, tanggal } = body;
  const incomeCategoryId = await _findIncomeCategoryId(userId, kategori);

  const { data, error } = await supabaseAdmin
    .from('incomes')
    .insert({
      user_id:            userId,
      income_category_id: incomeCategoryId,
      amount:             Math.round(jumlah),
      income_date:        tanggal,
      source:             sumber || null,
      notes:              sumber || null,
    })
    .select(SELECT_COLS)
    .single();

  if (error) {
    const err = new Error('Gagal menambahkan pendapatan');
    err.statusCode = 500;
    throw err;
  }
  return _toFE(data);
};

const get = async (userId, id) => {
  const { data, error } = await supabaseAdmin
    .from('incomes')
    .select(SELECT_COLS)
    .eq('id', id)
    .eq('user_id', userId)
    .single();

  if (error || !data) {
    const err = new Error('Data pendapatan tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }
  return _toFE(data);
};

const update = async (userId, id, body) => {
  await get(userId, id);

  const updates = { updated_at: new Date().toISOString() };
  if (body.jumlah   !== undefined) updates.amount      = Math.round(body.jumlah);
  if (body.tanggal  !== undefined) updates.income_date = body.tanggal;
  if (body.sumber   !== undefined) { updates.source = body.sumber; updates.notes = body.sumber; }
  if (body.kategori) {
    updates.income_category_id = await _findIncomeCategoryId(userId, body.kategori);
  }

  const { data, error } = await supabaseAdmin
    .from('incomes')
    .update(updates)
    .eq('id', id)
    .eq('user_id', userId)
    .select(SELECT_COLS)
    .single();

  if (error) {
    const err = new Error('Gagal mengupdate pendapatan');
    err.statusCode = 500;
    throw err;
  }
  return _toFE(data);
};

const remove = async (userId, id) => {
  await get(userId, id);
  const { error } = await supabaseAdmin
    .from('incomes')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) {
    const err = new Error('Gagal menghapus pendapatan');
    err.statusCode = 500;
    throw err;
  }
  return true;
};

module.exports = { list, create, get, update, remove };
