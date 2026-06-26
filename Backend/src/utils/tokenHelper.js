const jwt  = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

/**
 * Generate access token (masa berlaku pendek: 1 jam)
 */
const generateAccessToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  });
};

/**
 * Generate refresh token (masa berlaku panjang: 7 atau 30 hari)
 */
const generateRefreshToken = (payload, rememberMe = false) => {
  const expiresIn = rememberMe ? '30d' : (process.env.JWT_REFRESH_EXPIRES_IN || '7d');
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn });
};

/**
 * Verify access token
 */
const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

/**
 * Verify refresh token
 */
const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};

/**
 * Hitung tanggal expired refresh token
 */
const getRefreshTokenExpiry = (rememberMe = false) => {
  const days = rememberMe ? 30 : 7;
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  getRefreshTokenExpiry,
};
