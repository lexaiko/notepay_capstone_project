const authService = require('../services/auth.service');
const { successResponse, errorResponse } = require('../utils/response');

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const result = await authService.register({ name, email, password });

    return successResponse(res, {
      statusCode: 201,
      message: 'Registrasi berhasil',
      data: result,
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


const login = async (req, res, next) => {
  try {
    const { email, password, remember_me, device_name } = req.body;
    const result = await authService.login({ email, password, remember_me, device_name });

    return successResponse(res, {
      message: 'Login berhasil',
      data: result,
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


const logout = async (req, res, next) => {
  try {
    const { logout_all_devices } = req.body;
    const refreshToken = req.body.refresh_token || null;

    await authService.logout({
      userId: req.user.id,
      refreshToken,
      logoutAllDevices: logout_all_devices || false,
    });

    return successResponse(res, {
      message: 'Logout berhasil',
      data: null,
    });
  } catch (err) {
    next(err);
  }
};


const refreshToken = async (req, res, next) => {
  try {
    const { refresh_token } = req.body;
    const result = await authService.refreshAccessToken({ refresh_token });

    return successResponse(res, {
      message: 'Token berhasil diperbarui',
      data: result,
    });
  } catch (err) {
    if (err.statusCode) {
      return errorResponse(res, {
        code: err.statusCode,
        message: err.message,
      });
    }
    next(err);
  }
};


const verifyToken = async (req, res, next) => {
  try {
    const result = await authService.verifyToken(req.user.id, req.user.email);

    return successResponse(res, {
      message: 'Token valid',
      data: result,
    });
  } catch (err) {
    if (err.statusCode) {
      return errorResponse(res, {
        code: err.statusCode,
        message: err.message,
        details: { is_valid: false },
      });
    }
    next(err);
  }
};

module.exports = { register, login, logout, refreshToken, verifyToken };
