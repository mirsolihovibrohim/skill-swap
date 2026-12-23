import mongoose from 'mongoose';

const refreshTokenSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  tokenHash: { type: String, required: true, unique: true },
  // expires: 0 — MongoDB сама удалит документ, когда наступит эта дата (TTL-индекс)
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

export default mongoose.model('RefreshToken', refreshTokenSchema);
