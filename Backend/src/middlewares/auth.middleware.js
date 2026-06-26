const { verifyAccessToken } = require('../utils/tokenHelper');
const { errorResponse }    = require('../utils/response');

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, {
        code: 401,
        message: 'Akses ditolak. Token tidak ditemukan.',
      });
    }

    const token = authHeader.split(' ')[1];

    const decoded = verifyAccessToken(token);

    req.user = {
      id:    decoded.id,
      email: decoded.email,
      name:  decoded.name,
    };

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return errorResponse(res, {
        code: 401,
        message: 'Token sudah kedaluwarsa. Silakan refresh token.',
      });
    }
    return errorResponse(res, {
      code: 401,
      message: 'Token tidak valid.',
    });
  }
};

module.exports = authMiddleware;
