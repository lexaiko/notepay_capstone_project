const express       = require('express');
const router        = express.Router();

const userController  = require('../controllers/user.controller');
const authMiddleware  = require('../middlewares/auth.middleware');
const validate        = require('../middlewares/validate.middleware');
const { uploadAvatar }= require('../middlewares/upload.middleware');
const {
  updateProfileSchema,
  changePasswordSchema,
  deleteAccountSchema,
} = require('../validators/user.validator');

router.use(authMiddleware);

router.get('/profile', userController.getProfile);

router.put('/profile',
  validate(updateProfileSchema),
  userController.updateProfile
);

router.post('/avatar',
  uploadAvatar.single('avatar'),
  userController.uploadAvatar
);

router.put('/change-password',
  validate(changePasswordSchema),
  userController.changePassword
);

router.delete('/account',
  validate(deleteAccountSchema),
  userController.deleteAccount
);

module.exports = router;