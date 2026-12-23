// Использование: npm run make-admin -- email@example.com
import dns from 'node:dns';
import mongoose from 'mongoose';
import connectDB from '../src/config/db.js';
import User from '../src/models/User.js';

dns.setServers(['8.8.8.8', '1.1.1.1']);

const email = process.argv[2];
if (!email) {
  console.error('Укажи email: npm run make-admin -- email@example.com');
  process.exit(1);
}

await connectDB();
const user = await User.findOneAndUpdate({ email: email.toLowerCase() }, { role: 'admin' }, { new: true });
console.log(user ? `${user.email} теперь админ` : 'Пользователь не найден');
await mongoose.disconnect();
