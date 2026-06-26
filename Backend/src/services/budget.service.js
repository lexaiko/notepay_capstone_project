const { supabaseAdmin } = require('../config/supabase');

// Schema: budgets(id, user_id, category_id, limit_amount, period_month, period_year, threshold_percent, recurring)
// categories(id, name, icon, color, is_default)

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

const SELECT_COLS = 'id, limit_amount, period_month, period_year, threshold_percent, recurring, created_at, updated_at, categories(id, name, color)';

/**
 * Hitung spending per category_id dari transaksi bulan ini
 */
const _getSpendingByCategory = async (userId, bulan, tahun) => {
  const lastDay = new Date(tahun, bulan, 0).getDate();
  const start   = `${tahun}-${String(bulan).padStart(2, '0')}-01`;
  const end     = `${tahun}-${String(bulan).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

  const { data } = await supabaseAdmin
    .from('transactions')
    .select('amount, category_id')
    .eq('user_id', userId)
    .gte('transaction_date', start)
    .lte('transaction_date', end);

  const result = {};
  (data || []).forEach((tx) => {
    if (tx.category_id) {
      result[tx.category_id] = (result[tx.category_id] || 0) + Number(tx.amount);
    }
  });
  return result;
};

const list = async (userId, bulan, tahun) => {
  const [{ data: budgets, error: budgetErr }, spendingMap] = await Promise.all([
    supabaseAdmin
      .from('budgets')
      .select(SELECT_COLS)
      .eq('user_id', userId)
      .eq('period_month', bulan)
      .eq('period_year',  tahun),
    _getSpendingByCategory(userId, bulan, tahun),
  ]);

  if (budgetErr) {
    const err = new Error('Gagal mengambil data budget');
    err.statusCode = 500;
    throw err;
  }

  return (budgets || []).map((b) => {
    const categoryId = b.categories?.id;
    const spent      = Math.round(spendingMap[categoryId] || 0);
    const budget     = Number(b.limit_amount);
    return {
      id:          b.id,
      category:    b.categories?.name ?? '—',
      color:       b.categories?.color ?? '#888780',
      amount:      budget,
      spent,
      remaining:   Math.round(budget - spent),
      percent:     budget > 0 ? Math.round((spent / budget) * 100) : 0,
      bulan:       b.period_month,
      tahun:       b.period_year,
      threshold:   b.threshold_percent,
      recurring:   b.recurring,
    };
  });
};

const upsert = async (userId, { category, amount, bulan, tahun, threshold_percent, recurring }) => {
  const categoryId = await _findCategoryId(userId, category);
  if (!categoryId) {
    const err = new Error(`Kategori "${category}" tidak ditemukan`);
    err.statusCode = 404;
    throw err;
  }

  // Cek apakah sudah ada untuk kombinasi ini
  const { data: existing } = await supabaseAdmin
    .from('budgets')
    .select('id')
    .eq('user_id',      userId)
    .eq('category_id',  categoryId)
    .eq('period_month', bulan)
    .eq('period_year',  tahun)
    .single();

  if (existing) {
    const { data, error } = await supabaseAdmin
      .from('budgets')
      .update({
        limit_amount:      Math.round(amount),
        threshold_percent: threshold_percent ?? 80,
        recurring:         recurring         ?? false,
        updated_at:        new Date().toISOString(),
      })
      .eq('id', existing.id)
      .select(SELECT_COLS)
      .single();
    if (error) {
      const err = new Error('Gagal mengupdate budget');
      err.statusCode = 500;
      throw err;
    }
    return { ...data, created: false };
  }

  const { data, error } = await supabaseAdmin
    .from('budgets')
    .insert({
      user_id:           userId,
      category_id:       categoryId,
      limit_amount:      Math.round(amount),
      period_month:      bulan,
      period_year:       tahun,
      threshold_percent: threshold_percent ?? 80,
      recurring:         recurring         ?? false,
    })
    .select(SELECT_COLS)
    .single();

  if (error) {
    const err = new Error('Gagal membuat budget');
    err.statusCode = 500;
    throw err;
  }
  return { ...data, created: true };
};

const remove = async (userId, id) => {
  const { data: existing } = await supabaseAdmin
    .from('budgets')
    .select('id')
    .eq('id', id)
    .eq('user_id', userId)
    .single();

  if (!existing) {
    const err = new Error('Budget tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }

  const { error } = await supabaseAdmin
    .from('budgets')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) {
    const err = new Error('Gagal menghapus budget');
    err.statusCode = 500;
    throw err;
  }
  return true;
};

module.exports = { list, upsert, remove };
