const env = require('../config/env');
const authService = require('../services/authService');
const { sendSuccess } = require('../utils/response');

const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: COOKIE_MAX_AGE_MS,
    path: '/',
  };
}

async function register(req, res, next) {
  try {
    const { user, token } = await authService.registerUser(req.body);
    res.cookie('token', token, getCookieOptions());
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Account registered successfully.',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { user, token } = await authService.loginUser(req.body);
    res.cookie('token', token, getCookieOptions());
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Logged in successfully.',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
}

async function logout(req, res) {
  res.clearCookie('token', {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  });
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Logged out successfully.',
  });
}

async function getCurrentUser(req, res) {
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Authenticated user retrieved.',
    data: { user: req.user },
  });
}

module.exports = {
  register,
  login,
  logout,
  getCurrentUser,
};
