const transactionService = require('../services/transaction.service');
const { successResponse, errorResponse } = require('../utils/response');

const list = async (req, res, next) => {
  try {
    const { bulan, tahun, category, page, limit } = req.query;
    const { transactions, meta } = await transactionService.list(req.user.id, {
      bulan:    bulan    ? parseInt(bulan)    : undefined,
      tahun:    tahun    ? parseInt(tahun)    : undefined,
      category: category || undefined,
      page:     page     ? parseInt(page)     : 1,
      limit:    limit    ? parseInt(limit)    : 20,
    });
    return successResponse(res, {
      message: 'Daftar transaksi berhasil diambil',
      data: transactions,
      meta,
    });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const transaction = await transactionService.create(req.user.id, req.body);
    return successResponse(res, {
      statusCode: 201,
      message:    'Transaksi berhasil disimpan',
      data:       transaction,
    });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

const get = async (req, res, next) => {
  try {
    const transaction = await transactionService.get(req.user.id, req.params.id);
    return successResponse(res, { message: 'Detail transaksi berhasil diambil', data: transaction });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const transaction = await transactionService.update(req.user.id, req.params.id, req.body);
    return successResponse(res, { message: 'Transaksi berhasil diupdate', data: transaction });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await transactionService.remove(req.user.id, req.params.id);
    return successResponse(res, { message: 'Transaksi berhasil dihapus', data: null });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

module.exports = { list, create, get, update, remove };
