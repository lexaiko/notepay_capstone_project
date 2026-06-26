const express    = require('express');
const router     = express.Router();

const authController  = require('../controllers/auth.controller');
const authMiddleware  = require('../middlewares/auth.middleware');
const validate        = require('../middlewares/validate.middleware');
const {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
} = require('../validators/auth.validator');

router.post('/register',
  validate(registerSchema),
  authController.register
);

router.post('/login',
  validate(loginSchema),
  authController.login
);

router.post('/logout',
  authMiddleware,
  authController.logout
);

router.post('/refresh-token',
  validate(refreshTokenSchema),
  authController.refreshToken
);

router.get('/verify-token',
  authMiddleware,
  authController.verifyToken
);

router.post('/forgot-password',
  validate(forgotPasswordSchema),
  (req, res) => {
    res.json({
      status:  'success',
      message: 'Jika email terdaftar, link reset telah dikirim',
      data:    null,
    });
  }
);

module.exports = router;
