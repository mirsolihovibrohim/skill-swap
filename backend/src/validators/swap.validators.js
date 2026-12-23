import { z } from 'zod';

const skill = z.string().trim().min(2, 'Навык минимум 2 символа').max(40, 'Навык максимум 40 символов');

export const createSwapSchema = z.object({
  toUserId: z.string().min(1, 'Не выбран человек'),
  offeredSkill: skill,
  wantedSkill: skill,
  message: z.string().trim().max(500).default(''),
});

export const respondSchema = z.object({ status: z.enum(['accepted', 'rejected']) });

export const messageSchema = z.object({
  text: z.string().trim().min(1, 'Пустое сообщение').max(1000, 'Максимум 1000 символов'),
});