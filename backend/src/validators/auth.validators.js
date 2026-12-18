import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email('Некорректный email').max(255),
  password: z
    .string()
    .min(8, 'Пароль минимум 8 символов')
    .max(72, 'Пароль максимум 72 символа')
    .regex(/[A-Za-z]/, 'Пароль должен содержать букву')
    .regex(/[0-9]/, 'Пароль должен содержать цифру'),
  name: z.string().trim().min(2, 'Имя минимум 2 символа').max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Некорректный email'),
  password: z.string().min(1, 'Введите пароль'),
});

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    bio: z.string().trim().max(1000).optional(),
  })
  .refine((d) => Object.keys(d).length > 0, 'Нечего обновлять');

  export const skillSchema = z.object({
  name: z.string().trim().min(2, 'Название навыка минимум 2 символа').max(40, 'Максимум 40 символов'),
  type: z.enum(['offer', 'want']),
  level: z.enum(['beginner', 'intermediate', 'advanced']).default('intermediate'),
});
export const verifyEmailSchema = z.object({
  email: z.string().trim().toLowerCase().email('Некорректный email'),
  code: z.string().trim().regex(/^\d{6}$/, 'Код состоит из 6 цифр'),
});

export const resendSchema = z.object({
  email: z.string().trim().toLowerCase().email('Некорректный email'),
});