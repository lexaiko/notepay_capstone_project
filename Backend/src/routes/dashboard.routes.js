const express             = require('express');
const router              = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const authMiddleware      = require('../middlewares/auth.middleware');

router.use(authMiddleware);

// GET /dashboard/summary      — ringkasan bulan ini (?bulan=&tahun=)
router.get('/summary',     dashboardController.getSummary);

// GET /dashboard/by-category  — breakdown per kategori (?bulan=&tahun=)
router.get('/by-category', dashboardController.getByCategory);

// GET /dashboard/trend        — tren N bulan terakhir (?months=6)
router.get('/trend',       dashboardController.getTrend);

module.exports = router;
