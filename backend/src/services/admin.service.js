import mongoose from 'mongoose';
import User from '../models/User.js';
import RefreshToken from '../models/RefreshToken.js';
import ApiError from '../utils/ApiError.js';
import { publicUser } from './auth.service.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function listUsers({ page = 1, limit = 10, search = '' }) {
  page = Math.max(parseInt(page) || 1, 1);
  limit = Math.min(Math.max(parseInt(limit) || 10, 1), 50);

  const filter = {};
  if (search) {
    // mongoose.trusted: разрешаем наш $regex (экранированный), остальные $-операторы из запроса блокируются
    const rx = mongoose.trusted({ $regex: escapeRegex(String(search).slice(0, 50)), $options: 'i' });
    filter.$or = [{ name: rx }, { email: rx }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);
  return {
    users: users.map((u) => ({ ...publicUser(u), isBlocked: u.isBlocked })),
    page,
    pages: Math.ceil(total / limit) || 1,
    total,
  };
}

export async function getStats() {
  const [total, blocked, admins] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isBlocked: true }),
    User.countDocuments({ role: 'admin' }),
  ]);
  return { total, blocked, admins };
}

export async function updateUser(id, adminId, changes) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Некорректный id');
  if (id === adminId) throw new ApiError(400, 'Нельзя менять собственный аккаунт');

  const user = await User.findByIdAndUpdate(id, { $set: changes }, { new: true, runValidators: true });
  if (!user) throw new ApiError(404, 'Пользователь не найден');

  // Заблокировали: сразу разлогиниваем везде
  if (changes.isBlocked) await RefreshToken.deleteMany({ userId: user._id });
  return { ...publicUser(user), isBlocked: user.isBlocked };
}
