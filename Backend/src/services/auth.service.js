const bcrypt       = require('bcryptjs');
const { supabaseAdmin } = require('../config/supabase');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  getRefreshTokenExpiry,
} = require('../utils/tokenHelper');

/**
 * Register user baru
 */
const register = async ({ name, email, password }) => {
  // 1. Cek apakah email sudah terdaftar
  const { data: existingUser } = await supabaseAdmin
    .from('users')
    .select('id')
    .eq('email', email)
    .single();

  if (existingUser) {
    const err = new Error('Email sudah digunakan');
    err.statusCode = 409;
    err.details = { field: 'email' };
    throw err;
  }

  const salt          = await bcrypt.genSalt(12);
  const password_hash = await bcrypt.hash(password, salt);

  const { data: newUser, error } = await supabaseAdmin
    .from('users')
    .insert({ name, email, password_hash })
    .select('id, name, email, avatar_url, created_at')
    .single();

  if (error) {
    const err = new Error('Gagal membuat akun');
    err.statusCode = 500;
    throw err;
  }

  const tokenPayload = { id: newUser.id, email: newUser.email, name: newUser.name };
  const access_token  = generateAccessToken(tokenPayload);
  const refresh_token = generateRefreshToken(tokenPayload, false);

  await supabaseAdmin.from('refresh_tokens').insert({
    user_id:    newUser.id,
    token:      refresh_token,
    expires_at: getRefreshTokenExpiry(false),
  });

  return {
    user: newUser,
    token: {
      access_token,
      refresh_token,
      token_type: 'Bearer',
      expires_in: 3600,
    },
  };
};


const login = async ({ email, password, remember_me = false, device_name = null }) => {
  const { data: user } = await supabaseAdmin
    .from('users')
    .select('id, name, email, password_hash, avatar_url, created_at')
    .eq('email', email)
    .single();

  if (!user) {
    const err = new Error('Email atau password salah');
    err.statusCode = 401;
    throw err;
  }

  const isPasswordValid = await bcrypt.compare(password, user.password_hash);
  if (!isPasswordValid) {
    const err = new Error('Email atau password salah');
    err.statusCode = 401;
    throw err;
  }

  const tokenPayload = { id: user.id, email: user.email, name: user.name };
  const access_token  = generateAccessToken(tokenPayload);
  const refresh_token = generateRefreshToken(tokenPayload, remember_me);

  await supabaseAdmin.from('refresh_tokens').insert({
    user_id:     user.id,
    token:       refresh_token,
    device_name: device_name || null,
    expires_at:  getRefreshTokenExpiry(remember_me),
  });

  const { password_hash, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    token: {
      access_token,
      refresh_token,
      token_type: 'Bearer',
      expires_in: 3600,
    },
  };
};

const logout = async ({ userId, refreshToken, logoutAllDevices = false }) => {
  if (logoutAllDevices) {
    await supabaseAdmin
      .from('refresh_tokens')
      .delete()
      .eq('user_id', userId);
  } else {
    await supabaseAdmin
      .from('refresh_tokens')
      .delete()
      .eq('user_id', userId)
      .eq('token', refreshToken);
  }

  return true;
};

const refreshAccessToken = async ({ refresh_token }) => {
  let decoded;
  try {
    decoded = verifyRefreshToken(refresh_token);
  } catch {
    const err = new Error('Refresh token tidak valid atau sudah kedaluwarsa');
    err.statusCode = 401;
    throw err;
  }

  const { data: storedToken } = await supabaseAdmin
    .from('refresh_tokens')
    .select('id, user_id, expires_at')
    .eq('token', refresh_token)
    .single();

  if (!storedToken) {
    const err = new Error('Refresh token tidak valid atau sudah kedaluwarsa');
    err.statusCode = 401;
    throw err;
  }

  if (new Date(storedToken.expires_at) < new Date()) {
    await supabaseAdmin.from('refresh_tokens').delete().eq('id', storedToken.id);
    const err = new Error('Refresh token sudah kedaluwarsa. Silakan login kembali.');
    err.statusCode = 401;
    throw err;
  }

  const { data: user } = await supabaseAdmin
    .from('users')
    .select('id, name, email')
    .eq('id', storedToken.user_id)
    .single();

  const tokenPayload     = { id: user.id, email: user.email, name: user.name };
  const new_access_token  = generateAccessToken(tokenPayload);
  const new_refresh_token = generateRefreshToken(tokenPayload, false);

  await supabaseAdmin.from('refresh_tokens').delete().eq('id', storedToken.id);
  await supabaseAdmin.from('refresh_tokens').insert({
    user_id:    user.id,
    token:      new_refresh_token,
    expires_at: getRefreshTokenExpiry(false),
  });

  return {
    token: {
      access_token:  new_access_token,
      refresh_token: new_refresh_token,
      token_type:    'Bearer',
      expires_in:    3600,
    },
  };
};

const verifyToken = async (userId, email) => {
  const { data: user } = await supabaseAdmin
    .from('users')
    .select('id, email')
    .eq('id', userId)
    .single();

  if (!user) {
    const err = new Error('User tidak ditemukan');
    err.statusCode = 401;
    throw err;
  }

  return {
    user_id:  userId,
    email:    email,
    is_valid: true,
  };
};

module.exports = { register, login, logout, refreshAccessToken, verifyToken };
