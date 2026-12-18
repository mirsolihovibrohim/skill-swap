import mongoose from 'mongoose';
import env from './env.js';

// Защита от NoSQL-инъекций: Mongoose уберёт операторы вида { $ne: ... } из фильтров
mongoose.set('sanitizeFilter', true);

export default async function connectDB() {
  await mongoose.connect(env.mongoUri);
  console.log('MongoDB подключена');
}
