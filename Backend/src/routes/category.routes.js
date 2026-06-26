const express        = require('express');
const router         = express.Router();
const authMiddleware = require('../middlewares/auth.middleware');
const { supabaseAdmin } = require('../config/supabase');
const { successResponse, errorResponse } = require('../utils/response');

router.use(authMiddleware);

// GET /categories  — kategori pengeluaran (default + milik user)
router.get('/', async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('categories')
      .select('id, name, icon, color, is_default, display_order')
      .or(`user_id.is.null,user_id.eq.${req.user.id}`)
      .order('is_default', { ascending: false })
      .order('display_order', { ascending: true });

    if (error) throw error;
    return successResponse(res, {
      message: 'Daftar kategori pengeluaran berhasil diambil',
      data:    data || [],
    });
  } catch (err) {
    next(err);
  }
});

// GET /categories/income  — kategori sumber pendapatan
router.get('/income', async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('income_categories')
      .select('id, name, is_default, display_order')
      .or(`user_id.is.null,user_id.eq.${req.user.id}`)
      .order('is_default', { ascending: false })
      .order('display_order', { ascending: true });

    if (error) throw error;
    return successResponse(res, {
      message: 'Daftar kategori pendapatan berhasil diambil',
      data:    data || [],
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
