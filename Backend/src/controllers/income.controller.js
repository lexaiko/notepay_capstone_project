const incomeService = require('../services/income.service');
const { successResponse, errorResponse } = require('../utils/response');

const list = async (req, res, next) => {
  try {
    const { bulan, tahun } = req.query;
    const incomes = await incomeService.list(req.user.id, {
      bulan: bulan ? parseInt(bulan) : undefined,
      tahun: tahun ? parseInt(tahun) : undefined,
    });
    return successResponse(res, { message: 'Daftar pendapatan berhasil diambil', data: incomes });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const income = await incomeService.create(req.user.id, req.body);
    return successResponse(res, { statusCode: 201, message: 'Pendapatan berhasil ditambahkan', data: income });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const income = await incomeService.update(req.user.id, req.params.id, req.body);
    return successResponse(res, { message: 'Pendapatan berhasil diupdate', data: income });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await incomeService.remove(req.user.id, req.params.id);
    return successResponse(res, { message: 'Pendapatan berhasil dihapus', data: null });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

module.exports = { list, create, update, remove };
