import { z } from 'zod';

export const adminUpdateSchema = z
  .object({
    isBlocked: z.boolean().optional(),
    role: z.enum(['user', 'admin']).optional(),
  })
  .refine((d) => Object.keys(d).length > 0, 'Нечего обновлять');
