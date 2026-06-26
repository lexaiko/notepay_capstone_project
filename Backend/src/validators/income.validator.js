const Joi = require('joi');

const INCOME_CATEGORIES = [
  'Gaji Utama',
  'Freelance',
  'Investasi',
  'Bonus',
  'Usaha Sampingan',
  'Lainnya',
];

const createIncomeSchema = Joi.object({
  sumber: Joi.string().max(255).required().messages({
    'any.required': 'Sumber pendapatan wajib diisi',
    'string.max':   'Sumber maksimal 255 karakter',
  }),
  kategori: Joi.string().valid(...INCOME_CATEGORIES).required().messages({
    'any.required': 'Kategori wajib diisi',
    'any.only':     `Kategori harus salah satu dari: ${INCOME_CATEGORIES.join(', ')}`,
  }),
  jumlah: Joi.number().min(1).required().messages({
    'any.required': 'Jumlah pendapatan wajib diisi',
    'number.min':   'Jumlah pendapatan harus lebih dari 0',
  }),
  // Bisa kirim tanggal full date "2026-05-01" atau bulan+tahun terpisah
  tanggal: Joi.date().iso().optional(),
  bulan:   Joi.number().integer().min(1).max(12).optional(),
  tahun:   Joi.number().integer().min(2000).max(2100).optional(),
})
  .or('tanggal', 'bulan')   // minimal salah satu
  .messages({ 'object.missing': 'Wajib isi tanggal atau bulan+tahun' });

const updateIncomeSchema = Joi.object({
  sumber:   Joi.string().max(255).optional(),
  kategori: Joi.string().valid(...INCOME_CATEGORIES).optional(),
  jumlah:   Joi.number().min(1).optional(),
  tanggal:  Joi.date().iso().optional(),
  bulan:    Joi.number().integer().min(1).max(12).optional(),
  tahun:    Joi.number().integer().min(2000).max(2100).optional(),
}).min(1).messages({
  'object.min': 'Minimal satu field harus diisi untuk update',
});

module.exports = { createIncomeSchema, updateIncomeSchema, INCOME_CATEGORIES };
