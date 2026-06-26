const express           = require('express');
const router            = express.Router();
const receiptController = require('../controllers/receipt.controller');
const authMiddleware    = require('../middlewares/auth.middleware');
const { uploadReceipt } = require('../middlewares/upload.middleware');

router.use(authMiddleware);

// POST   /receipts        — upload foto struk
router.post('/', uploadReceipt.single('file'), receiptController.upload);

// GET    /receipts        — list semua struk user
router.get('/', receiptController.list);

// GET    /receipts/:id    — detail struk
router.get('/:id', receiptController.get);

// DELETE /receipts/:id    — hapus struk
router.delete('/:id', receiptController.remove);

module.exports = router;
