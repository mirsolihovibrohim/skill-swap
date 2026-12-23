import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import RefreshToken from '../models/RefreshToken.js';
import env from '../config/env.js';

const ACCESS_TTL = '15m';
const REFRESH_DAYS = 7;

// Access-токен: короткоживущий JWT, лежит у клиента в памяти
export function signAccessToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.jwtAccessSecret, {
    expiresIn: ACCESS_TTL,
  });
}

// В базе храним только хеш refresh-токена: если базу украдут, токены не пригодятся
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

// Refresh-токен: длинная случайная строка, лежит в httpOnly cookie
export async function createRefreshToken(userId) {
  const token = crypto.randomBytes(48).toString('hex');
  const expiresAt = new Date(Date.now() + REFRESH_DAYS * 24 * 60 * 60 * 1000);
  await RefreshToken.create({ userId, tokenHash: hashToken(token), expiresAt });
  return { token, expiresAt };
}

// Ротация: старый токен удаляем (одноразовый), вместо него выдадим новый
export async function consumeRefreshToken(token) {
  const doc = await RefreshToken.findOneAndDelete({ tokenHash: hashToken(token) });
  if (!doc || doc.expiresAt < new Date()) return null;
  return doc.userId;
}

export async function revokeRefreshToken(token) {
  await RefreshToken.deleteOne({ tokenHash: hashToken(token) });
}
