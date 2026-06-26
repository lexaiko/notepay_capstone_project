const dashboardService = require('../services/dashboard.service');
const { successResponse, errorResponse } = require('../utils/response');

const _currentMonthYear = () => {
  const now = new Date();
  return { bulan: now.getMonth() + 1, tahun: now.getFullYear() };
};

const getSummary = async (req, res, next) => {
  try {
    const now   = _currentMonthYear();
    const bulan = parseInt(req.query.bulan) || now.bulan;
    const tahun = parseInt(req.query.tahun) || now.tahun;
    const data  = await dashboardService.getSummary(req.user.id, bulan, tahun);
    return successResponse(res, { message: 'Ringkasan berhasil diambil', data });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

const getByCategory = async (req, res, next) => {
  try {
    const now   = _currentMonthYear();
    const bulan = parseInt(req.query.bulan) || now.bulan;
    const tahun = parseInt(req.query.tahun) || now.tahun;
    const data  = await dashboardService.getByCategory(req.user.id, bulan, tahun);
    return successResponse(res, { message: 'Breakdown kategori berhasil diambil', data });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

const getTrend = async (req, res, next) => {
  try {
    const months = parseInt(req.query.months) || 6;
    const data   = await dashboardService.getTrend(req.user.id, Math.min(months, 12));
    return successResponse(res, { message: 'Tren pengeluaran berhasil diambil', data });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

module.exports = { getSummary, getByCategory, getTrend };
