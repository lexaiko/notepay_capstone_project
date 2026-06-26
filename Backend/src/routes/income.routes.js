const express          = require('express');
const router           = express.Router();
const incomeController = require('../controllers/income.controller');
const authMiddleware   = require('../middlewares/auth.middleware');
const validate         = require('../middlewares/validate.middleware');
const { createIncomeSchema, updateIncomeSchema } = require('../validators/income.validator');

router.use(authMiddleware);

// GET    /incomes             — list (filter: ?bulan=&tahun=)
router.get('/', incomeController.list);

// POST   /incomes             — tambah pendapatan
router.post('/', validate(createIncomeSchema), incomeController.create);

// PUT    /incomes/:id         — update
router.put('/:id', validate(updateIncomeSchema), incomeController.update);

// DELETE /incomes/:id         — hapus
router.delete('/:id', incomeController.remove);

module.exports = router;
