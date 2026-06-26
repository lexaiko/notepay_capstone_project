const express          = require('express');
const router           = express.Router();
const budgetController = require('../controllers/budget.controller');
const authMiddleware   = require('../middlewares/auth.middleware');
const validate         = require('../middlewares/validate.middleware');
const { createBudgetSchema } = require('../validators/budget.validator');

router.use(authMiddleware);

// GET    /budgets             — list budget + realisasi (?bulan=&tahun=)
router.get('/', budgetController.list);

// POST   /budgets             — set budget (create atau update jika kategori sudah ada)
router.post('/', validate(createBudgetSchema), budgetController.upsert);

// DELETE /budgets/:id         — hapus budget
router.delete('/:id', budgetController.remove);

module.exports = router;
