const bcrypt            = require('bcryptjs');
const { supabaseAdmin } = require('../config/supabase');

/**
 * Get profile user
 */
const getProfile = async (userId) => {
  const { data: user, error } = await supabaseAdmin
    .from('users')
    .select('id, name, email, avatar_url, created_at, updated_at')
    .eq('id', userId)
    .single();

  if (error || !user) {
    const err = new Error('User tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }

  return user;
};

/**
 * Update profile user (name dan/atau email)
 */
const updateProfile = async (userId, { name, email }) => {
  // Kalau update email, cek dulu apakah email sudah dipakai user lain
  if (email) {
    const { data: existing } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('email', email)
      .neq('id', userId)
      .single();

    if (existing) {
      const err = new Error('Email sudah digunakan akun lain');
      err.statusCode = 409;
      err.details = { field: 'email' };
      throw err;
    }
  }

  // Buat object update hanya field yang dikirim
  const updates = {};
  if (name)  updates.name  = name;
  if (email) updates.email = email;

  if (Object.keys(updates).length === 0) {
    const err = new Error('Tidak ada data yang diperbarui');
    err.statusCode = 400;
    throw err;
  }

  const { data: updatedUser, error } = await supabaseAdmin
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select('id, name, email, avatar_url, updated_at')
    .single();

  if (error) {
    const err = new Error('Gagal memperbarui profil');
    err.statusCode = 500;
    throw err;
  }

  return updatedUser;
};

/**
 * Upload avatar user
 */
const uploadAvatar = async (userId, file) => {
  // Upload file ke Supabase Storage
  const fileExt  = file.originalname.split('.').pop();
  const fileName = `${userId}_${Date.now()}.${fileExt}`;
  const filePath = `avatars/${fileName}`;

  const { error: uploadError } = await supabaseAdmin
  .storage
  .from(process.env.STORAGE_BUCKET || 'receipts')
  .upload(filePath, file.buffer, {
    contentType: file.mimetype,
    upsert: true,
  });

if (uploadError) {
  console.error('Upload error:', uploadError); // tambah ini
  const err = new Error('Gagal mengupload avatar');
  err.statusCode = 500;
  throw err;
}

  // Ambil public URL
  const { data: { publicUrl } } = supabaseAdmin
    .storage
    .from(process.env.STORAGE_BUCKET || 'receipts')
    .getPublicUrl(filePath);

  // Simpan URL ke tabel users
  const { data: updatedUser, error } = await supabaseAdmin
    .from('users')
    .update({ avatar_url: publicUrl })
    .eq('id', userId)
    .select('id, name, email, avatar_url, updated_at')
    .single();

  if (error) {
    const err = new Error('Gagal menyimpan avatar');
    err.statusCode = 500;
    throw err;
  }

  return { avatar_url: updatedUser.avatar_url };
};

/**
 * Ganti password user
 */
const changePassword = async (userId, { current_password, password }) => {
  // 1. Ambil password_hash user
  const { data: user } = await supabaseAdmin
    .from('users')
    .select('id, password_hash')
    .eq('id', userId)
    .single();

  if (!user) {
    const err = new Error('User tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }

  // 2. Verifikasi password saat ini
  const isValid = await bcrypt.compare(current_password, user.password_hash);
  if (!isValid) {
    const err = new Error('Password saat ini tidak cocok');
    err.statusCode = 401;
    throw err;
  }

  // 3. Hash password baru
  const salt          = await bcrypt.genSalt(12);
  const password_hash = await bcrypt.hash(password, salt);

  // 4. Update password
  const { error } = await supabaseAdmin
    .from('users')
    .update({ password_hash })
    .eq('id', userId);

  if (error) {
    const err = new Error('Gagal mengubah password');
    err.statusCode = 500;
    throw err;
  }

  // 5. Hapus semua refresh token (paksa login ulang di semua device)
  await supabaseAdmin
    .from('refresh_tokens')
    .delete()
    .eq('user_id', userId);

  return true;
};

/**
 * Hapus akun user
 */
const deleteAccount = async (userId, { password }) => {
  // 1. Ambil password_hash user
  const { data: user } = await supabaseAdmin
    .from('users')
    .select('id, password_hash')
    .eq('id', userId)
    .single();

  if (!user) {
    const err = new Error('User tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }

  // 2. Verifikasi password sebelum hapus
  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) {
    const err = new Error('Password tidak cocok');
    err.statusCode = 401;
    throw err;
  }

  // 3. Hapus user (cascade akan hapus semua data terkait)
  const { error } = await supabaseAdmin
    .from('users')
    .delete()
    .eq('id', userId);

  if (error) {
    const err = new Error('Gagal menghapus akun');
    err.statusCode = 500;
    throw err;
  }

  return true;
};

module.exports = {
  getProfile,
  updateProfile,
  uploadAvatar,
  changePassword,
  deleteAccount,
};