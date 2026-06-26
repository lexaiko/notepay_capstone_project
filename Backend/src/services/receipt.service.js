const { supabaseAdmin } = require('../config/supabase');

const BUCKET = process.env.STORAGE_BUCKET || 'receipts';

const upload = async (userId, file) => {
  const ext      = file.originalname.split('.').pop();
  const fileName = `${userId}_${Date.now()}.${ext}`;
  const filePath = `receipts/${fileName}`;

  const { error: uploadError } = await supabaseAdmin
    .storage
    .from(BUCKET)
    .upload(filePath, file.buffer, { contentType: file.mimetype, upsert: false });

  if (uploadError) {
    const err = new Error('Gagal mengupload foto struk');
    err.statusCode = 500;
    throw err;
  }

  const { data: { publicUrl } } = supabaseAdmin
    .storage
    .from(BUCKET)
    .getPublicUrl(filePath);

  // Schema Supabase: receipts(id, user_id, category_id, title, image_url, receipt_date, notes, ocr_status)
  const { data: receipt, error } = await supabaseAdmin
    .from('receipts')
    .insert({
      user_id:    userId,
      image_url:  publicUrl,
      ocr_status: 'pending',
    })
    .select('id, image_url, ocr_status, created_at')
    .single();

  if (error) {
    const err = new Error('Gagal menyimpan data struk');
    err.statusCode = 500;
    throw err;
  }

  // Simpan path di memory response (tidak di DB) untuk keperluan delete
  return { ...receipt, _file_path: filePath };
};

const list = async (userId, { page = 1, limit = 20 } = {}) => {
  const from = (page - 1) * limit;
  const to   = from + limit - 1;

  const { data, error, count } = await supabaseAdmin
    .from('receipts')
    .select('id, image_url, ocr_status, receipt_date, notes, created_at', { count: 'exact' })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) {
    const err = new Error('Gagal mengambil daftar struk');
    err.statusCode = 500;
    throw err;
  }

  return {
    receipts: (data || []).map((r) => ({ ...r, status: r.ocr_status })),
    meta:     { total: count, page, limit, total_pages: Math.ceil(count / limit) },
  };
};

const get = async (userId, receiptId) => {
  const { data: receipt, error } = await supabaseAdmin
    .from('receipts')
    .select(`
      id, image_url, ocr_status, receipt_date, notes, created_at, updated_at,
      ocr_results(id, merchant, transaction_date, total_amount, items, suggested_category, confidence, status)
    `)
    .eq('id', receiptId)
    .eq('user_id', userId)
    .single();

  if (error || !receipt) {
    const err = new Error('Struk tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }

  return { ...receipt, status: receipt.ocr_status };
};

const remove = async (userId, receiptId) => {
  const receipt = await get(userId, receiptId);

  // Ekstrak path dari public URL untuk delete storage
  try {
    const url      = new URL(receipt.image_url);
    const pathPart = url.pathname.split(`/object/public/${BUCKET}/`)[1];
    if (pathPart) {
      await supabaseAdmin.storage.from(BUCKET).remove([pathPart]);
    }
  } catch {
    // Jika gagal hapus storage, tetap lanjut hapus record
  }

  const { error } = await supabaseAdmin
    .from('receipts')
    .delete()
    .eq('id', receiptId)
    .eq('user_id', userId);

  if (error) {
    const err = new Error('Gagal menghapus struk');
    err.statusCode = 500;
    throw err;
  }

  return true;
};

module.exports = { upload, list, get, remove };
