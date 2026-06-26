const { GoogleGenerativeAI } = require('@google/generative-ai');
const { supabaseAdmin }      = require('../config/supabase');

let genAI = null;

const _getGenAI = () => {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      const err = new Error('Gemini API key belum dikonfigurasi');
      err.statusCode = 503;
      throw err;
    }
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
};

/**
 * Simpan pesan ke tabel chats
 * Schema: chats(id, user_id, conversation_id, role, content, created_at)
 */
const _saveMessage = async (userId, conversationId, role, content) => {
  await supabaseAdmin
    .from('chats')
    .insert({ user_id: userId, conversation_id: conversationId, role, content });
};

/**
 * Ambil ringkasan keuangan user untuk konteks Gemini
 */
const _getUserSpendingContext = async (userId) => {
  const now   = new Date();
  const bulan = now.getMonth() + 1;
  const tahun = now.getFullYear();
  const start = `${tahun}-${String(bulan).padStart(2, '0')}-01`;
  const end   = new Date(tahun, bulan, 0).toISOString().split('T')[0];

  const [{ data: transactions }, { data: incomes }, { data: budgets }] = await Promise.all([
    supabaseAdmin
      .from('transactions')
      .select('store, transaction_date, amount, categories(name)')
      .eq('user_id', userId)
      .gte('transaction_date', start)
      .lte('transaction_date', end)
      .order('transaction_date', { ascending: false })
      .limit(20),
    supabaseAdmin
      .from('incomes')
      .select('amount')
      .eq('user_id', userId)
      .gte('income_date', start)
      .lte('income_date', end),
    supabaseAdmin
      .from('budgets')
      .select('limit_amount, categories(name)')
      .eq('user_id', userId)
      .eq('period_month', bulan)
      .eq('period_year',  tahun),
  ]);

  const totalPengeluaran = (transactions || []).reduce((s, t) => s + Number(t.amount), 0);
  const totalPemasukan   = (incomes      || []).reduce((s, i) => s + Number(i.amount), 0);

  const spendingByCategory = {};
  (transactions || []).forEach((tx) => {
    const name = tx.categories?.name ?? 'Lain-lain';
    spendingByCategory[name] = (spendingByCategory[name] || 0) + Number(tx.amount);
  });

  return {
    bulan, tahun,
    total_pengeluaran: Math.round(totalPengeluaran),
    total_pemasukan:   Math.round(totalPemasukan),
    saldo:             Math.round(totalPemasukan - totalPengeluaran),
    spending_by_category: Object.entries(spendingByCategory)
      .map(([kategori, total]) => ({ kategori, total: Math.round(total) }))
      .sort((a, b) => b.total - a.total),
    budgets: (budgets || []).map((b) => ({
      kategori: b.categories?.name ?? '—',
      budget:   Number(b.limit_amount),
      terpakai: Math.round(spendingByCategory[b.categories?.name] || 0),
    })),
    recent_transactions: (transactions || []).slice(0, 5).map((t) => ({
      toko:    t.store,
      total:   Number(t.amount),
      tanggal: t.transaction_date,
    })),
  };
};

const SYSTEM_PROMPT = `Kamu adalah asisten literasi keuangan NotePay yang membantu Gen Z Indonesia mengelola keuangan dengan bijak.

Panduan:
- Gunakan bahasa Indonesia yang santai dan ramah, cocok untuk anak muda
- Berikan saran yang konkret dan actionable berdasarkan data pengeluaran user
- Jika user tanya soal pengeluaran, selalu referensikan data aktual yang diberikan
- Fokus pada edukasi finansial: budgeting, menabung, investasi dasar
- Jangan pernah merekomendasikan produk finansial spesifik (saham, reksa dana tertentu)
- Jawab singkat dan padat (maks 3-4 paragraf)`;

const chat = async (userId, message, history = [], conversationId = null) => {
  const ai      = _getGenAI();
  const model   = ai.getGenerativeModel({ model: 'gemini-2.5-flash' });
  const context = await _getUserSpendingContext(userId);
  const convId  = conversationId || `${userId}_${new Date().toISOString().slice(0, 7)}`; // userId_YYYY-MM

  const contextText = `Data keuangan user bulan ${context.bulan}/${context.tahun}:
- Total pengeluaran: Rp ${context.total_pengeluaran.toLocaleString('id-ID')}
- Total pemasukan: Rp ${context.total_pemasukan.toLocaleString('id-ID')}
- Saldo: Rp ${context.saldo.toLocaleString('id-ID')}
- Pengeluaran per kategori: ${JSON.stringify(context.spending_by_category)}
- Budget yang diset: ${JSON.stringify(context.budgets)}
- Transaksi terakhir: ${JSON.stringify(context.recent_transactions)}`;

  const geminiHistory = [
    { role: 'user',  parts: [{ text: SYSTEM_PROMPT }] },
    { role: 'model', parts: [{ text: 'Siap! Aku akan bantu kamu kelola keuangan dengan lebih baik.' }] },
    { role: 'user',  parts: [{ text: contextText }] },
    { role: 'model', parts: [{ text: 'Oke, aku sudah punya data keuangan kamu. Ada yang bisa aku bantu?' }] },
    ...history.map((h) => ({
      role:  h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.content }],
    })),
  ];

  const chatSession = model.startChat({ history: geminiHistory });
  const result      = await chatSession.sendMessage(message);
  const reply       = result.response.text();

  // Simpan percakapan ke DB
  await Promise.allSettled([
    _saveMessage(userId, convId, 'user',      message),
    _saveMessage(userId, convId, 'assistant', reply),
  ]);

  return {
    reply,
    conversation_id: convId,
    context_used: { bulan: context.bulan, tahun: context.tahun },
  };
};

module.exports = { chat };
