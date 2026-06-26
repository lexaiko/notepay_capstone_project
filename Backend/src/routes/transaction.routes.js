const express               = require('express');
const router                = express.Router();
const transactionController = require('../controllers/transaction.controller');
const authMiddleware        = require('../middlewares/auth.middleware');
const validate              = require('../middlewares/validate.middleware');
const {
  createTransactionSchema,
  updateTransactionSchema,
} = require('../validators/transaction.validator');

router.use(authMiddleware);

// GET    /transactions              — list (filter: ?bulan=&tahun=&category=&page=&limit=)
router.get('/', transactionController.list);

// POST   /transactions              — buat transaksi (manual atau dari hasil OCR)
router.post('/', validate(createTransactionSchema), transactionController.create);

// GET    /transactions/:id          — detail
router.get('/:id', transactionController.get);

// PUT    /transactions/:id          — update (koreksi dari user)
router.put('/:id', validate(updateTransactionSchema), transactionController.update);

// DELETE /transactions/:id          — hapus
router.delete('/:id', transactionController.remove);

module.exports = router;
