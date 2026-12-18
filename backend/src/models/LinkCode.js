import mongoose from 'mongoose';

// Одноразовый код для привязки Telegram, живёт 10 минут
const linkCodeSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

export default mongoose.model('LinkCode', linkCodeSchema);