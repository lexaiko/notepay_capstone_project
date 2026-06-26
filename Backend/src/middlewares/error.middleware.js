const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err.message);

  let statusCode = err.statusCode || 500;
  let message    = err.message    || 'Terjadi kesalahan pada server';

  if (err.name === 'ValidationError') {
    statusCode = 422;
    message = 'Validasi gagal';
  }

  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token tidak valid';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token sudah kedaluwarsa';
  }

  return res.status(statusCode).json({
    status:  'error',
    code:    statusCode,
    message,
    details: process.env.NODE_ENV === 'development' ? err.stack : {},
  });
};

module.exports = errorHandler;
