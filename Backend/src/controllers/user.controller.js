const userService = require('../services/user.service');
const { successResponse, errorResponse } = require('../utils/response');

const getProfile = async (req, res, next) => {
  try {
    const user = await userService.getProfile(req.user.id);
    return successResponse(res, {
      message: 'Profil berhasil diambil',
      data: user,
    });
  } catch (err) {
    if (err.statusCode) {
      return errorResponse(res, { code: err.statusCode, message: err.message });
    }
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const updatedUser = await userService.updateProfile(req.user.id, { name, email });
    return successResponse(res, {
      message: 'Profil berhasil diperbarui',
      data: updatedUser,
    });
  } catch (err) {
    if (err.statusCode) {
      return errorResponse(res, {
        code: err.statusCode,
        message: err.message,
        details: err.details || {},
      });
    }
    next(err);
  }
};

const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return errorResponse(res, {
        code: 422,
        message: 'File avatar wajib diupload',
        details: { avatar: ['File tidak ditemukan'] },
      });
    }

    const result = await userService.uploadAvatar(req.user.id, req.file);
    return successResponse(res, {
      message: 'Avatar berhasil diupload',
      data: result,
    });
  } catch (err) {
    if (err.statusCode) {
      return errorResponse(res, { code: err.statusCode, message: err.message });
    }
    next(err);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { current_password, password, password_confirmation } = req.body;
    await userService.changePassword(req.user.id, { current_password, password });
    return successResponse(res, {
      message: 'Password berhasil diubah. Silakan login kembali.',
      data: null,
    });
  } catch (err) {
    if (err.statusCode) {
      return errorResponse(res, { code: err.statusCode, message: err.message });
    }
    next(err);
  }
};


const deleteAccount = async (req, res, next) => {
  try {
    const { password } = req.body;
    await userService.deleteAccount(req.user.id, { password });
    return successResponse(res, {
      message: 'Akun berhasil dihapus',
      data: null,
    });
  } catch (err) {
    if (err.statusCode) {
      return errorResponse(res, { code: err.statusCode, message: err.message });
    }
    next(err);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadAvatar,
  changePassword,
  deleteAccount,
};