const { supabaseAdmin } = require('../config/supabase');

/**
 * Simpan hasil OCR yang sudah diproses frontend (via HF Space langsung).
 * Frontend yang memanggil AI API, backend hanya menyimpan hasilnya.
 *
 * @param {string} userId    - ID user pemilik receipt
 * @param {string} receiptId - ID receipt di tabel receipts
 * @param {object} data      - Hasil OCR dari HF Space / AI API
 */
const saveOcrResult = async (userId, receiptId, data) => {
  // Pastikan receipt milik user ini
  const { data: receipt, error: fetchErr } = await supabaseAdmin
    .from('receipts')
    .select('id, user_id')
    .eq('id', receiptId)
    .eq('user_id', userId)
    .single();

  if (fetchErr || !receipt) {
    const err = new Error('Struk tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }

  // Ekstrak field dari data AI
  const merchant         = data.nama_toko      || null;
  const transactionDate  = _parseDate(data.tanggal_parsed);
  const totalAmount      = Math.round(Number(data.total_parsed) || 0);
  const items            = data.line_item_classified?.length
    ? data.line_item_classified
    : (data.line_item || []).map((text) => ({ text }));
  const suggestedCategory = _derivePrimaryCategory(data.kategori_summary);

  const ocrPayload = {
    merchant,
    transaction_date:   transactionDate,
    total_amount:       totalAmount,
    items,
    suggested_category: suggestedCategory,
    completed_at:       new Date().toISOString(),
  };

  // Cek apakah sudah ada record untuk receipt ini
  const { data: existing } = await supabaseAdmin
    .from('ocr_results')
    .select('id')
    .eq('receipt_id', receiptId)
    .maybeSingle();

  let ocrRow, ocrErr;

  if (existing) {
    // UPDATE record yang sudah ada
    ({ data: ocrRow, error: ocrErr } = await supabaseAdmin
      .from('ocr_results')
      .update(ocrPayload)
      .eq('receipt_id', receiptId)
      .select()
      .single());
  } else {
    // INSERT record baru
    ({ data: ocrRow, error: ocrErr } = await supabaseAdmin
      .from('ocr_results')
      .insert({ receipt_id: receiptId, ...ocrPayload })
      .select()
      .single());
  }

  if (ocrErr) {
    console.error('[OCR Save] Supabase error:', JSON.stringify(ocrErr));
    const err = new Error(`Gagal menyimpan hasil OCR: ${ocrErr.message ?? ocrErr.code ?? 'unknown'}`);
    err.statusCode = 500;
    throw err;
  }

  // Update ocr_status di receipts
  await supabaseAdmin
    .from('receipts')
    .update({ ocr_status: 'processed', receipt_date: transactionDate })
    .eq('id', receiptId);

  // Return dalam format OcrApiResult (kompatibel dengan frontend)
  return {
    receipt_id:            receiptId,
    nama_toko:             merchant,
    tanggal_waktu:         data.tanggal_waktu    || null,
    tanggal_parsed:        transactionDate,
    total_belanja:         data.total_belanja    || null,
    total_parsed:          totalAmount,
    line_item:             data.line_item        || [],
    line_item_classified:  items,
    kategori_summary:      data.kategori_summary || {},
  };
};

// ── Helpers ──────────────────────────────────────────────────────────────────

const _parseDate = (raw) => {
  if (!raw) return new Date().toISOString().split('T')[0];
  try {
    const d = new Date(raw);
    if (!isNaN(d)) return d.toISOString().split('T')[0];
  } catch {}
  const match = raw.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${match[1]}-${match[2]}-${match[3]}`;
  return new Date().toISOString().split('T')[0];
};

const _derivePrimaryCategory = (summary) => {
  if (!summary || typeof summary !== 'object') return null;
  const entries = Object.entries(summary);
  if (!entries.length) return null;
  return entries.reduce((a, b) => (b[1] > a[1] ? b : a))[0];
};

module.exports = { saveOcrResult };
