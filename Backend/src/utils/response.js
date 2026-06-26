/**
 * Format response sukses
 */
const successResponse = (res, { message = 'Berhasil', data = null, meta = null, statusCode = 200 }) => {
  const response = { status: 'success', message };
  if (data !== null) response.data = data;
  if (meta !== null) response.meta = meta;
  return res.status(statusCode).json(response);
};

/**
 * Format response error
 */
const errorResponse = (res, { message = 'Terjadi kesalahan', code = 500, details = {} }) => {
  return res.status(code).json({
    status: 'error',
    code,
    message,
    details,
  });
};

module.exports = { successResponse, errorResponse };
