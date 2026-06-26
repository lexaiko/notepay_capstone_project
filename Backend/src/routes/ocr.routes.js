const express        = require('express');
const router         = express.Router();
const ocrController  = require('../controllers/ocr.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.use(authMiddleware);

// POST /ocr/:receiptId
// Frontend memanggil HF Space AI langsung, lalu POST hasil ke sini untuk disimpan
router.post('/:receiptId', ocrController.saveResult);

module.exports = router;
