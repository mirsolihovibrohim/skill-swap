import mongoose from 'mongoose';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import escapeRegex from '../utils/escapeRegex.js';
import { publicUser } from './auth.service.js';

async function findOrFail(id) {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'Пользователь не найден');
  return user;
}

export async function getById(id) {
  return publicUser(await findOrFail(id));
}

export async function updateProfile(id, { name, bio }) {
  const fields = {};
  if (name !== undefined) fields.name = name;
  if (bio !== undefined) fields.bio = bio;

  const user = await User.findByIdAndUpdate(id, { $set: fields }, { new: true, runValidators: true });
  if (!user) throw new ApiError(404, 'Пользователь не найден');
  return publicUser(user);
}

export async function addSkill(id, { name, type, level }) {
  const user = await findOrFail(id);
  if (user.skills.length >= 20) throw new ApiError(400, 'Максимум 20 навыков');
  if (user.skills.some((s) => s.type === type && s.name.toLowerCase() === name.toLowerCase())) {
    throw new ApiError(409, 'Такой навык уже добавлен');
  }
  user.skills.push({ name, type, level });
  await user.save();
  return publicUser(user);
}

export async function removeSkill(id, skillId) {
  if (!mongoose.isValidObjectId(skillId)) throw new ApiError(400, 'Некорректный id навыка');
  const user = await findOrFail(id);
  user.skills.pull(skillId);
  await user.save();
  return publicUser(user);
}

// Каталог людей: поиск по имени и навыкам, без себя и без заблокированных
export async function searchUsers(selfId, { q = '', page = 1 }) {
  page = Math.max(parseInt(page) || 1, 1);
  const limit = 9;
  const filter = { _id: mongoose.trusted({ $ne: selfId }), isBlocked: false };
  if (q) {
    const rx = mongoose.trusted({ $regex: escapeRegex(String(q).slice(0, 50)), $options: 'i' });
    filter.$or = [{ name: rx }, { 'skills.name': rx }];
  }
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);
  return {
    users: users.map((u) => {
      const { id, name, bio, skills } = publicUser(u);
      return { id, name, bio, skills };
    }),
    page,
    pages: Math.ceil(total / limit) || 1,
    total,
  };
}