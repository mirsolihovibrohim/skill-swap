import crypto from 'node:crypto';
import LinkCode from '../models/LinkCode.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';

export async function createLinkCode(userId) {
  await LinkCode.deleteMany({ userId }); // старые коды пользователя не нужны
  const code = crypto.randomBytes(4).toString('hex').toUpperCase(); // например 9F3A1C7B
  await LinkCode.create({ code, userId, expiresAt: new Date(Date.now() + 10 * 60 * 1000) });
  return code;
}

// Вызывается ботом, когда пользователь прислал код
export async function linkAccount(code, telegramId, lang = 'uz') {
  const doc = await LinkCode.findOneAndDelete({ code: String(code).trim().toUpperCase() });
  if (!doc || doc.expiresAt < new Date()) throw new ApiError(400, 'Код недействителен или истёк');
  try {
    await User.findByIdAndUpdate(doc.userId, { telegramId: String(telegramId), telegramLang: lang });
  } catch (err) {
    if (err.code === 11000) throw new ApiError(409, 'Этот Telegram уже привязан к другому аккаунту');
    throw err;
  }
}

export async function unlink(userId) {
  await User.updateOne({ _id: userId }, { $unset: { telegramId: 1 } });
}