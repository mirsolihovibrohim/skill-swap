import asyncHandler from '../utils/asyncHandler.js';
import env from '../config/env.js';
import * as telegramService from '../services/telegram.service.js';

export const createCode = asyncHandler(async (req, res) => {
  const code = await telegramService.createLinkCode(req.user.id);
  res.json({ code, botUsername: env.telegramBotUsername });
});

export const unlink = asyncHandler(async (req, res) => {
  await telegramService.unlink(req.user.id);
  res.json({ message: 'Telegram отвязан' });
});