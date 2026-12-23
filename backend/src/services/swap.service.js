import mongoose from 'mongoose';
import Swap from '../models/Swap.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import events from '../utils/events.js';

const view = (s) => ({
  id: s.id,
  from: { id: s.fromUser.id, name: s.fromUser.name },
  to: { id: s.toUser.id, name: s.toUser.name },
  offeredSkill: s.offeredSkill,
  wantedSkill: s.wantedSkill,
  message: s.message,
  status: s.status,
  createdAt: s.createdAt,
});

function checkId(id) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Некорректный id');
}

async function loadSwap(id) {
  checkId(id);
  const swap = await Swap.findById(id);
  if (!swap) throw new ApiError(404, 'Заявка не найдена');
  return swap;
}

export async function createSwap(userId, { toUserId, offeredSkill, wantedSkill, message }) {
  checkId(toUserId);
  if (toUserId === userId) throw new ApiError(400, 'Нельзя отправить заявку себе');
  const target = await User.findById(toUserId);
  if (!target || target.isBlocked) throw new ApiError(404, 'Пользователь не найден');
  if (await Swap.exists({ fromUser: userId, toUser: toUserId, status: 'pending' })) {
    throw new ApiError(409, 'Вы уже отправили этому человеку заявку, дождитесь ответа');
  }
  const swap = await Swap.create({ fromUser: userId, toUser: toUserId, offeredSkill, wantedSkill, message });
  const result = view(await swap.populate('fromUser toUser', 'name'));
  events.emit('swap:created', result); // бот пришлёт уведомление в Telegram
  return result;
}

export async function listSwaps(userId) {
  const swaps = await Swap.find({ $or: [{ fromUser: userId }, { toUser: userId }] })
    .sort({ createdAt: -1 })
    .populate('fromUser toUser', 'name');
  return swaps.map(view);
}

// Отвечать на заявку может только тот, кому она адресована
export async function respond(userId, id, status) {
  const swap = await loadSwap(id);
  if (swap.toUser.toString() !== userId) throw new ApiError(403, 'Это не ваша заявка');
  if (swap.status !== 'pending') throw new ApiError(400, 'Заявка уже обработана');
  swap.status = status;
  await swap.save();
  const result = view(await swap.populate('fromUser toUser', 'name'));
  events.emit('swap:answered', result); // бот сообщит отправителю
  return result;
}

// Чат доступен только двум участникам и только после принятия заявки
async function assertChat(userId, id) {
  const swap = await loadSwap(id);
  const isMember = [swap.fromUser.toString(), swap.toUser.toString()].includes(userId);
  if (!isMember) throw new ApiError(403, 'Нет доступа к этому чату');
  if (swap.status !== 'accepted') throw new ApiError(403, 'Чат откроется после принятия заявки');
  return swap;
}

export async function getMessages(userId, id) {
  await assertChat(userId, id);
  const list = await Message.find({ swap: id }).sort({ createdAt: 1 }).limit(200);
  return list.map((m) => ({ id: m.id, senderId: m.sender.toString(), text: m.text, createdAt: m.createdAt }));
}

export async function sendMessage(userId, id, text) {
  await assertChat(userId, id);
  const m = await Message.create({ swap: id, sender: userId, text });
  return { id: m.id, senderId: userId, text: m.text, createdAt: m.createdAt };
}