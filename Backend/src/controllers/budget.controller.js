const budgetService = require('../services/budget.service');
const { successResponse, errorResponse } = require('../utils/response');

const list = async (req, res, next) => {
  try {
    const now   = new Date();
    const bulan = parseInt(req.query.bulan) || now.getMonth() + 1;
    const tahun = parseInt(req.query.tahun) || now.getFullYear();
    const data  = await budgetService.list(req.user.id, bulan, tahun);
    return successResponse(res, { message: 'Daftar budget berhasil diambil', data });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

const upsert = async (req, res, next) => {
  try {
    const result = await budgetService.upsert(req.user.id, req.body);
    const statusCode = result.created ? 201 : 200;
    const message    = result.created ? 'Budget berhasil dibuat' : 'Budget berhasil diupdate';
    const { created, ...data } = result;
    return successResponse(res, { statusCode, message, data });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await budgetService.remove(req.user.id, req.params.id);
    return successResponse(res, { message: 'Budget berhasil dihapus', data: null });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

module.exports = { list, upsert, remove };
