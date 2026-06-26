const receiptService = require('../services/receipt.service');
const { successResponse, errorResponse } = require('../utils/response');

const upload = async (req, res, next) => {
  try {
    if (!req.file) {
      return errorResponse(res, { code: 422, message: 'File struk wajib diupload' });
    }
    const receipt = await receiptService.upload(req.user.id, req.file);
    return successResponse(res, { statusCode: 201, message: 'Struk berhasil diupload', data: receipt });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;
    const { receipts, meta } = await receiptService.list(req.user.id, { page, limit });
    return successResponse(res, { message: 'Daftar struk berhasil diambil', data: receipts, meta });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

const get = async (req, res, next) => {
  try {
    const receipt = await receiptService.get(req.user.id, req.params.id);
    return successResponse(res, { message: 'Detail struk berhasil diambil', data: receipt });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await receiptService.remove(req.user.id, req.params.id);
    return successResponse(res, { message: 'Struk berhasil dihapus', data: null });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

module.exports = { upload, list, get, remove };
