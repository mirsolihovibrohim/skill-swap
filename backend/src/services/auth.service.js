import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import User from '../models/User.js';
import EmailCode from '../models/EmailCode.js';
import PasswordReset from '../models/PasswordReset.js';
import RefreshToken from '../models/RefreshToken.js';
import { sendTelegram, telegramAvailable } from '../utils/notifier.js';
import { assertEmailDomain } from '../utils/checkEmailDomain.js';
import { t as botText } from '../bot/texts.js';
import ApiError from '../utils/ApiError.js';
import * as tokens from './token.service.js';
import { sendVerificationCode, sendPasswordResetCode, mailConfigured } from './mail.service.js';
import env from '../config/env.js';

const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

export const publicUser = (u) => ({
  id: u.id,
  email: u.email,
  name: u.name,
  bio: u.bio,
  role: u.role,
  createdAt: u.createdAt,
  telegramLinked: !!u.telegramId,
  skills: (u.skills || []).map((s) => ({ id: s.id, name: s.name, type: s.type, level: s.level })),
});

async function issueTokens(user) {
  const accessToken = tokens.signAccessToken(user);
  const refresh = await tokens.createRefreshToken(user.id);
  return { accessToken, refresh };
}

// Код на почту просим, только если почта настроена (иначе письмо не уйдёт)
const needEmailCode = () => env.emailVerification && mailConfigured();

const hashCode = (code) => crypto.createHash('sha256').update(code).digest('hex');

// Создаёт новый код и отправляет его на почту (не чаще раза в минуту)
async function sendCode(user) {
  const last = await EmailCode.findOne({ userId: user._id });
  if (last && Date.now() - last.createdAt.getTime() < RESEND_COOLDOWN_MS) {
    throw new ApiError(429, 'Подождите минуту перед повторной отправкой кода');
  }
  const code = String(crypto.randomInt(100000, 1000000)); // 6 цифр
  await EmailCode.deleteMany({ userId: user._id });
  await EmailCode.create({ userId: user._id, codeHash: hashCode(code), expiresAt: new Date(Date.now() + CODE_TTL_MS) });
  await sendVerificationCode(user.email, code);
}

export async function register({ email, password, name }) {
  await assertEmailDomain(email); // выдуманные домены не пускаем
  const passwordHash = await bcrypt.hash(password, 12);
  let user = await User.findOne({ email });

  // Подтверждение почты выключено: создаём аккаунт и сразу входим
  if (!needEmailCode()) {
    if (user && user.isEmailVerified) throw new ApiError(409, 'Email уже зарегистрирован');
    if (user) {
      Object.assign(user, { passwordHash, name, isEmailVerified: true });
      await user.save();
    } else {
      user = await User.create({ email, passwordHash, name, isEmailVerified: true });
    }
    return { user: publicUser(user), ...(await issueTokens(user)) };
  }

  if (user) {
    if (user.isEmailVerified) throw new ApiError(409, 'Email уже зарегистрирован');
    // Почту не подтвердили (например, опечатка или потерянный код): обновляем данные и шлём код снова
    user.passwordHash = passwordHash;
    user.name = name;
    await user.save();
  } else {
    user = await User.create({ email, passwordHash, name, isEmailVerified: false });
  }

  await sendCode(user);
  return { email };
}

export async function verifyEmail({ email, code }) {
  const user = await User.findOne({ email });
  const doc = user && (await EmailCode.findOne({ userId: user._id }));
  if (!user || !doc || doc.expiresAt < new Date()) throw new ApiError(400, 'Код недействителен или истёк');

  if (doc.attempts >= MAX_ATTEMPTS) {
    await doc.deleteOne();
    throw new ApiError(429, 'Слишком много попыток. Запросите новый код');
  }
  if (hashCode(code) !== doc.codeHash) {
    doc.attempts += 1;
    await doc.save();
    throw new ApiError(400, 'Неверный код');
  }

  await doc.deleteOne();
  user.isEmailVerified = true;
  await user.save();
  return { user: publicUser(user), ...(await issueTokens(user)) };
}

