import asyncHandler from '../utils/asyncHandler.js';
import env from '../config/env.js';
import * as authService from '../services/auth.service.js';

const COOKIE_NAME = 'refreshToken';

function setRefreshCookie(res, refresh) {
  res.cookie(COOKIE_NAME, refresh.token, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'none' : 'lax',
    expires: refresh.expiresAt,
    path: '/api/auth',
  });
}

const respond = (res, status, result) => {
  setRefreshCookie(res, result.refresh);
  res.status(status).json({ user: result.user, accessToken: result.accessToken });
};

// После регистрации токены НЕ выдаём: сначала нужно подтвердить почту
export const register = asyncHandler(async (req, res) => {
  const { email } = await authService.register(req.body);
  res.status(201).json({ needsVerification: true, email });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  respond(res, 200, await authService.verifyEmail(req.body));
});

export const resendCode = asyncHandler(async (req, res) => {
  await authService.resendCode(req.body);
  res.json({ message: 'Если аккаунт ожидает подтверждения, мы отправили новый код' });
});

export const login = asyncHandler(async (req, res) => {
  respond(res, 200, await authService.login(req.body));
});

export const refresh = asyncHandler(async (req, res) => {
  respond(res, 200, await authService.refresh(req.cookies[COOKIE_NAME]));
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.cookies[COOKIE_NAME]);
  res.clearCookie(COOKIE_NAME, { path: '/api/auth' });
  res.json({ message: 'Вы вышли из аккаунта' });
});