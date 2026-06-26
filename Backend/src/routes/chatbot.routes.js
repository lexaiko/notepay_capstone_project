const express           = require('express');
const router            = express.Router();
const chatbotController = require('../controllers/chatbot.controller');
const authMiddleware    = require('../middlewares/auth.middleware');

router.use(authMiddleware);

// POST /chatbot/message  — kirim pesan, terima balasan dari Gemini
router.post('/message', chatbotController.sendMessage);

module.exports = router;
