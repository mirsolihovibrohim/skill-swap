import mongoose from 'mongoose';

// fromUser учит offeredSkill, toUser учит wantedSkill
const swapSchema = new mongoose.Schema(
  {
    fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    toUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    offeredSkill: { type: String, required: true, trim: true, maxlength: 40 },
    wantedSkill: { type: String, required: true, trim: true, maxlength: 40 },
    message: { type: String, default: '', maxlength: 500 },
    status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

export default mongoose.model('Swap', swapSchema);