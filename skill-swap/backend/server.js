import dns from 'node:dns';
import env from './src/config/env.js';
import connectDB from './src/config/db.js';
import app from './src/app.js';
import { startBot } from './src/bot/bot.js';

// Лечит ошибку "querySrv ECONNREFUSED", если DNS провайдера не отдаёт SRV-записи Atlas
dns.setServers(['8.8.8.8', '1.1.1.1']);

async function start() {
  await connectDB();
  app.listen(env.port, () => {
    console.log(`Сервер запущен: http://localhost:${env.port}`);
  });
  startBot();
}

start().catch((err) => {
  console.error('Не удалось запустить сервер:', err.message);
  process.exit(1);
});