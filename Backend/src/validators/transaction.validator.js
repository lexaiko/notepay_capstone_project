const Joi = require('joi');

// Kategori resmi dari AI model (sumber kebenaran)
const EXPENSE_CATEGORIES = [
  'Makanan & Minuman',
  'Kebersihan & Perawatan',
  'Rumah Tangga',
  'Kesehatan & Farmasi',
  'Elektronik & Pulsa',
  'Pakaian & Aksesori',
  'Lain-lain',
];

const createTransactionSchema = Joi.object({
  receipt_id: Joi.string().uuid().optional(),
  nama_toko:  Joi.string().max(255).optional().allow('', null),
  tanggal:    Joi.date().iso().required().messages({
    'any.required': 'Tanggal transaksi wajib diisi',
    'date.base':    'Format tanggal tidak valid (gunakan ISO 8601)',
  }),
  total: Joi.number().min(0).required().messages({
    'any.required': 'Total belanja wajib diisi',
    'number.min':   'Total belanja tidak boleh negatif',
  }),
  // Frontend lama bisa kirim string[] atau [{text, category, confidence}]
  items: Joi.array().items(
    Joi.alternatives().try(
      Joi.string(),
      Joi.object({
        text:       Joi.string().required(),
        category:   Joi.string().optional(),
        confidence: Joi.number().min(0).max(1).optional(),
      })
    )
  ).optional().default([]),
  // Frontend bisa kirim kategori tunggal (string) — akan dikonversi ke summary
  kategori: Joi.string().optional().allow('', null),
  kategori_summary: Joi.object().pattern(Joi.string(), Joi.number()).optional().default({}),
  notes: Joi.string().max(500).optional().allow('', null),
});

const updateTransactionSchema = Joi.object({
  nama_toko:        Joi.string().max(255).optional().allow('', null),
  tanggal:          Joi.date().iso().optional(),
  total:            Joi.number().min(0).optional(),
  items:            Joi.array().items(
    Joi.alternatives().try(
      Joi.string(),
      Joi.object({
        text:       Joi.string().required(),
        category:   Joi.string().optional(),
        confidence: Joi.number().min(0).max(1).optional(),
      })
    )
  ).optional(),
  kategori:         Joi.string().optional().allow('', null),
  kategori_summary: Joi.object().pattern(Joi.string(), Joi.number()).optional(),
  notes:            Joi.string().max(500).optional().allow('', null),
}).min(1).messages({
  'object.min': 'Minimal satu field harus diisi untuk update',
});

module.exports = { createTransactionSchema, updateTransactionSchema, EXPENSE_CATEGORIES };
