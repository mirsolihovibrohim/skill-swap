import rateLimit from 'express-rate-limit';

// Общий лимит на весь API. Чат опрашивает сервер каждые 5 секунд (~180 запросов за 15 минут),
// поэтому лимит с запасом
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Слишком много запросов, попробуйте позже' },
});

// Строгий лимит на вход и регистрацию (защита от подбора паролей)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Слишком много попыток, попробуйте через 15 минут' },
});
