import dns from 'node:dns/promises';
import ApiError from './ApiError.js';

// Частые опечатки в адресе почты
const TYPOS = {
  'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.co': 'gmail.com',
  'gmail.ru': 'gmail.com', 'gmal.com': 'gmail.com', 'gnail.com': 'gmail.com', 'gmail.con': 'gmail.com',
  'mail.ri': 'mail.ru', 'yandex.ri': 'yandex.ru', 'yahoo.co': 'yahoo.com', 'outlok.com': 'outlook.com',
};

// Если на сервере сломан DNS, не будем из-за этого блокировать всех
async function dnsWorks() {
  try { return (await dns.resolveMx('gmail.com')).length > 0; } catch { return false; }
}

// Проверяем, что у домена почты есть почтовый сервер (MX-запись).
// Так отсекаются выдуманные адреса вроде test@asdfgh.xyz или опечатки gmail.coom
export async function assertEmailDomain(email) {
  const domain = String(email).split('@')[1]?.toLowerCase();
  if (!domain) throw new ApiError(400, 'Некорректный email');
  if (TYPOS[domain]) throw new ApiError(400, `Опечатка в адресе почты. Может быть, @${TYPOS[domain]}?`);

  try {
    const mx = await dns.resolveMx(domain);
    if (!mx || mx.length === 0) throw Object.assign(new Error('no mx'), { code: 'ENODATA' });
  } catch (err) {
    // Домен не найден, но только если DNS вообще работает (gmail.com находится)
    if (['ENOTFOUND', 'ENODATA', 'ENONAME', 'EBADNAME'].includes(err.code) && (await dnsWorks())) {
      throw new ApiError(400, 'Такой почты не существует. Проверьте адрес');
    }
    // Сбой DNS (таймаут и т.п.): регистрацию не блокируем
    console.error('Проверка домена почты:', err.code || err.message);
  }
}
