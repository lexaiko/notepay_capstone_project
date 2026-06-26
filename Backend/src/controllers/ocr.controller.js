const ocrService = require('../services/ocr.service');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * POST /ocr/:receiptId
 *
 * Frontend sudah memanggil HF Space AI API langsung.
 * Endpoint ini hanya MENYIMPAN hasil OCR ke tabel ocr_results.
 *
 * Body: { nama_toko, tanggal_waktu, tanggal_parsed, total_belanja, total_parsed,
 *         line_item, line_item_classified, kategori_summary }
 */
const saveResult = async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== 'object') {
      return errorResponse(res, { code: 422, message: 'Body OCR result wajib diisi' });
    }

    const result = await ocrService.saveOcrResult(req.user.id, req.params.receiptId, req.body);

    return successResponse(res, {
      message: 'Hasil OCR berhasil disimpan',
      data: result,
    });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

module.exports = { saveResult };
