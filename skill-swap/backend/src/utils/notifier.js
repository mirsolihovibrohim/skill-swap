// Мост между сервисами и Telegram-ботом: бот регистрирует функцию отправки при запуске
let telegramSender = null;

export const setTelegramSender = (fn) => { telegramSender = fn; };
export const telegramAvailable = () => !!telegramSender;

// true, если сообщение ушло
export async function sendTelegram(chatId, text) {
  if (!telegramSender || !chatId) return false;
  try {
    await telegramSender(String(chatId), text);
    return true;
  } catch (err) {
    console.error('Telegram: не удалось отправить сообщение:', err.message);
    return false;
  }
}
