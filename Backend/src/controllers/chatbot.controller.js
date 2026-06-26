const chatbotService = require('../services/chatbot.service');
const { successResponse, errorResponse } = require('../utils/response');

const sendMessage = async (req, res, next) => {
  try {
    const { message, history, conversation_id } = req.body;

    if (!message || typeof message !== 'string' || message.trim() === '') {
      return errorResponse(res, { code: 422, message: 'Pesan tidak boleh kosong' });
    }
    if (message.length > 1000) {
      return errorResponse(res, { code: 422, message: 'Pesan terlalu panjang (maks 1000 karakter)' });
    }

    const result = await chatbotService.chat(
      req.user.id,
      message.trim(),
      history || [],
      conversation_id || null,
    );

    return successResponse(res, { message: 'Pesan berhasil diproses', data: result });
  } catch (err) {
    if (err.statusCode) return errorResponse(res, { code: err.statusCode, message: err.message });
    next(err);
  }
};

module.exports = { sendMessage };
