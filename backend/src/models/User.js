import mongoose from 'mongoose';

// Навык: что человек умеет (offer) или хочет выучить (want)
const skillSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 40 },
  type: { type: String, enum: ['offer', 'want'], required: true },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
});

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 255 },
    passwordHash: { type: String, required: true, select: false },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    bio: { type: String, default: '', maxlength: 1000 },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    isBlocked: { type: Boolean, default: false },
    isEmailVerified: { type: Boolean, default: true },
    skills: { type: [skillSchema], default: [] },
    telegramId: { type: String, unique: true, sparse: true },
    telegramLang: { type: String, default: 'uz' }, // язык Telegram, для уведомлений бота
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);