export async function resendCode({ email }) {
  const user = await User.findOne({ email });
  // Ответ всегда одинаковый, чтобы нельзя было выяснять, кто зарегистрирован
  if (user && !user.isEmailVerified) await sendCode(user);
}

export async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw new ApiError(401, 'Неверный email или пароль');
  if (user.isBlocked) throw new ApiError(403, 'Аккаунт заблокирован');

  if (!user.isEmailVerified && !needEmailCode()) {
    user.isEmailVerified = true;
    await user.save();
  }
  if (!user.isEmailVerified) {
    // Отправляем свежий код и просим подтвердить почту
    await sendCode(user).catch((err) => { if (!(err instanceof ApiError)) console.error(err); });
    throw new ApiError(403, 'Подтвердите email: мы отправили вам код', { needsVerification: true });
  }

  return { user: publicUser(user), ...(await issueTokens(user)) };
}

export async function refresh(oldToken) {
  if (!oldToken) throw new ApiError(401, 'Нет refresh-токена');
  const userId = await tokens.consumeRefreshToken(oldToken);
  if (!userId) throw new ApiError(401, 'Refresh-токен недействителен');

  const user = await User.findById(userId);
  if (!user || user.isBlocked) throw new ApiError(401, 'Пользователь недоступен');

  return { user: publicUser(user), ...(await issueTokens(user)) };
}

export async function logout(token) {
  if (token) await tokens.revokeRefreshToken(token);
}

// ---------- Восстановление и смена пароля ----------

// Шлём код в Telegram (если привязан) и/или на почту (если почта настроена)
export async function forgotPassword({ email }) {
  if (env.isProd && !mailConfigured() && !telegramAvailable()) {
    throw new ApiError(503, 'Восстановление пароля временно недоступно. Напишите администратору');
  }
  const user = await User.findOne({ email });
  // Ответ всегда одинаковый, чтобы нельзя было выяснить, кто зарегистрирован
  if (!user || user.isBlocked) return;

  const last = await PasswordReset.findOne({ userId: user._id });
  if (last && Date.now() - last.createdAt.getTime() < RESEND_COOLDOWN_MS) {
    throw new ApiError(429, 'Подождите минуту перед повторной отправкой кода');
  }
  const code = String(crypto.randomInt(100000, 1000000));
  await PasswordReset.deleteMany({ userId: user._id });
  await PasswordReset.create({ userId: user._id, codeHash: hashCode(code), expiresAt: new Date(Date.now() + CODE_TTL_MS) });

  const sentTg = await sendTelegram(user.telegramId, botText(user.telegramLang).resetCode(code));
  if (mailConfigured()) {
    await sendPasswordResetCode(user.email, code).catch((err) => { if (!sentTg) throw err; });
  } else if (!sentTg && !env.isProd) {
    console.log(`[DEV] Код сброса пароля для ${user.email}: ${code}`);
  }
}

export async function resetPassword({ email, code, password }) {
  const user = await User.findOne({ email });
  const doc = user && (await PasswordReset.findOne({ userId: user._id }));
  if (!user || !doc || doc.expiresAt < new Date()) throw new ApiError(400, 'Код недействителен или истёк');

  if (doc.attempts >= MAX_ATTEMPTS) {
    await doc.deleteOne();
    throw new ApiError(429, 'Слишком много попыток. Запросите новый код');
  }
  if (hashCode(code) !== doc.codeHash) {
    doc.attempts += 1;
    await doc.save();
    throw new ApiError(400, 'Неверный код');
  }
  if (user.isBlocked) throw new ApiError(403, 'Аккаунт заблокирован');

  await doc.deleteOne();
  user.passwordHash = await bcrypt.hash(password, 12);
  user.isEmailVerified = true;
  await user.save();
  await RefreshToken.deleteMany({ userId: user._id }); // выходим со всех устройств
  return { user: publicUser(user), ...(await issueTokens(user)) };
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw new ApiError(404, 'Пользователь не найден');
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new ApiError(400, 'Текущий пароль неверный');
  }
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
  await RefreshToken.deleteMany({ userId: user._id }); // другие устройства выйдут
  return { user: publicUser(user), ...(await issueTokens(user)) };
}
