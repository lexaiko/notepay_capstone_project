const { supabaseAdmin } = require('../config/supabase');

const _monthRange = (bulan, tahun) => {
  const lastDay = new Date(tahun, bulan, 0).getDate(); // getDate() = local, aman dari timezone shift
  return {
    start: `${tahun}-${String(bulan).padStart(2, '0')}-01`,
    end:   `${tahun}-${String(bulan).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`,
  };
};

/**
 * Hitung spending per kategori dari transactions + categories join
 */
const _getSpendingByCategory = async (userId, start, end) => {
  const { data } = await supabaseAdmin
    .from('transactions')
    .select('amount, categories(name)')
    .eq('user_id', userId)
    .gte('transaction_date', start)
    .lte('transaction_date', end);

  const map = {};
  (data || []).forEach((tx) => {
    const name = tx.categories?.name ?? 'Lain-lain';
    map[name]  = (map[name] || 0) + Number(tx.amount);
  });
  return map;
};

const getSummary = async (userId, bulan, tahun) => {
  const { start, end } = _monthRange(bulan, tahun);

  const [
    { data: transactions },
    { data: incomes },
    { data: budgets },
    spending,
  ] = await Promise.all([
    supabaseAdmin.from('transactions').select('amount').eq('user_id', userId).gte('transaction_date', start).lte('transaction_date', end),
    supabaseAdmin.from('incomes').select('amount').eq('user_id', userId).gte('income_date', start).lte('income_date', end),
    supabaseAdmin.from('budgets').select('limit_amount, threshold_percent, categories(id, name)').eq('user_id', userId).eq('period_month', bulan).eq('period_year', tahun),
    _getSpendingByCategory(userId, start, end),
  ]);

  const totalPengeluaran = (transactions || []).reduce((s, t) => s + Number(t.amount), 0);
  const totalPemasukan   = (incomes      || []).reduce((s, i) => s + Number(i.amount), 0);
  const totalBudget      = (budgets      || []).reduce((s, b) => s + Number(b.limit_amount), 0);

  const budgetUsage = (budgets || []).map((b) => {
    const name  = b.categories?.name ?? '—';
    const spent = Math.round(spending[name] || 0);
    const bgt   = Number(b.limit_amount);
    return {
      category:  name,
      budget:    bgt,
      spent,
      remaining: Math.round(bgt - spent),
      percent:   bgt > 0 ? Math.round((spent / bgt) * 100) : 0,
    };
  });

  return {
    bulan,
    tahun,
    total_pengeluaran: Math.round(totalPengeluaran),
    total_pemasukan:   Math.round(totalPemasukan),
    total_budget:      Math.round(totalBudget),
    saldo:             Math.round(totalPemasukan - totalPengeluaran),
    jumlah_transaksi:  (transactions || []).length,
    budget_usage:      budgetUsage,
  };
};

const getByCategory = async (userId, bulan, tahun) => {
  const { start, end } = _monthRange(bulan, tahun);
  const spending = await _getSpendingByCategory(userId, start, end);

  const total = Object.values(spending).reduce((s, v) => s + v, 0);
  const breakdown = Object.entries(spending)
    .map(([category, amount]) => ({
      category,
      amount:  Math.round(amount),
      percent: total > 0 ? Math.round((amount / total) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return { bulan, tahun, total_pengeluaran: Math.round(total), breakdown };
};

const getTrend = async (userId, months = 6) => {
  const result = [];
  const now    = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const d     = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const bulan = d.getMonth() + 1;
    const tahun = d.getFullYear();
    const { start, end } = _monthRange(bulan, tahun);

    const [{ data: txs }, { data: incs }] = await Promise.all([
      supabaseAdmin.from('transactions').select('amount').eq('user_id', userId).gte('transaction_date', start).lte('transaction_date', end),
      supabaseAdmin.from('incomes').select('amount').eq('user_id', userId).gte('income_date', start).lte('income_date', end),
    ]);

    result.push({
      bulan,
      tahun,
      label:             `${String(bulan).padStart(2, '0')}/${tahun}`,
      total_pengeluaran: Math.round((txs  || []).reduce((s, t) => s + Number(t.amount), 0)),
      total_pemasukan:   Math.round((incs || []).reduce((s, i) => s + Number(i.amount), 0)),
    });
  }

  return result;
};

module.exports = { getSummary, getByCategory, getTrend };
