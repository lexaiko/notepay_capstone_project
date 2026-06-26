const Joi = require('joi');

// Nama kategori dikirim sebagai string, backend akan lookup category_id
const createBudgetSchema = Joi.object({
  category:          Joi.string().required().messages({ 'any.required': 'Kategori wajib diisi' }),
  amount:            Joi.number().min(1).required().messages({
    'any.required': 'Jumlah budget wajib diisi',
    'number.min':   'Jumlah budget harus lebih dari 0',
  }),
  bulan:             Joi.number().integer().min(1).max(12).required().messages({ 'any.required': 'Bulan wajib diisi' }),
  tahun:             Joi.number().integer().min(2000).max(2100).required().messages({ 'any.required': 'Tahun wajib diisi' }),
  threshold_percent: Joi.number().integer().min(1).max(100).optional().default(80),
  recurring:         Joi.boolean().optional().default(false),
});

const updateBudgetSchema = Joi.object({
  amount: Joi.number().min(1).required().messages({
    'any.required': 'Jumlah budget wajib diisi',
    'number.min':   'Jumlah budget harus lebih dari 0',
  }),
});

module.exports = { createBudgetSchema, updateBudgetSchema };
